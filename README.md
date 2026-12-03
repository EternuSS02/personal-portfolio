<h2 align="center">
  Kacper Orłowski · Portfolio
  <!-- After deploying, turn the title into a link: <a href="https://YOUR-SITE">Kacper Orłowski · Portfolio</a> -->
</h2>

<p align="center">
  <img src="readme-img/hero.png" alt="Portfolio hero: Kacper Orłowski, Software Developer" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/EternuSS02/personal-portfolio/actions/workflows/ci.yml"><img src="https://github.com/EternuSS02/personal-portfolio/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  &nbsp;
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  &nbsp;
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" alt="Express 5" />
  &nbsp;
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  &nbsp;
  <img src="https://img.shields.io/badge/Node.js-26-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 26" />
  &nbsp;
  <img src="https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white" alt="Docker ready" />
</p>

<h3 align="center">
  <a href="https://github.com/EternuSS02/personal-portfolio/issues">Report a bug</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/EternuSS02/personal-portfolio/issues">Suggest an idea</a>
</h3>

## TL;DR

My personal site: a React front end with a small Node.js + Express API behind it. It shows what I build, where I work and what I'm learning, with a few live, interactive pieces along the way. Look around, take ideas, and if you reuse a big chunk, a link back is appreciated.

## 🛠 Built with

The site is a single page, written from scratch. All text lives in one data file, so changing content never means touching components.

- **React 19 + Vite:** front end, components and animations
- **Tailwind CSS 4:** styling, dark and light themes
- **Node.js + Express 5:** API for views, the contact form, GitHub activity and coding status
- **Docker:** one image that builds the site and runs the server
- **GitHub Actions:** builds, smoke-tests the API and builds the Docker image on every push

## ✨ Features

🖥 **Live project previews:** the helpdesk tracker card runs a small simulation of the real app: tickets get created, picked up and resolved, and the API log shows the stats cache going cold and warm again.

🐙 **GitHub activity:** a contribution calendar served by the Express API and cached for an hour. A WakaTime connection adds "Online in VS Code" and yesterday's coding time.

🌍 **ASCII globe:** a canvas hologram of Earth with my home town pinned. It spins on its own, you can drag it, and it runs at a steady 30 fps even on slower laptops.

✍️ **Details:** rotating roles in the hero, a ⌘K command palette, theme switch with a circular reveal, scroll-driven reveals.

📬 **Contact form:** validated on the server, rate limited, with a spam honeypot. Sends to my inbox through SMTP.

📱 **Responsive and considerate:** works on any screen, keyboard accessible, respects reduced-motion settings. The view counter hashes visitor IPs with a daily salt and never stores them.

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="readme-img/helpdesk.png" alt="Helpdesk tracker live preview" /></td>
    <td width="50%"><img src="readme-img/github-activity.png" alt="GitHub activity calendar" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Helpdesk tracker, live preview</sub></td>
    <td align="center"><sub>GitHub activity</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="readme-img/globe.png" alt="ASCII globe with Chełm, Poland marked" /></td>
    <td width="50%" align="center"><img src="readme-img/mobile.png" alt="Mobile view, light theme" width="44%" /></td>
  </tr>
  <tr>
    <td align="center"><sub>ASCII globe</sub></td>
    <td align="center"><sub>Phone, light theme</sub></td>
  </tr>
</table>

## 🚀 Getting started

You need [Node.js](https://nodejs.org) 20 or newer (built on 26) and Git.

```bash
git clone https://github.com/EternuSS02/personal-portfolio.git
cd personal-portfolio
npm run setup      # installs server + client packages
npm run dev        # site on http://localhost:5173, API on http://localhost:3001
```

Production build:

```bash
npm run build      # builds client/dist
npm start          # Express serves the site and the API on http://localhost:3001
```

With Docker:

```bash
docker build -t kacper-portfolio .
docker run -p 3001:3001 --env-file .env -v portfolio-data:/app/server/data kacper-portfolio
```

## 📖 Make it yours

```
client/src/data/profile.js   ← all text, links, projects and experience
client/src/components/       sections and UI
client/public/               photo and images
server/index.js              Express API
```

Words wrapped in `**double asterisks**` in `profile.js` are highlighted. Empty values are hidden automatically.

### Environment variables

Copy `.env.example` to `.env`. Everything is optional: features without settings stay hidden or fall back quietly.

| Variable | What it does |
|---|---|
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Sends contact-form messages by email (for Gmail, use an App Password). Without them, messages are saved to `server/data/messages.jsonl`. |
| `CONTACT_TO` | Inbox that receives the messages |
| `GITHUB_USER` | Whose contribution calendar to show |
| `WAKATIME_CLIENT_ID`, `WAKATIME_CLIENT_SECRET` | Online/Offline status and yesterday's coding time, see below |

### WakaTime status

WakaTime API keys can only *send* data, so reading it uses OAuth (one-time setup):

1. Install the WakaTime extension in your editor.
2. Create an app at [wakatime.com/apps](https://wakatime.com/apps) with the redirect URI `http://localhost:3001/api/coding/callback`.
3. Put its id and secret in `.env`, run `npm run dev` and open http://localhost:3001/api/coding/login.

The token is stored in `server/data/wakatime.json` (git-ignored) and renewed automatically. Only online/offline, the editor name and yesterday's total ever reach the browser.

In GitHub, turn on **Settings → Public profile → Include private contributions** so work in private repos shows in the calendar.

### ⭐ Show your support

If you like it or it gave you an idea, a star on the repo is appreciated.

---
