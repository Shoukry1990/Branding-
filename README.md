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

## Where saved work is kept

Designs, vendors and history are kept in each visitor's own browser. They are not shared between people or devices, and clearing browser data removes them. Use "Save a backup" at the bottom of the home page to keep a copy or move it.

Designing together (shared designs, live names, moving items, walking side by side) is built in but switched off here, because it needs a live database. To turn it on, provide `db` (`collection(name).onSnapshot`, `doc(path).set`, `doc(path).delete`), `room` (`presence`, `onPeers`) and `user` (`me`, `profiles`) through `window.claude.use(name)` before `js/app.js` loads.

## What is where

| Folder | Content |
|---|---|
| `index.html` | Home screen, tools and styles |
| `js/app.js` | Editing, walking, map, history, saving |
| `js/areas.js` | The eight areas and their equipment |
| `js/items.js` | Branding items and ready concepts |
| `js/kit.js`, `js/look.js`, `js/people.js` | 3D modelling, lighting and characters |
| `img/`, `people/`, `lib/` | Photos, characters and the 3D engine |

Do not commit backup files. They can hold vendor contacts and prices, and `.gitignore` already skips them.
