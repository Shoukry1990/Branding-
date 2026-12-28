// Site Branding Studio server. One file, no packages to install: Node 22.13 or newer.
// It serves the website, keeps the data in one SQLite file, and decides who may see and change what.
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.SITE_DIR || path.join(HERE, '..'));
const DATA = path.resolve(process.env.DATA_DIR || path.join(HERE, 'data'));
const PORT = +(process.env.PORT || 8080);
const PROXY = process.env.TRUST_PROXY === '1'; // set to 1 only behind a proxy that you control
const HTTPS = process.env.HTTPS === '1' || !!process.env.TLS_CERT; // visitors arrive over https
const MAX_DOC = 1_500_000, MAX_BLOB = 40_000_000, MAX_ALL = +(process.env.MAX_STORAGE_MB || 4000) * 1e6;
fs.mkdirSync(DATA, { recursive: true });

/* ---------- database ---------- */
const db = new DatabaseSync(path.join(DATA, 'studio.db'));
db.exec(`PRAGMA journal_mode=DELETE; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE, pass TEXT, role TEXT NOT NULL, inv TEXT, made INTEGER NOT NULL, seen INTEGER, off INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(h TEXT PRIMARY KEY, user TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, exp INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS invites(id TEXT PRIMARY KEY, h TEXT UNIQUE NOT NULL, role TEXT NOT NULL, user TEXT, label TEXT, by TEXT, made INTEGER NOT NULL, exp INTEGER NOT NULL, many INTEGER NOT NULL DEFAULT 0, off INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS docs(col TEXT NOT NULL, id TEXT NOT NULL, json TEXT NOT NULL, by TEXT, at INTEGER NOT NULL, PRIMARY KEY(col,id));
CREATE TABLE IF NOT EXISTS blobs(id TEXT PRIMARY KEY, type TEXT NOT NULL, size INTEGER NOT NULL, team INTEGER NOT NULL DEFAULT 0, by TEXT, at INTEGER NOT NULL, data BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS log(n INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, who TEXT, act TEXT NOT NULL, what TEXT);`);
const S = {}, q = sql => S[sql] ||= db.prepare(sql), now = () => Date.now();
const sha = s => crypto.createHash('sha256').update(s).digest('hex'), rnd = n => crypto.randomBytes(n).toString('base64url'), uid = () => crypto.randomBytes(9).toString('hex');
const log = (who, act, what = '') => { q('INSERT INTO log(at,who,act,what) VALUES(?,?,?,?)').run(now(), who, act, String(what).slice(0, 200)); };

/* ---------- who may do what ---------- */
// owner: everything. editor: designs, vendors, prices. guest (a vendor or a client): sees the design, writes notes and a decision.
const COLS = new Set(['items', 'names', 'versions', 'vendors', 'assign', 'ground', 'proposals', 'chosen', 'visits', 'rules', 'signs', 'sites', 'votes', 'notes', 'speech', 'cost']);
const TEAM_ONLY = new Set(['cost', 'vendors', 'assign', 'versions']);
const team = u => u.role === 'owner' || u.role === 'editor';
const canRead = (u, col) => team(u) || !TEAM_ONLY.has(col);
// what a guest receives never carries a price or a vendor
const strip = (u, col, json) => { if (team(u)) return json; if (col === 'items' || col === 'proposals') { const o = JSON.parse(json); delete o.v; if (col === 'proposals') delete o.pr; return JSON.stringify(o); } return json; };
function canWrite(u, col, id) {
  if (team(u)) return true;
  const own = q('SELECT by FROM docs WHERE col=? AND id=?').get(col, id);
  return (col === 'notes' || col === 'votes') && (!own || own.by === u.id);
}

/* ---------- passwords, sessions, limits ---------- */
const scrypt = promisify(crypto.scrypt), SC = { N: 32768, r: 8, p: 1, maxmem: 96e6 };
const hash = async p => { const s = crypto.randomBytes(16); return s.toString('hex') + ':' + (await scrypt(p, s, 32, SC)).toString('hex'); };
const same = async (p, h) => { const [s, k] = String(h || '00:00').split(':'); const a = await scrypt(p, Buffer.from(s, 'hex'), 32, SC), b = Buffer.from(k, 'hex'); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const DUMMY = await hash(rnd(12));
const hits = new Map(); // failed tries by address or email
const tooMany = (k, max, ms) => { const l = (hits.get(k) || []).filter(t => t > now() - ms); hits.set(k, l); return l.length >= max; }, hit = k => { const l = hits.get(k) || []; l.push(now()); hits.set(k, l); };
const COOKIE = HTTPS ? '__Host-sbs' : 'sbs', DAYS = 30;
const newSession = (res, user) => { const t = rnd(32); q('INSERT INTO sessions VALUES(?,?,?)').run(sha(t), user, now() + DAYS * 864e5); res.setHeader('Set-Cookie', `${COOKIE}=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DAYS * 86400}${HTTPS ? '; Secure' : ''}`); };
const cookie = req => { for (const c of String(req.headers.cookie || '').split(';')) { const i = c.indexOf('='); if (c.slice(0, i).trim() === COOKIE) return c.slice(i + 1).trim(); } return ''; };
const whoIs = req => { const t = cookie(req); if (!t) return null; const u = q('SELECT u.id,u.name,u.email,u.role,u.off,u.inv,s.exp,s.h FROM sessions s JOIN users u ON u.id=s.user WHERE s.h=?').get(sha(t)); if (!u || u.off || u.exp < now()) return null; return u; };
const owners = () => q("SELECT COUNT(*) n FROM users WHERE role='owner' AND off=0").get().n;
const SETUP = process.env.SETUP_CODE || rnd(9);

/* ---------- live updates (server-sent events) ---------- */
const live = new Set(); // {res,user,peer,presence}
const send = (c, type, data) => { if (c.res.writableLength > 8e6) return drop(c); c.res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`); };
const drop = c => { if (!live.delete(c)) return; try { c.res.end(); } catch { } for (const o of live) send(o, 'peer', { id: c.peer, gone: 1 }); };
const kick = user => { for (const c of [...live]) if (c.user.id === user) drop(c); };
const changed = (col, id, json) => { for (const c of live) if (canRead(c.user, col)) send(c, 'doc', { c: col, i: id, v: json === null ? null : strip(c.user, col, json) }); };
setInterval(() => { for (const c of [...live]) { const u = q('SELECT off,role FROM users WHERE id=?').get(c.user.id); if (!u || u.off || !q('SELECT 1 FROM sessions WHERE h=? AND exp>?').get(c.user.h, now())) drop(c); else c.res.write(': on\n\n'); } }, 20000).unref();

/* ---------- small helpers ---------- */
const HEAD = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'SAMEORIGIN', 'Cross-Origin-Opener-Policy': 'same-origin', 'Permissions-Policy': 'geolocation=(), camera=(), payment=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'", ...(HTTPS ? { 'Strict-Transport-Security': 'max-age=15552000' } : {}) };
const reply = (res, code, o) => { const b = JSON.stringify(o); res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(b) }); res.end(b); };
class Bad extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const body = (req, max) => new Promise((ok, no) => { if (+(req.headers['content-length'] || 0) > max) return no(new Bad(413, 'That is too large')); const l = []; let n = 0; req.on('data', d => { n += d.length; if (n > max) { no(new Bad(413, 'That is too large')); req.destroy(); } else l.push(d); }); req.on('end', () => ok(Buffer.concat(l))); req.on('error', no); });
const json = async (req, max = 20000) => { try { const o = JSON.parse((await body(req, max)).toString('utf8') || '{}'); if (o && typeof o === 'object') return o; } catch (e) { if (e instanceof Bad) throw e; } throw new Bad(400, 'The request could not be read'); };
const text = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '';
const mailOk = m => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(m), passOk = p => typeof p === 'string' && p.length >= 10 && p.length <= 200;
const pub = u => ({ id: u.id, name: u.name, email: u.email || '', role: u.role });
const need = (u, f) => { if (!u) throw new Bad(401, 'Sign in first'); if (f && !f(u)) throw new Bad(403, 'You do not have access to this'); return u; };
const ip = req => PROXY ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim().replace(/:\d+$/, '') || req.socket.remoteAddress : req.socket.remoteAddress;
const getInvite = t => { const v = typeof t === 'string' && t ? q('SELECT * FROM invites WHERE h=?').get(sha(t)) : null; if (!v || v.off || v.exp < now()) throw new Bad(410, 'This link has ended. Ask for a new one.'); return v; };

/* ---------- the interface ---------- */
const API = {
  'GET /api/me': (req, res, u) => reply(res, 200, { user: u ? pub(u) : null, setup: !owners() }),
  async 'POST /api/setup'(req, res) {
    if (owners()) throw new Bad(409, 'This studio already has an owner'); const a = 'setup' + ip(req); if (tooMany(a, 8, 9e5)) throw new Bad(429, 'Too many tries. Wait 15 minutes.'); const b = await json(req);
    if (!crypto.timingSafeEqual(Buffer.from(sha(String(b.code || '').trim())), Buffer.from(sha(SETUP)))) { hit(a); throw new Bad(403, 'That setup code is not right. It is written in the server window.'); }
    const name = text(b.name, 60), email = text(b.email, 200).toLowerCase(); if (!name || !mailOk(email)) throw new Bad(400, 'Write your name and email'); if (!passOk(b.pass)) throw new Bad(400, 'Use a password of 10 characters or more');
    const h = await hash(b.pass); if (owners()) throw new Bad(409, 'This studio already has an owner'); const id = uid(); q("INSERT INTO users(id,name,email,pass,role,made) VALUES(?,?,?,?,'owner',?)").run(id, name, email, h, now()); log(id, 'setup'); newSession(res, id); reply(res, 200, { ok: 1 });
  },
  async 'POST /api/login'(req, res) {
    const b = await json(req), email = text(b.email, 200).toLowerCase(), a = 'ip' + ip(req), m = 'm' + email; if (tooMany(a, 30, 9e5) || tooMany(m, 8, 9e5)) throw new Bad(429, 'Too many tries. Wait 15 minutes.');
    const u = q('SELECT * FROM users WHERE email=?').get(email), ok = await same(String(b.pass || '').slice(0, 200), u?.pass || DUMMY); if (!u || !u.pass || !ok || u.off) { hit(a); hit(m); throw new Bad(401, 'The email or password is not right'); }
    hits.delete(m); log(u.id, 'sign in'); newSession(res, u.id); reply(res, 200, { ok: 1 });
  },
  'POST /api/logout'(req, res, u) { if (u) { q('DELETE FROM sessions WHERE h=?').run(u.h); for (const c of [...live]) if (c.user.h === u.h) drop(c); } res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${HTTPS ? '; Secure' : ''}`); reply(res, 200, { ok: 1 }); },
  async 'POST /api/password'(req, res, u) { need(u, team); const b = await json(req), r = q('SELECT pass FROM users WHERE id=?').get(u.id), k = 'pw' + u.id; if (tooMany(k, 8, 9e5)) throw new Bad(429, 'Too many tries. Wait 15 minutes.'); if (!await same(String(b.old || '').slice(0, 200), r.pass)) { hit(k); throw new Bad(403, 'The present password is not right'); } if (!passOk(b.pass)) throw new Bad(400, 'Use a password of 10 characters or more'); q('UPDATE users SET pass=? WHERE id=?').run(await hash(b.pass), u.id); q('DELETE FROM sessions WHERE user=? AND h<>?').run(u.id, u.h); log(u.id, 'new password'); reply(res, 200, { ok: 1 }); },
  /* people */
  'GET /api/people'(req, res, u) { need(u, team); reply(res, 200, { users: q('SELECT id,name,email,role,made,seen,off FROM users ORDER BY made').all().map(x => ({ ...x })), invites: q('SELECT id,role,label,made,exp,many,user FROM invites WHERE off=0 AND exp>? ORDER BY made DESC').all(now()).filter(i => u.role === 'owner' || i.role === 'guest').map(x => ({ ...x })) }); },
  async 'POST /api/person'(req, res, u) {
    need(u, team); const b = await json(req), t = q('SELECT * FROM users WHERE id=?').get(String(b.id || '')); if (!t) throw new Bad(404, 'No such person'); if (t.id === u.id) throw new Bad(400, 'You cannot change your own access'); if (u.role !== 'owner' && t.role !== 'guest') throw new Bad(403, 'Only the owner can change team members');
    if (b.role !== undefined) { if (u.role !== 'owner' || t.role === 'guest' || !['owner', 'editor'].includes(b.role)) throw new Bad(400, 'That change is not possible'); q('UPDATE users SET role=? WHERE id=?').run(b.role, t.id); log(u.id, 'role ' + b.role, t.name); }
    if (b.off !== undefined) { q('UPDATE users SET off=? WHERE id=?').run(b.off ? 1 : 0, t.id); if (b.off) q('DELETE FROM sessions WHERE user=?').run(t.id); log(u.id, b.off ? 'access off' : 'access on', t.name); } kick(t.id); reply(res, 200, { ok: 1 });
  },
  async 'POST /api/invite'(req, res, u) {
    need(u, team); const b = await json(req), role = b.role; let user = null; if (!['owner', 'editor', 'guest'].includes(role)) throw new Bad(400, 'Choose who this link is for'); if (role !== 'guest' && u.role !== 'owner') throw new Bad(403, 'Only the owner can invite team members');
    if (b.user) { const t = q('SELECT id,role FROM users WHERE id=? AND off=0').get(String(b.user)); if (!t || t.role === 'guest' || u.role !== 'owner') throw new Bad(404, 'No such person'); user = t.id; }
    const t = rnd(24), id = uid(), days = role === 'guest' ? Math.min(60, Math.max(1, +b.days || 14)) : 7; q('INSERT INTO invites(id,h,role,user,label,by,made,exp,many) VALUES(?,?,?,?,?,?,?,?,?)').run(id, sha(t), role, user, text(b.label, 60), u.id, now(), now() + days * 864e5, role === 'guest' ? 1 : 0); log(u.id, 'invite ' + role, text(b.label, 60)); reply(res, 200, { id, token: t, days });
  },
  async 'POST /api/invite-off'(req, res, u) { need(u, team); const b = await json(req), i = q('SELECT * FROM invites WHERE id=?').get(String(b.id || '')); if (!i || i.role !== 'guest' && u.role !== 'owner') throw new Bad(404, 'No such link'); q('UPDATE invites SET off=1 WHERE id=?').run(i.id); if (i.role === 'guest') for (const g of q('SELECT id FROM users WHERE inv=?').all(i.id)) { q('UPDATE users SET off=1 WHERE id=?').run(g.id); q('DELETE FROM sessions WHERE user=?').run(g.id); kick(g.id); } log(u.id, 'link ended', i.label); reply(res, 200, { ok: 1 }); },
  async 'POST /api/invite-look'(req, res) { const k = 'inv' + ip(req); if (tooMany(k, 40, 9e5)) throw new Bad(429, 'Too many tries. Wait 15 minutes.'); const b = await json(req); let i; try { i = getInvite(b.token); } catch (e) { hit(k); throw e; } const t = i.user && q('SELECT name,email FROM users WHERE id=?').get(i.user); reply(res, 200, { role: i.role, label: i.label, reset: !!t, name: t?.name || '', email: t?.email || '' }); },
  async 'POST /api/join'(req, res) {
    const k = 'inv' + ip(req); if (tooMany(k, 40, 9e5)) throw new Bad(429, 'Too many tries. Wait 15 minutes.'); const b = await json(req); let i; try { i = getInvite(b.token); } catch (e) { hit(k); throw e; } const name = text(b.name, 60); let id = i.user;
    if (i.role === 'guest') { if (!name) throw new Bad(400, 'Write your name'); if (tooMany('g' + i.id, 60, 36e5)) throw new Bad(429, 'Too many people joined at once. Try later.'); hit('g' + i.id); id = uid(); q("INSERT INTO users(id,name,role,inv,made) VALUES(?,?,'guest',?,?)").run(id, name, i.id, now()); }
    else { if (!passOk(b.pass)) throw new Bad(400, 'Use a password of 10 characters or more'); const h = await hash(b.pass); getInvite(b.token); // still good after the wait
      if (id) { q('UPDATE users SET pass=? WHERE id=?').run(h, id); q('DELETE FROM sessions WHERE user=?').run(id); kick(id); } else { const email = text(b.email, 200).toLowerCase(); if (!name || !mailOk(email)) throw new Bad(400, 'Write your name and email'); if (q('SELECT 1 FROM users WHERE email=?').get(email)) throw new Bad(409, 'This email already has an account. Sign in instead.'); id = uid(); q('INSERT INTO users(id,name,email,pass,role,made) VALUES(?,?,?,?,?,?)').run(id, name, email, h, i.role, now()); } q('UPDATE invites SET off=1 WHERE id=?').run(i.id); }
    log(id, i.user ? 'password reset' : 'joined', i.role); newSession(res, id); reply(res, 200, { ok: 1 });
  },
  /* live data */
  'GET /api/stream'(req, res, u) {
    need(u); if ([...live].filter(c => c.user.id === u.id).length > 12) throw new Bad(429, 'Too many open windows'); res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' });
    const c = { res, user: u, peer: uid(), presence: {} }, all = {}; for (const r of q('SELECT col,id,json FROM docs').iterate()) if (canRead(u, r.col)) (all[r.col] ||= {})[r.id] = strip(u, r.col, r.json); send(c, 'all', { peer: c.peer, docs: all, peers: [...live].map(o => ({ id: o.peer, by: o.user.id, n: o.user.name, r: o.user.role, p: o.presence })) }); live.add(c); q('UPDATE users SET seen=? WHERE id=?').run(now(), u.id);
    for (const o of live) if (o !== c) send(o, 'peer', { id: c.peer, by: u.id, n: u.name, r: u.role, p: {} }); req.on('close', () => drop(c)); res.on('error', () => drop(c));
  },
  async 'POST /api/presence'(req, res, u) { need(u); const b = await json(req, 8000), c = [...live].find(o => o.peer === b.peer && o.user.id === u.id); if (!c) throw new Bad(409, 'Not connected'); c.presence = b.p && typeof b.p === 'object' ? b.p : {}; for (const o of live) if (o !== c) send(o, 'peer', { id: c.peer, by: u.id, n: u.name, r: u.role, p: c.presence }); reply(res, 200, {}); },
  'GET /api/log'(req, res, u) { need(u, x => x.role === 'owner'); reply(res, 200, { log: q('SELECT l.at,l.act,l.what,u.name FROM log l LEFT JOIN users u ON u.id=l.who ORDER BY l.n DESC LIMIT 200').all().map(x => ({ ...x })) }); },
  'GET /api/backup'(req, res, u) { need(u, x => x.role === 'owner'); const f = path.join(DATA, 'send-' + uid() + '.db'); db.exec(`VACUUM INTO '${f.replace(/'/g, "''")}'`); log(u.id, 'backup'); res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="studio-${new Date().toISOString().slice(0, 10)}.db"`, 'Content-Length': fs.statSync(f).size }); fs.createReadStream(f).pipe(res).on('close', () => fs.rm(f, () => { })); },
  async 'POST /api/blob'(req, res, u) {
    need(u, team); const type = String(req.headers['content-type'] || '').split(';')[0].toLowerCase(); if (!/^(image\/(png|jpeg|webp|gif)|audio\/[a-z0-9.+-]+|video\/(mp4|webm|quicktime)|application\/pdf|model\/gltf-binary)$/.test(type)) throw new Bad(415, 'That file type is not supported');
    const d = await body(req, MAX_BLOB); if (!d.length) throw new Bad(400, 'The file is empty'); if ((q('SELECT COALESCE(SUM(size),0) n FROM blobs').get().n) + d.length > MAX_ALL) throw new Bad(507, 'The storage is full'); const id = uid() + uid(); q('INSERT INTO blobs VALUES(?,?,?,?,?,?,?)').run(id, type, d.length, req.headers['x-team'] === '1' ? 1 : 0, u.id, now(), d); reply(res, 200, { id, url: '/_blob/' + id, sizeBytes: d.length, contentType: type });
  },
};
async function doc(req, res, u, col, id) {
  need(u); if (!COLS.has(col) || !/^[A-Za-z0-9_-]{1,120}$/.test(id)) throw new Bad(404, 'Not found'); if (!canRead(u, col) || !canWrite(u, col, id)) throw new Bad(403, 'You can look, but not change this');
  if (req.method === 'DELETE') { if (q('DELETE FROM docs WHERE col=? AND id=?').run(col, id).changes) { changed(col, id, null); if (col !== 'items') log(u.id, 'delete', col + '/' + id); } return reply(res, 200, {}); }
  const o = await json(req, team(u) ? MAX_DOC : 4000); if (Array.isArray(o)) throw new Bad(400, 'The request could not be read'); if (!canWrite(u, col, id)) throw new Bad(403, 'You can look, but not change this');
  if (!team(u)) { o.n = u.name; if (q("SELECT COUNT(*) n FROM docs WHERE by=? AND col IN('notes','votes')").get(u.id).n > 300) throw new Bad(429, 'Too many notes'); }
  const s = JSON.stringify(o); q('INSERT INTO docs VALUES(?,?,?,?,?) ON CONFLICT(col,id) DO UPDATE SET json=excluded.json,by=CASE WHEN docs.col IN(\'notes\',\'votes\') THEN docs.by ELSE excluded.by END,at=excluded.at').run(col, id, s, u.id, now()); changed(col, id, s); reply(res, 200, {});
}
function blob(req, res, u, id) {
  need(u); const b = /^[a-f0-9]{36}$/.test(id) && q('SELECT type,size,team,data FROM blobs WHERE id=?').get(id); if (!b || b.team && !team(u)) throw new Bad(404, 'Not found'); const h = { 'Content-Type': b.type, 'Cache-Control': 'private, max-age=31536000, immutable', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Accept-Ranges': 'bytes' }, d = Buffer.from(b.data), m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (m && (m[1] || m[2])) { const a = m[1] ? +m[1] : Math.max(0, d.length - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], d.length - 1) : d.length - 1; if (a > z) { res.writeHead(416, { 'Content-Range': 'bytes */' + d.length }); return res.end(); } res.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${z}/${d.length}`, 'Content-Length': z - a + 1 }); return res.end(d.subarray(a, z + 1)); }
  res.writeHead(200, { ...h, 'Content-Length': d.length }); res.end(d);
}

/* ---------- the website itself ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };
const DIRS = new Set(['js', 'lib', 'img', 'people']), cache = new Map();
function page(req, res, url) {
  let p; try { p = decodeURIComponent(url.pathname); } catch { throw new Bad(400, 'Not found'); } if (p === '/') p = '/index.html'; const seg = p.split('/').slice(1); if (p.includes('\\') || p.includes('\0') || seg.some(s => !s || s.startsWith('.')) || (seg.length > 1 ? !DIRS.has(seg[0]) : p !== '/index.html')) throw new Bad(404, 'Not found');
  const f = path.join(ROOT, ...seg), ty = MIME[path.extname(f).toLowerCase()]; let st; try { st = fs.statSync(f); } catch { } if (!ty || !st?.isFile()) throw new Bad(404, 'Not found'); const key = f + st.mtimeMs + st.size; let c = cache.get(f);
  if (c?.key !== key) { let d = fs.readFileSync(f); if (seg[0] === 'index.html') d = Buffer.from(d.toString('utf8').replace(/<head>/i, '<head><script>window.SBS_API=1</script>')); c = { key, d, tag: '"' + crypto.createHash('sha1').update(d).digest('base64url') + '"', gz: /text|javascript|json|svg/.test(ty) ? zlib.gzipSync(d, { level: 7 }) : null }; cache.set(f, c); }
  const gz = c.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || ''), h = { 'Content-Type': ty, ETag: c.tag, 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' }; if (req.headers['if-none-match'] === c.tag) { res.writeHead(304, h); return res.end(); } const d = gz ? c.gz : c.d; res.writeHead(200, { ...h, 'Content-Length': d.length, ...(gz ? { 'Content-Encoding': 'gzip' } : {}) }); req.method === 'HEAD' ? res.end() : res.end(d);
}

/* ---------- running ---------- */
async function handle(req, res) {
  for (const k in HEAD) res.setHeader(k, HEAD[k]);
  try {
    const url = new URL(req.url, 'http://x'), p = url.pathname; if (p === '/healthz') { q('SELECT 1').get(); res.writeHead(200); return res.end('ok'); }
    if (p.startsWith('/api/') || p.startsWith('/_blob/')) {
      // a page on another address cannot make a visitor's browser change anything here
      if (!['GET', 'HEAD'].includes(req.method) && (req.headers['x-sbs'] !== '1' || req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site']))) throw new Bad(403, 'Not allowed from here');
      const u = whoIs(req), m = /^\/api\/doc\/([a-z]+)\/([^/]+)$/.exec(p); if (m && ['PUT', 'DELETE'].includes(req.method)) return await doc(req, res, u, m[1], m[2]); if (p.startsWith('/_blob/') && req.method === 'GET') return blob(req, res, u, p.slice(7)); const f = API[req.method + ' ' + p]; if (!f || !Object.hasOwn(API, req.method + ' ' + p)) throw new Bad(404, 'Not found'); return await f(req, res, u);
    }
    if (!['GET', 'HEAD'].includes(req.method)) throw new Bad(405, 'Not allowed'); page(req, res, url);
  } catch (e) { const known = e instanceof Bad; if (!known) console.error(new Date().toISOString(), req.method, req.url.split('?')[0], e); if (res.headersSent) return res.destroy(); reply(res, known ? e.code : 500, { error: known ? e.message : 'Something went wrong on the server' }); }
}
function tidy() {
  q('DELETE FROM sessions WHERE exp<?').run(now()); q('DELETE FROM log WHERE n<=(SELECT COALESCE(MAX(n),0)-20000 FROM log)').run(); for (const [k, l] of hits) if (!l.some(t => t > now() - 36e5)) hits.delete(k);
  const day = new Date().toISOString().slice(0, 10), dir = path.join(DATA, 'backups'), f = path.join(dir, `studio-${day}.db`); fs.mkdirSync(dir, { recursive: true }); if (!fs.existsSync(f)) db.exec(`VACUUM INTO '${f.replace(/'/g, "''")}'`); for (const x of fs.readdirSync(dir).filter(x => /^studio-.*\.db$/.test(x)).sort().slice(0, -14)) fs.rmSync(path.join(dir, x));
}
const srv = process.env.TLS_CERT ? https.createServer({ cert: fs.readFileSync(process.env.TLS_CERT), key: fs.readFileSync(process.env.TLS_KEY) }, handle) : http.createServer(handle); srv.requestTimeout = 120000; srv.headersTimeout = 20000;
srv.listen(PORT, process.env.HOST || '0.0.0.0', () => { tidy(); setInterval(() => { try { tidy(); } catch (e) { console.error(e); } }, 36e5).unref(); console.log(`Site Branding Studio is on port ${PORT}. Data: ${DATA}`); if (!owners()) console.log(`First time here: open the site and use this setup code: ${SETUP}`); });
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { for (const c of [...live]) drop(c); srv.close(() => { db.close(); process.exit(0); }); setTimeout(() => process.exit(0), 3000).unref(); });
