# Kacper Orłowski — Portfolio

React + Tailwind CSS front end, Node.js + Express back end.

```
client/            React app (Vite, Tailwind CSS v4)
  src/data/profile.js   ← ALL text and links live here
  src/data/icons.js     brand icons (devicon / simple-icons)
  src/components/       sections and UI
  public/               put your photo and cycling photos here
server/index.js    Express: serves the built site + /api/views, /api/contact, /api/github, /api/coding
```

## Run it

```bash
npm run setup      # installs server + client packages (first time only)
npm run dev        # client on http://localhost:5173, API on :3001 (proxied)
```

Production:

```bash
npm run build      # builds client/dist
npm start          # Express serves everything on http://localhost:3001
```

Requires Node.js 20 or newer.

## Edit content

Everything is in `client/src/data/profile.js`: hero text, skills, experience, projects,
highlights and the personal section. Words wrapped in `**double asterisks**` are highlighted.
Empty values are hidden automatically.

- **Your photo:** copy it to `client/public/me.jpg` and set `photo: 'me.jpg'`.
- **GitHub / LinkedIn:** fill `socials.github` and `socials.linkedin`. The icons appear once set.
- **Dates:** fill `dates` on each experience entry.
- **Komoot:** set `profileUrl`, `pr.value` (e.g. `'112'`) and an optional `note`.
  Put up to 4 photos in `client/public/cycling/` and list them in `photos`.

- **Hero line:** `hero.main` is the handwritten title, `hero.roles` rotate after the "&".
- **Resume:** put a PDF in `client/public/` and set `resume` to its file name. A CV button appears in the hero.
- **Globe:** the ASCII globe at the bottom draws from `src/data/land-mask.js` (3° world land map).

## GitHub activity

`/api/github` fetches your contribution calendar, caches it for an hour, and the section
draws the heatmap from it. No key needed. Set `githubStats: true` in profile.js to also show
streak, active days, busiest day and total. In GitHub, turn on
Settings → Public profile → **Include private contributions** so work in private repos counts.

The **Online / Offline** line and **Yesterday coded** come from `/api/coding` (WakaTime).
Install the WakaTime extension in VS Code on your home PC, put your WakaTime API key in
`.env` as `WAKATIME_API_KEY`, and the line appears. Only online/offline, the editor name
and yesterday's total are sent to the browser.

## Contact form email

Without settings, messages are saved to `server/data/messages.jsonl`.
To get them by email, copy `.env.example` to `.env` and fill in SMTP details
(for Gmail use an App Password, not your normal password).

## Docker

```bash
docker build -t kacper-portfolio .
docker run -p 3001:3001 --env-file .env -v portfolio-data:/app/server/data kacper-portfolio
```

## CI

`.github/workflows/ci.yml` runs on every push: installs, builds the client, smoke-tests
the Express API (views + contact) and builds the Docker image.

## Deploy

Any host that runs Node.js works (Render, Railway, Fly.io, a VPS):
build command `npm run setup && npm run build`, start command `npm start`.
Set the SMTP variables in the host's dashboard. The view counter is kept in
`server/data/views.json`, so use a host with a persistent disk if you want it to survive redeploys.
