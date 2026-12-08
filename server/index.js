// Kacper Orłowski — portfolio server for your PC and Docker
// Takes the API from app.js, adds the built React site on top, and starts listening.
// (On Vercel this file isn't used: the CDN serves the site and api/index.js runs the API.)
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app, { status } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;
const DIST = path.join(__dirname, '..', 'client', 'dist');

// Front end
app.use(express.static(DIST, { maxAge: '7d', index: false, setHeaders: (res, p) => p.endsWith('.html') && res.set('Cache-Control', 'no-cache') }));
app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(path.join(DIST, 'index.html'), (err) => err && res.status(404).send('Run "npm run build" first.')));

app.listen(PORT, async () => {
  const s = await status();
  console.log(`Portfolio server on http://localhost:${PORT}`);
  console.log(`Mail: ${s.mail} · Data: ${s.store} · WakaTime: ${s.wakatime}`);
});
