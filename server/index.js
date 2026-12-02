// Kacper Orłowski — portfolio server (Node.js + Express)
// Serves the built React app and two small APIs: a view counter and a contact form.
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;
const DATA_DIR = path.join(__dirname, 'data');
const VIEWS_FILE = path.join(DATA_DIR, 'views.json');
const INBOX_FILE = path.join(DATA_DIR, 'messages.jsonl');
const DIST = path.join(__dirname, '..', 'client', 'dist');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '20kb' }));

// Basic security headers
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});

await fs.mkdir(DATA_DIR, { recursive: true });

// ── Views: one count per visitor every 12 h. IPs are hashed with a daily salt and never stored on disk.
let views = 0;
try { views = JSON.parse(await fs.readFile(VIEWS_FILE, 'utf8')).views || 0; } catch {}
const seen = new Map();
const salt = () => new Date().toISOString().slice(0, 10) + (process.env.VIEW_SALT || 'ko');
const visitor = (req) => crypto.createHash('sha256').update(req.ip + salt()).digest('hex').slice(0, 16);
let saveTimer;
const saveViews = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => fs.writeFile(VIEWS_FILE, JSON.stringify({ views })).catch(console.error), 500); };

app.get('/api/views', (req, res) => res.json({ views }));
app.post('/api/views', (req, res) => {
  const id = visitor(req), now = Date.now();
  if (!seen.has(id) || now - seen.get(id) > 12 * 3600e3) { seen.set(id, now); views++; saveViews(); }
  res.json({ views });
});

// ── Contact: validated, rate limited, honeypot. Sends mail when SMTP is configured, always keeps a copy in data/messages.jsonl.
const hits = new Map();
const limited = (req) => {
  const id = visitor(req), now = Date.now();
  const list = (hits.get(id) || []).filter((t) => now - t < 3600e3);
  list.push(now); hits.set(id, list);
  return list.length > 5;
};
const mailer = process.env.SMTP_HOST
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
    await fs.appendFile(INBOX_FILE, JSON.stringify(entry) + '\n');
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

// ── Front end
app.use(express.static(DIST, { maxAge: '7d', index: false, setHeaders: (res, p) => p.endsWith('.html') && res.set('Cache-Control', 'no-cache') }));
app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(path.join(DIST, 'index.html'), (err) => err && res.status(404).send('Run "npm run build" first.')));

app.listen(PORT, () => console.log(`Portfolio server on http://localhost:${PORT}${mailer ? ' (mail on)' : ' (mail off: messages saved to server/data/messages.jsonl)'}`));
