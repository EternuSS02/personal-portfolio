// Kacper Orłowski — portfolio API (Express)
// The routes live here so two places can use them: server/index.js (your PC, Docker)
// and api/index.js (Vercel). Data goes through store.js: Redis on Vercel, a JSON file elsewhere.
import express from 'express';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { store } from './store.js';

const PORT = process.env.PORT || 3001;

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '20kb' }));

// Basic security headers
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});

// Lets the front end ask "is the API running?" before showing things that need it.
app.get('/api/health', (req, res) => res.set('Cache-Control', 'no-store').json({ ok: true, store: store.kind }));

// Views counter - one count per visitor every 12h. IPs hashed with a daily salt, never stored.
const salt = () => new Date().toISOString().slice(0, 10) + (process.env.VIEW_SALT || 'ko');
const visitor = (req) => crypto.createHash('sha256').update(req.ip + salt()).digest('hex').slice(0, 16);

app.get('/api/views', async (req, res) => res.json({ views: (await store.get('views')) || 0 }));
app.post('/api/views', async (req, res) => {
  const views = (await store.once(`seen:${visitor(req)}`, 12 * 3600))
    ? await store.incr('views')
    : (await store.get('views')) || 0;
  res.json({ views });
});

// Contact form - honeypot + max 5 messages/hour per visitor. Every message is saved in the store,
// and emailed too when SMTP is set up. (The hourly limit lives in memory: good enough for a portfolio.)
const hits = new Map();
const limited = (req) => {
  const id = visitor(req), now = Date.now();
  const list = (hits.get(id) || []).filter((t) => now - t < 3600e3);
  list.push(now); hits.set(id, list);
  return list.length > 5;
};
const mailer = process.env.SMTP_HOST && process.env.SMTP_PASS // both needed, or messages are only saved
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: (process.env.SMTP_PORT || '465') === '465',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

app.post('/api/contact', async (req, res) => {
  const { name = '', email = '', message = '', website = '' } = req.body || {};
  if (website) return res.json({ ok: true }); // bot filled the hidden field
  if (limited(req)) return res.status(429).json({ ok: false, error: 'Too many messages, try again later.' });
  const n = String(name).trim(), e = String(email).trim(), m = String(message).trim();
  if (!n || n.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || e.length > 120 || m.length < 10 || m.length > 3000) {
    return res.status(400).json({ ok: false, error: 'Please check your name, email and message.' });
  }
  const entry = { at: new Date().toISOString(), name: n, email: e, message: m };
  try {
    await store.push('messages', entry);
    if (mailer) {
      await mailer.sendMail({
        from: `"Portfolio" <${process.env.SMTP_USER}>`,
        to: process.env.CONTACT_TO || 'k.orlowski2002@gmail.com',
        replyTo: `"${n.replace(/"/g, '')}" <${e}>`,
        subject: `Portfolio message from ${n}`,
        text: `${m}\n\n— ${n} <${e}>`,
      });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('contact failed:', err.message);
    res.status(500).json({ ok: false, error: 'Could not send right now.' });
  }
});

// GitHub activity - cached for an hour. The Cache-Control header lets Vercel's CDN keep the answer
// too, so most visitors never even wake the function. Last good copy if the calendar API is down.
const GH_USER = process.env.GITHUB_USER || 'EternuSS02';
let gh = { data: null, at: 0 };
app.get('/api/github', async (req, res) => {
  res.set('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  if (gh.data && Date.now() - gh.at < 3600e3) return res.json(gh.data);
  try {
    const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${GH_USER}?y=last`);
    if (!r.ok) throw new Error(`calendar ${r.status}`);
    const cal = await r.json();
    gh = { at: Date.now(), data: { user: GH_USER, contributions: cal.contributions } };
    res.json(gh.data);
  } catch (err) {
    console.error('github failed:', err.message);
    res.set('Cache-Control', 'no-store');
    if (gh.data) return res.json(gh.data);
    res.status(502).json({ error: 'GitHub data unavailable' });
  }
});

// WakaTime status - "Online" if the editor sent activity in the last 15 minutes, refreshed at most once a minute.
// WakaTime API keys are write-only (they're for the editor extension), so reading needs OAuth.
// The token is kept in the store under "wakatime". Setup steps: see .env.example in the project root.
const WT = { id: process.env.WAKATIME_CLIENT_ID, secret: process.env.WAKATIME_CLIENT_SECRET };
const WT_REDIRECT = `http://localhost:${PORT}/api/coding/callback`;
const EDITORS = { vscode: 'VS Code', visualstudio: 'Visual Studio', cursor: 'Cursor', rider: 'Rider', intellijidea: 'IntelliJ IDEA', godot: 'Godot', zed: 'Zed', neovim: 'Neovim', vim: 'Vim' };
let wtToken = null;
const loadToken = async () => (wtToken ??= await store.get('wakatime'));

const tokenRequest = async (params) => {
  const r = await fetch('https://wakatime.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ client_id: WT.id, client_secret: WT.secret, redirect_uri: WT_REDIRECT, ...params }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw new Error(`token ${r.status} ${d.error || ''}`.trim());
  const expiresAt = d.expires_at ? Date.parse(d.expires_at) : Date.now() + (Number(d.expires_in) || 3600) * 1000;
  wtToken = { access: d.access_token, refresh: d.refresh_token || wtToken?.refresh, expiresAt };
  await store.set('wakatime', wtToken);
};
let refreshing = null; // one refresh at a time, even if two requests need it at once
const refresh = () => (refreshing ||= tokenRequest({ grant_type: 'refresh_token', refresh_token: wtToken.refresh }).finally(() => { refreshing = null; }));
const wtGet = async (url) => {
  if (wtToken.refresh && wtToken.expiresAt - Date.now() < 60e3) await refresh();
  let r = await fetch(url, { headers: { Authorization: `Bearer ${wtToken.access}` } });
  if (r.status === 401 && wtToken.refresh) { await refresh(); r = await fetch(url, { headers: { Authorization: `Bearer ${wtToken.access}` } }); }
  return r;
};

// Login only works on your own PC, never in production - nobody else can connect their account
const onThisPc = (req) => process.env.NODE_ENV !== 'production' && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
let wtState = null;
app.get('/api/coding/login', (req, res) => {
  if (!onThisPc(req)) return res.status(403).send('Only available on localhost.');
  if (!WT.id || !WT.secret) return res.status(400).send('Add WAKATIME_CLIENT_ID and WAKATIME_CLIENT_SECRET to .env first, then restart.');
  wtState = crypto.randomBytes(16).toString('hex'); // random value that proves the callback comes from this login
  const q = new URLSearchParams({ client_id: WT.id, response_type: 'code', redirect_uri: WT_REDIRECT, scope: 'read_summaries,read_heartbeats', state: wtState });
  res.redirect(`https://wakatime.com/oauth/authorize?${q}`);
});
app.get('/api/coding/callback', async (req, res) => {
  if (!onThisPc(req) || !wtState || req.query.state !== wtState) return res.status(403).send('Invalid login attempt, start again at /api/coding/login.');
  wtState = null;
  if (!req.query.code) return res.status(400).send(`WakaTime said: ${req.query.error || 'no code'}`);
  try {
    await tokenRequest({ grant_type: 'authorization_code', code: String(req.query.code) });
    coding = { data: null, at: 0 };
    res.send(`WakaTime connected (token saved in ${store.kind === 'redis' ? 'Redis' : 'server/data/store.json'}). You can close this tab.`);
  } catch (err) {
    console.error('wakatime login failed:', err.message);
    res.status(500).send('Could not get a token, check the server log.');
  }
});

const wtStatus = async () => (!WT.id || !WT.secret ? 'off' : (await loadToken()) ? 'connected' : 'waiting');
let coding = { data: null, at: 0 };
app.get('/api/coding', async (req, res) => {
  const state = await wtStatus();
  if (state !== 'connected') {
    // detailed hints only on your own PC; visitors just get a plain 404
    const hint = state === 'off'
      ? 'WAKATIME_CLIENT_ID or WAKATIME_CLIENT_SECRET is missing from .env (restart the server after editing it)'
      : `Not connected yet: open http://localhost:${PORT}/api/coding/login`;
    return res.status(404).json({ error: onThisPc(req) ? hint : 'Coding status is not set up' });
  }
  res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  if (coding.data && Date.now() - coding.at < 60e3) return res.json(coding.data);
  try {
    const base = 'https://wakatime.com/api/v1/users/current';
    const [me, sum] = await Promise.all([
      wtGet(base).then((r) => {
        if (!r.ok) throw new Error(`wakatime ${r.status}`);
        return r.json();
      }),
      wtGet(`${base}/summaries?range=Yesterday`).then((r) => (r.ok ? r.json() : null)),
    ]);
    const u = me.data || {};
    const raw = String(u.last_plugin_name || u.last_plugin || '').split('/')[0].trim();
    const last = u.last_heartbeat_at ? Date.parse(u.last_heartbeat_at) : 0;
    coding = {
      at: Date.now(),
      data: {
        online: Date.now() - last < 15 * 60e3,
        editor: EDITORS[raw.toLowerCase().replace(/[^a-z]/g, '')] || raw || null,
        yesterdaySeconds: Math.round(sum?.cumulative_total?.seconds ?? sum?.data?.[0]?.grand_total?.total_seconds ?? 0),
      },
    };
    res.json(coding.data);
  } catch (err) {
    console.error('coding status failed:', err.message);
    res.set('Cache-Control', 'no-store');
    if (coding.data) return res.json(coding.data);
    res.status(502).json({ error: 'Coding status unavailable' });
  }
});

// What's switched on, for the startup message in server/index.js
const WT_TEXT = {
  off: 'off (no WAKATIME_CLIENT_ID / WAKATIME_CLIENT_SECRET in .env)',
  waiting: `not connected yet, open http://localhost:${PORT}/api/coding/login`,
  connected: 'connected',
};
export const status = async () => ({
  mail: mailer ? 'on' : 'off (messages only saved)',
  store: store.kind === 'redis' ? 'Redis' : 'server/data/store.json',
  wakatime: WT_TEXT[await wtStatus()],
});

export default app;
