# Site Branding Studio

Try El-Sewedy Electric T&D branding on a real substation in 3D before you order it.

It is a plain website: no build step, no server and no keys. Any static host can serve this folder as it is.

## Run it on your computer

Opening `index.html` by double-click will not work, because browsers block 3D files that way. Start a small local server in this folder:

```
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Publish it

**GitHub Pages:** Settings > Pages > Deploy from a branch > `main` and `/ (root)`. Add your domain under "Custom domain" on the same page first, then create a CNAME record at your DNS provider that points your subdomain to `<account>.github.io`, without the repository name. The site is open to anyone with the address.

**Azure Static Web Apps:** create the app from this repository, app location `/`, no build command. `staticwebapp.config.json` makes visitors sign in with Microsoft first. By default any Microsoft account is accepted. To allow only your company, register a custom Microsoft Entra provider (Standard plan). On GitHub Pages this file does nothing.

## VR

Open an area, press Walk here, then VR mode.

- **Headset** (Meta Quest browser, Safari on Apple Vision Pro, or a headset connected to a computer): needs the site on `https://`. If you embed the site in another page, the frame needs `allow="xr-spatial-tracking"`.
- **Phone in a cardboard-style viewer:** needs `https://` for the motion sensor.

## Site Ready 360

`site-ready-360/` is a separate proof of concept: safety hazards inside 360° site photos, with a guided demo, a test and VR. Open it at `/site-ready-360/`. The HSE team must approve its content before it is used for site access.

## Where saved work is kept

Unless you connect a shared database, designs, vendors and history are kept in each visitor's own browser. They are not shared between people or devices, and clearing browser data removes them. Use "Save a backup" at the bottom of the home page to keep a copy or move it.

Prices, budgets and saved estimates stay on the device too, unless the site runs on its own server (below). Move them with "Save the cost file" in Cost and budget.

## Share it with a team through Supabase

The site can stay on GitHub Pages and keep its shared data in Supabase: accounts, roles, live designs, prices only the team can see, files and meetings.

1. In an empty Supabase project, open the SQL editor and run `supabase/setup.sql`. The result shows a setup code. To see it again: `select code from studio.setup;`
2. In Authentication, Sign In / Providers: allow anonymous sign-ins (guests enter with a link and no password) and switch off "Confirm email", unless you have connected your own email sender. An account alone opens nothing: people also need an invite link.
3. In Authentication, URL Configuration: set the Site URL to the address of this site.
4. Put the project URL and the publishable key in `js/config.js`. Both are made to be public. Never put a secret key there.
5. Open the site and create the owner account with the setup code.

From then on every visitor signs in or enters with a link. The database keeps a daily copy for 14 days: `select studio.restore('2026-12-28');` brings one back. These copies live in the same project, so also download a backup from People and access. Somebody whose access is removed is signed out at once, but a page that was tampered with could keep receiving live changes until its sign-in runs out, at most an hour. Free projects pause after a week without use.

## Or run it on your own server

`server/server.js` is the backend: accounts, roles, shared designs, prices only the team can see, saved estimates, files, live meetings and a daily backup. It is one file with nothing to install except Node 22.13 or newer. All data is in one folder.

```
node server/server.js
```

Open http://localhost:8080. The first time, the window shows a setup code: use it to create the owner account.

| Role | Can do |
|---|---|
| Owner | Everything, people and backups |
| Team member | Designs, vendors, prices, estimates, guest links |
| Guest (vendor or client) | Walk, meet, write notes and a decision. No prices, no vendor contacts |

Invite people from Plan, Meet on site, "Invite or manage people". Guest links end after 14 days, or when you end them.

**With Docker:** `docker build -t branding-studio .` then `docker run -p 8080:8080 -v studio-data:/data branding-studio`. The setup code is in `docker logs`.

**On Azure App Service:** use Node 22 LTS or newer on Linux, start command `node server/server.js`, and settings `DATA_DIR=/home/data`, `HTTPS=1`, `TRUST_PROXY=1`. Turn Always On on and keep it to one instance, because the data is one file.

| Setting | Meaning |
|---|---|
| `PORT` | 8080 unless set |
| `DATA_DIR` | Where the data is kept. Back this folder up and never publish it |
| `HTTPS=1` | Set when visitors use https. Needed for VR headsets and microphones |
| `TRUST_PROXY=1` | Set only behind a proxy you control |
| `TLS_CERT`, `TLS_KEY` | Certificate files, when there is no proxy in front |
| `SETUP_CODE` | Your own setup code instead of a random one |
| `MAX_STORAGE_MB` | Limit for uploaded files, 4000 unless set |

To restore a backup: stop the server, copy the file from `backups` over `studio.db`, start it again. GitHub Pages cannot run a server, so on Pages the site keeps working without one.

## Live meetings without a server

The site can share designs, votes and live positions through a free Firebase Realtime Database.

1. In the Firebase console, create a project, then create a Realtime Database.
2. Open its Rules tab and publish these rules:

```
{ "rules": { "studios": { "$room": {
  ".read": "$room.length >= 16",
  ".write": "$room.length >= 16"
} } } }
```

3. In the studio, open Plan, then Meet on site. Paste the database address and press Connect.
4. Press Copy invite link and send it to the people you want in.

Anyone with the invite link can see and change that studio, vendor contacts included, so send it only to the team. Never put the link in this repository.

## What is where

| Folder | Content |
|---|---|
| `index.html` | Home screen, tools and styles |
| `server/server.js` | The backend, used only when you run it |
| `supabase/setup.sql` | The database, its rules and functions |
| `js/config.js` | The address of the Supabase project |
| `js/supa.js` | The connection to Supabase |
| `js/backend.js` | Sign in, people and access |
| `js/cost.js` | Prices, budget, estimates and suggestions |
| `js/app.js` | Editing, walking, map, history, saving |
| `js/plus.js`, `js/calc.js` | Visit rehearsal, photo, safety, sun and wind, budget, assistant, meetings |
| `js/share.js` | Live sharing through Firebase |
| `js/areas.js` | The nine areas and their equipment |
| `js/items.js` | Branding items and ready concepts |
| `js/kit.js`, `js/look.js`, `js/people.js` | 3D modelling, lighting and characters |
| `img/`, `people/`, `lib/` | Photos, characters and the 3D engine |

Do not commit backup files. They can hold vendor contacts and prices, and `.gitignore` already skips them.
