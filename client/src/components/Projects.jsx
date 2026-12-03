import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '../data/profile.js';
import { Icon, Rich, Reveal, Section, Card, Chip, Badge } from './ui.jsx';

function BrowserBar({ url, dark = true }) {
  return (
    <div className={`flex h-8 items-center gap-1.5 px-3 ${dark ? 'bg-black/40' : 'bg-black/5'}`}>
      <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
      <span className="mx-auto max-w-[60%] truncate rounded-md bg-white/10 px-3 py-0.5 text-[10.5px] text-white/60">{url}</span>
    </div>
  );
}

/* Ex Oriente Lux: the site's own spinning vinyl */
function Vinyl({ size = 132 }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute inset-0 rounded-full shadow-[0_18px_40px_rgba(0,0,0,.6)] [animation:spin_5s_linear_infinite]"
        style={{ background: 'conic-gradient(from 30deg, rgba(255,255,255,.10), transparent 15%, transparent 50%, rgba(255,255,255,.08) 65%, transparent 80%), repeating-radial-gradient(circle, #0c0c0c 0 2px, #1b1b1b 2px 3.5px)' }}>
        <div className="absolute inset-[33%] grid place-items-center rounded-full bg-[radial-gradient(circle,#e3bd62,#a57b2a)] ring-4 ring-black/30">
          <span className="text-[9px] font-semibold tracking-[.15em] text-[#2a1a05]">EOL</span>
          <span className="absolute size-1.5 rounded-full bg-black/70" />
        </div>
      </div>
      <svg className="absolute -right-5 -top-3 w-[46%] origin-top-right rotate-[4deg] drop-shadow" viewBox="0 0 60 80" aria-hidden="true">
        <circle cx="50" cy="8" r="7" fill="#9a9a9a" /><path d="M50 8 L44 58 L34 70" stroke="#cfcfcf" strokeWidth="3" fill="none" strokeLinecap="round" /><rect x="28" y="66" width="12" height="8" rx="2" fill="#7a7a7a" transform="rotate(-35 34 70)" />
      </svg>
    </div>
  );
}
function EolPreview() {
  return (
    <div className="h-full overflow-hidden rounded-xl bg-[#120d08]">
      <BrowserBar url="zkulturanawschod.org.pl" />
      <div className="relative flex h-[calc(100%-32px)] items-center justify-between gap-3 px-5 sm:px-10"
        style={{ background: 'radial-gradient(circle at 78% 50%, #3d2b13, #120d08 62%)' }}>
        <div>
          <p className="mb-2 whitespace-nowrap text-[9.5px] font-medium uppercase tracking-[.2em] text-[#c9a24a]">Koncerty domowe</p>
          <p className="font-serif text-[26px] leading-[0.95] text-[#f3e7cf] sm:text-[40px]">Ex Oriente Lux<br /><i className="text-[#d8b25c]">House Gigs</i></p>
          <span className="mt-4 inline-block rounded-full border border-[#c9a24a]/50 px-3 py-1 text-[10.5px] text-[#e8d6ae]">Koncerty →</span>
        </div>
        <div className="origin-right scale-[.78] sm:scale-100"><Vinyl size={128} /></div>
      </div>
    </div>
  );
}

/* Lupa: a magnifying glass that sweeps the page and brings it into focus */
function LupaPreview() {
  const box = useRef(null);
  const [p, setP] = useState({ x: 50, y: 50 });
  const hover = useRef(false);
  useEffect(() => {
    let raf, t0 = performance.now();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (t) => {
      if (!hover.current) {
        const k = (t - t0) / 1000;
        setP({ x: 50 + 32 * Math.sin(k * 0.7), y: 52 + 20 * Math.sin(k * 1.1) });
      }
      raf = requestAnimationFrame(tick);
    };
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e) => {
    const r = box.current.getBoundingClientRect();
    setP({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const layer = (sharp) => (
    <div className={`absolute inset-0 flex flex-col items-center justify-center px-6 text-center ${sharp ? '' : 'blur-[3px] opacity-45 saturate-0'}`}
      style={sharp ? { clipPath: `circle(64px at ${p.x}% ${p.y}%)` } : undefined}>
      <p className={`mb-3 text-[10px] font-medium uppercase tracking-[.3em] ${sharp ? 'text-[#d9d368]' : 'text-white/60'}`}>Lupa · brand studio · Chełm</p>
      <p className="font-serif text-[34px] leading-[0.95] text-white sm:text-[46px]">Your business,<br /><i className={sharp ? 'text-[#d9d368]' : ''}>found.</i></p>
      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {['AI visibility', 'AI receptionist', 'TikTok Shop'].map((s) => (
          <span key={s} className={`rounded-full border px-2.5 py-1 text-[10.5px] ${sharp ? 'border-[#d9d368]/60 text-[#f4f1c9]' : 'border-white/20 text-white/60'}`}>{s}</span>
        ))}
      </div>
    </div>
  );
  return (
    <div ref={box} onPointerMove={move} onPointerEnter={() => (hover.current = true)} onPointerLeave={() => (hover.current = false)}
      className="relative h-full cursor-none overflow-hidden rounded-xl bg-[#0e1013]"
      style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.06) 1px, transparent 1px)', backgroundSize: '14px 14px' }}>
      {layer(false)}{layer(true)}
      <div className="pointer-events-none absolute" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%,-50%)' }} aria-hidden="true">
        <div className="size-[128px] rounded-full border-[3px] border-[#d9d368] shadow-[0_0_0_6px_rgba(0,0,0,.35),inset_0_0_30px_rgba(217,211,104,.15)]" />
        <div className="absolute left-[104px] top-[104px] h-[52px] w-[12px] origin-top -rotate-45 rounded-full bg-gradient-to-b from-[#6b5a2e] to-[#3a2f15]" />
      </div>
    </div>
  );
}

/* This portfolio: a dev server booting in a terminal */
const TERM = [
  { t: '$ npm run dev', c: 'text-white' },
  { t: '  ➜  client   http://localhost:5173', c: 'text-emerald-400' },
  { t: '  ➜  server   express listening on :3001', c: 'text-emerald-400' },
  { t: '  GET  /api/views     200  4 ms', c: 'text-white/45' },
  { t: '  POST /api/contact   200  31 ms', c: 'text-white/45' },
];
function SitePreview() {
  const [n, setN] = useState(0);
  const total = TERM.reduce((a, l) => a + l.t.length, 0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(total); return; }
    const id = setInterval(() => setN((x) => (x > total + 60 ? 0 : x + 1)), 38);
    return () => clearInterval(id);
  }, [total]);
  let left = n;
  return (
    <div className="relative h-full overflow-hidden rounded-xl bg-[#0b0d12]">
      <div className="flex h-8 items-center gap-1.5 bg-white/[.04] px-3">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="mx-auto text-[10.5px] text-white/40">kacper@portfolio — zsh</span>
      </div>
      <pre className="m-0 whitespace-pre-wrap p-4 font-mono text-[11.5px] leading-[1.9] sm:p-5 sm:text-[12.5px]">
        {TERM.map((l, i) => {
          const shown = l.t.slice(0, Math.max(0, left)); left -= l.t.length;
          const typing = shown.length > 0 && shown.length < l.t.length;
          return shown ? <div key={i} className={l.c}>{shown}{typing && <span className="[animation:blink_1s_step-end_infinite]">▍</span>}</div> : null;
        })}
        {n >= total && <span className="text-white [animation:blink_1s_step-end_infinite]">▍</span>}
      </pre>
      <div className="pointer-events-none absolute -bottom-6 -right-6 opacity-20 [animation:spin_14s_linear_infinite]"><Icon name="react" size={120} /></div>
    </div>
  );
}

/* Helpdesk tracker: a live simulation of the app.
   At random intervals a ticket is created, picked up, resolved or commented on. Every change
   goes through the same requests the real API has, clears the stats cache, and the dashboard
   refetches (a slow "miss"); between changes the stats come from the cache in ~1 ms. */
const HD_TITLES = [
  'Laptop won’t boot', 'Printer jams on tray 2', 'Outlook keeps asking for a password', 'Scanner sends blank PDFs',
  'Monitor flickers after update', 'New staff account needed', 'Toner low on 2nd floor MFP', 'VPN won’t connect from home',
  'Excel crashes on open', 'Replace keyboard in reception', 'Wi-Fi drops in meeting room', 'Update office hours on website',
  'Install a PDF editor', 'Headset has no audio', 'Shared drive access request', 'Post a notice on the website',
];
const HD_BADGE = {
  New: 'bg-sky-400/15 text-sky-300',
  'In progress': 'bg-amber-400/15 text-amber-300',
  'Waiting for vendor': 'bg-violet-400/15 text-violet-300',
  Resolved: 'bg-emerald-400/15 text-emerald-300',
};
const HD_TAG = {
  hit: ['hit', 'text-emerald-400'],
  miss: ['miss', 'text-amber-300'],
  clear: ['cleared', 'text-sky-300'],
  saved: ['201', 'text-white/45'],
};
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const hdStart = () => ({
  nextId: 50001,
  seq: 3,
  warm: true,
  tickets: [
    { id: 50000, t: 'Post a notice on the website', s: 'In progress' },
    { id: 49999, t: 'Outlook keeps asking for a password', s: 'Waiting for vendor' },
    { id: 49998, t: 'Printer jams on tray 2', s: 'In progress' },
    { id: 49997, t: 'Laptop won’t boot', s: 'New' },
  ],
  stats: { total: 50000, open: 29987, closed: 403, avg: 5.0 },
  log: [
    { id: 1, m: 'GET', p: '/api/stats', kind: 'miss', ms: 47 },
    { id: 2, m: 'GET', p: '/api/stats', kind: 'hit', ms: 1 },
    { id: 3, m: 'GET', p: '/api/stats', kind: 'hit', ms: 1 },
  ],
});

function useHelpdeskSim(boxRef) {
  const [view, setView] = useState(hdStart);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const s = hdStart();
    let pending = { ...s.stats };
    const timers = new Set();
    const later = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    const show = () => setView({ ...s, tickets: s.tickets.map((t) => ({ ...t })), stats: { ...s.stats }, log: s.log.slice(-6) });
    const log = (m, p, kind, ms) => s.log.push({ id: ++s.seq, m, p, kind, ms });

    // a write changed the data: the API clears the stats cache, then the dashboard refetches
    const changed = () => {
      s.warm = false;
      later(500, () => {
        log('GET', '/api/stats', 'miss', rnd(44, 76));
        s.stats = { ...pending };
        s.warm = true;
        show();
      });
    };
    const act = () => {
      const open = s.tickets.filter((t) => !t.leaving);
      const r = Math.random();
      let kind = r < 0.22 ? 'create' : r < 0.36 ? 'pickup' : r < 0.55 ? 'resolve' : r < 0.64 ? 'comment' : 'poll';
      if (open.length <= 2) kind = 'create';
      else if (open.length >= 5) kind = 'resolve';

      if (kind === 'create') {
        const used = new Set(open.map((t) => t.t));
        const t = { id: s.nextId++, t: pick(HD_TITLES.filter((x) => !used.has(x))), s: 'New', fresh: true };
        s.tickets.unshift(t);
        later(600, () => { t.fresh = false; show(); }); // entry animation done
        pending = { ...pending, total: pending.total + 1, open: pending.open + 1 };
        log('POST', '/api/requests', 'clear');
        changed();
      } else if (kind === 'pickup' && open.some((t) => t.s === 'New')) {
        const t = pick(open.filter((x) => x.s === 'New'));
        t.s = Math.random() < 0.75 ? 'In progress' : 'Waiting for vendor';
        t.fresh = false;
        log('PATCH', `/api/requests/${t.id}/status`, 'clear');
        changed();
      } else if (kind === 'resolve' || kind === 'pickup') {
        const working = open.filter((x) => x.s !== 'New');
        const t = pick(working.length ? working : open);
        t.s = 'Resolved';
        t.fresh = false;
        pending = { ...pending, open: pending.open - 1, closed: pending.closed + 1, avg: Math.min(5.4, Math.max(4.6, Math.round((pending.avg + (Math.random() - 0.5) * 0.2) * 10) / 10)) };
        log('PATCH', `/api/requests/${t.id}/status`, 'clear');
        changed();
        // resolved tickets leave the open queue
        later(1400, () => { t.leaving = true; show(); later(450, () => { s.tickets = s.tickets.filter((x) => x !== t); show(); }); });
      } else if (kind === 'comment') {
        const t = pick(open);
        log('POST', `/api/requests/${t.id}/comments`, 'saved'); // comments don't touch the stats, so the cache stays
      } else {
        log('GET', '/api/stats', 'hit', Math.random() < 0.8 ? 1 : 2);
      }
      show();
    };
    const step = () => {
      const r = boxRef.current?.getBoundingClientRect();
      if (!document.hidden && r && r.bottom > 0 && r.top < innerHeight) act();
      later(rnd(1600, 2900), step);
    };
    later(1200, step);
    return () => timers.forEach(clearTimeout);
  }, [boxRef]);
  return view;
}

const ENTER = { opacity: 0, transform: 'translateY(4px)', animation: 'ltr .4s ease forwards' };
function LogLine({ l, fresh }) {
  const [tag, tone] = HD_TAG[l.kind];
  return (
    <div className="flex items-baseline gap-2 whitespace-nowrap" style={fresh ? ENTER : undefined}>
      <span className={`w-10 shrink-0 ${l.m === 'GET' ? 'text-emerald-400' : l.m === 'POST' ? 'text-sky-300' : 'text-violet-300'}`}>{l.m}</span>
      <span className="min-w-0 truncate text-white/75">{l.p}</span>
      <span className="ml-auto shrink-0 text-white/55">{l.ms != null && `${l.ms} ms`}</span>
      <span className={`shrink-0 ${tone}`}>{tag}</span>
    </div>
  );
}
function HelpdeskPreview() {
  const box = useRef(null);
  const v = useHelpdeskSim(box);
  const tiles = [
    ['Tickets', v.stats.total.toLocaleString('en-US')],
    ['Open', v.stats.open.toLocaleString('en-US')],
    ['Closed 7d', String(v.stats.closed)],
    ['Avg close', `${v.stats.avg.toFixed(1)} d`],
  ];
  const last = v.log[v.log.length - 1];
  return (
    <div ref={box} className="h-full overflow-hidden rounded-xl bg-[#0f1115]">
      <BrowserBar url="localhost:5173 · helpdesk" />
      <div className="grid h-[calc(100%-32px)] grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4">
        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {tiles.map(([k, val]) => (
              <div key={k} className="min-w-0 overflow-hidden rounded-lg bg-white/[.05] px-2 py-1.5 sm:px-2.5">
                <p className="truncate text-[9px] text-white/45 sm:text-[10px]">{k}</p>
                <p key={val} className="mt-0.5 font-serif text-[15px] leading-tight text-white sm:text-[18px]" style={ENTER}>{val}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1.5">
            {v.tickets.slice(0, 4).map((t, j) => (
              <div key={t.id}
                className={`${j > 1 ? 'hidden sm:flex' : 'flex'} items-center gap-2 rounded-md border-l-2 bg-white/[.03] px-2.5 py-[5px] transition-all duration-500 ${j === 0 ? 'border-sky-400' : 'border-transparent'} ${t.leaving ? 'translate-x-3 opacity-0' : ''}`}
                style={t.fresh ? ENTER : undefined}>
                <span className="truncate text-[11.5px] text-white/85">{t.t}</span>
                <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[9.5px] transition-colors duration-300 ${HD_BADGE[t.s]}`}>{t.s}</span>
              </div>
            ))}
          </div>
          {/* phones: just the latest request */}
          <div className="mt-auto rounded-md bg-black/45 px-2.5 py-1.5 font-mono text-[10px] sm:hidden">
            <LogLine key={last.id} l={last} fresh />
          </div>
        </div>
        <div className="hidden min-w-0 flex-col rounded-lg bg-black/45 p-3 font-mono text-[10.5px] leading-[1.95] sm:flex">
          <div className="mb-1 flex items-center justify-between text-white/35">
            <span>$ dotnet run · :5056</span>
            <span className={`inline-flex items-center gap-1.5 ${v.warm ? 'text-emerald-400/80' : 'text-amber-300/80'}`}>
              <span className={`size-1.5 rounded-full bg-current ${v.warm ? '' : 'animate-pulse'}`} />cache {v.warm ? 'warm' : 'cold'}
            </span>
          </div>
          {v.log.slice(-5).map((l) => <LogLine key={l.id} l={l} fresh={l.id === last.id} />)}
          <p className="mt-auto border-t border-white/10 pt-1.5 text-white/45">stats median <span className="text-white/80">47 ms → 1 ms</span></p>
        </div>
      </div>
    </div>
  );
}

const PREVIEW = { eol: EolPreview, helpdesk: HelpdeskPreview, lupa: LupaPreview, site: SitePreview };

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <div className="space-y-6">
        {projects.map((pr, i) => {
          const P = PREVIEW[pr.key];
          return (
            <Reveal key={pr.key} delay={i * 60}>
              <Card className="overflow-hidden p-2.5">
                {P && <div className="h-[220px] sm:h-[250px]"><P /></div>}
                <div className="p-4 pt-6 sm:p-5 sm:pt-7">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-[30px] leading-[1.05] sm:text-[32px]">{pr.name}</h3>
                      <p className="mt-1.5 text-[15px] text-mute">{pr.tagline}</p>
                    </div>
                    <div className="shrink-0 pt-1"><Badge tone={pr.status === 'Live' ? 'live' : 'wip'}>{pr.status}</Badge></div>
                  </div>
                  <ul className="mt-5 space-y-2.5 text-[15px] leading-[1.65] text-mute">
                    {pr.points.map((p, j) => (
                      <li key={j} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:size-1.5 before:rounded-full before:bg-faint/60"><Rich text={p} /></li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2">{pr.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
                  {pr.links.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {pr.links.map((l) => (
                        <a key={l.label} href={l.href} target="_blank" rel="noopener"
                          className={`group inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-[13.5px] font-medium transition-all ${l.primary ? 'bg-ink text-bg hover:opacity-90' : 'border border-line text-mute hover:text-ink'}`}>
                          {l.label} <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
