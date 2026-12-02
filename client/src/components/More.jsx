import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Bike, Copy, Mail, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { profile, highlights, personal } from '../data/profile.js';
import { Icon, Rich, Reveal, Section, Card, Badge, LogoTile, useToast, copyText, useInView } from './ui.jsx';

/* ───────────── Highlights ───────────── */
function CountUp({ to, run }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setV(to);
    let raf; const t0 = performance.now(), dur = 1100;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); setV(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return v;
}
function Stat({ h, delay }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useInView(ref, () => setTimeout(() => setSeen(true), 250));
  return (
    <Reveal delay={delay} className="h-full">
      <Card className="h-full p-6">
        <div ref={ref} className="flex items-start justify-between gap-3">
          <div className="font-serif text-[clamp(40px,7vw,50px)] leading-none tracking-[-0.02em]">
            {h.count != null ? <><CountUp to={h.count} run={seen} />{h.big.replace(/^\d+/, '')}</> : h.big}
            {h.unit && <span className="ml-2 text-[0.6em] tracking-normal">{h.unit.trim()}</span>}
          </div>
          {h.year && <span className="pt-1 text-[12px] text-faint">{h.year}</span>}
        </div>
        <p className="mt-2.5 text-[12.5px] font-medium text-accent">{h.sub}</p>
        <p className="mt-4 text-[15px] font-semibold">{h.title}</p>
        <p className="mt-1 text-[14px] leading-relaxed text-mute">{h.text}</p>
      </Card>
    </Reveal>
  );
}
export function Highlights() {
  return (
    <Section id="highlights" title="Highlights">
      <div className="grid gap-4 sm:grid-cols-2">
        {highlights.map((h, i) => <Stat key={h.title} h={h} delay={(i % 2) * 80} />)}
      </div>
    </Section>
  );
}

/* ───────────── Personal ───────────── */
function CyclingCard() {
  const c = personal.cycling;
  const slots = Array.from({ length: 4 }, (_, i) => c.photos[i]);
  return (
    <Card className="p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-[#6aa127]/12 ring-1 ring-[#6aa127]/30"><Icon name="komoot" size={22} /></span>
          <div>
            <h3 className="font-serif text-[30px] leading-none">{c.app}</h3>
            <p className="mt-1 text-[14px] text-faint">{c.sport}</p>
          </div>
        </div>
        {c.profileUrl && (
          <a href={c.profileUrl} target="_blank" rel="noopener" className="group inline-flex h-10 items-center gap-1.5 rounded-xl border border-line px-3.5 text-[13px] font-medium hover:bg-card-2">
            Follow <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        )}
      </div>
      <div className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className={`font-serif text-[clamp(56px,11vw,76px)] leading-[0.9] tracking-[-0.02em] ${c.pr.value ? '' : 'text-faint/35'}`} title={c.pr.value ? undefined : 'PR coming soon'}>{c.pr.value || '000'}</span>
        <span className="text-[16px] text-mute">{c.pr.unit}</span>
        <span className="text-[13px] text-faint">{c.pr.label} PR</span>
      </div>
      {c.note && <p className="mt-2 text-[13px] font-medium text-accent">{c.note}</p>}
      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {slots.map((src, i) => src ? (
          <img key={i} src={src} alt={`Cycling photo ${i + 1}`} loading="lazy" className="aspect-square w-full rounded-xl object-cover ring-1 ring-line transition-transform duration-300 hover:scale-[1.03]" />
        ) : (
          <div key={i} className="grid aspect-square place-items-center rounded-xl border border-dashed border-dash bg-card-2 text-faint/70"
            style={{ backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 10px, rgba(127,127,127,.06) 10px 11px)' }}>
            <Bike size={22} strokeWidth={1.6} />
          </div>
        ))}
      </div>
    </Card>
  );
}
export function Personal() {
  return (
    <Section id="personal" title="Personal">
      <div className="space-y-4">
        <Reveal><CyclingCard /></Reveal>
        {personal.roles.map((r) => (
          <Reveal key={r.org}>
            <Card className="p-6 sm:p-7">
              <div className="flex flex-wrap items-start gap-4">
                <LogoTile text={r.logo} bg={r.logoBg} />
                <div className="min-w-[180px] flex-1">
                  <h3 className="font-serif text-[27px] leading-[1.1]">{r.title}</h3>
                  <p className="mt-1 text-[14px] text-faint">{r.org}</p>
                </div>
                <Badge>{r.tag}</Badge>
              </div>
              <p className="mt-5 text-[15px] leading-[1.65] text-mute"><Rich text={r.text} /></p>
            </Card>
          </Reveal>
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          {personal.extras.map((x, i) => (
            <Reveal key={x.title} delay={i * 80} className="h-full">
              <Card className="h-full p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-card-2 ring-1 ring-line"><Icon name={x.icon} size={20} color={x.color} /></span>
                  <span className="text-[12px] text-faint">{x.label}</span>
                </div>
                <p className="mt-5 font-serif text-[26px] leading-none">{x.title}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-mute">{x.text}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ───────────── Contact ───────────── */
const line = 'w-full border-0 border-b border-line bg-transparent px-0 py-3 text-[16px] text-ink outline-none transition-colors placeholder:text-faint focus:border-accent focus-visible:outline-none';
export function Contact() {
  const toast = useToast();
  const [state, setState] = useState('idle');
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const grow = (e) => { e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; };
  const copy = async () => toast((await copyText(profile.email)) ? 'Email copied' : profile.email);

  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) throw new Error();
      setState('sent'); setForm({ name: '', email: '', message: '', website: '' });
    } catch { setState('error'); }
  };

  return (
    <Section id="contact" className="!py-24">
      <Reveal className="text-center">
        <p className="mb-3 text-[14px] text-faint">Contact</p>
        <h2 className="font-serif text-[clamp(42px,8vw,60px)] leading-[0.98] tracking-[-0.02em] text-balance">Let’s work <i>together</i></h2>
        <p className="mx-auto mt-5 max-w-[46ch] text-[16px] text-mute">Hiring for IT support or a developer role, or need a website for your business? Send me a message.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          <a href={`mailto:${profile.email}`} className="inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 text-[15px] font-medium text-bg transition-opacity hover:opacity-90"><Mail size={17} /> Email me</a>
          <button onClick={copy} className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-card px-5 text-[15px] font-medium text-mute transition-colors hover:text-ink"><Copy size={16} /> Copy email</button>
        </div>
        <p className="mt-4 text-[14px] text-faint select-all">{profile.email}</p>
      </Reveal>

      <Reveal delay={120}>
        <form onSubmit={submit} className="mx-auto mt-14 max-w-[520px]">
          <p className="mb-2 text-center text-[13px] text-faint">or write here</p>
          <div className="grid gap-x-8 sm:grid-cols-2">
            <label className="sr-only" htmlFor="c-name">Name</label>
            <input id="c-name" required maxLength={80} value={form.name} onChange={set('name')} placeholder="Name" autoComplete="name" className={line} />
            <label className="sr-only" htmlFor="c-email">Email</label>
            <input id="c-email" required type="email" maxLength={120} value={form.email} onChange={set('email')} placeholder="Email" autoComplete="email" className={line} />
          </div>
          <label className="sr-only" htmlFor="c-msg">Message</label>
          <textarea id="c-msg" required minLength={10} maxLength={3000} rows={1} value={form.message} onChange={set('message')} onInput={grow} placeholder="Message" className={`${line} max-h-64 resize-none overflow-y-auto`} />
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="hidden" aria-hidden="true" />
          <div className="mt-5 flex items-center justify-between gap-4">
            <p aria-live="polite" className="min-w-0 text-[13px]">
              {state === 'sent' && <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400"><CheckCircle2 size={15} /> Sent. Thanks!</span>}
              {state === 'error' && <span className="inline-flex items-center gap-1.5 text-mute"><AlertCircle size={15} className="shrink-0 text-amber-500" /> Couldn’t send from here, use the email above.</span>}
            </p>
            <button disabled={state === 'sending'} className="group inline-flex shrink-0 items-center gap-3 text-[15px] font-medium text-ink disabled:opacity-60">
              {state === 'sending' ? 'Sending' : 'Send'}
              <span className="grid size-10 place-items-center rounded-full bg-accent text-white dark:text-[#0a0a0b] transition-transform duration-300 group-hover:translate-x-1">
                {state === 'sending' ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
              </span>
            </button>
          </div>
        </form>
      </Reveal>
    </Section>
  );
}

/* ───────────── Footer: dotted ridge with a low sun ─────────────
   Same dot language as the page background, drawn as a moving mountain line.
   Dots lift and warm up around the cursor. */
export function Footer() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, raf = 0, frame = 0, col = {};
    const mouse = { x: -1e4, y: -1e4 };
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      col = { dot: cs.getPropertyValue('--faint').trim() || '#777', ink: cs.getPropertyValue('--ink').trim() || '#eee', acc: cs.getPropertyValue('--accent').trim() || '#d9d368' };
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = c.clientWidth; H = c.clientHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const TAU = Math.PI * 2;
    const front = (x, t) => { const u = x / W; return H * 0.64 - H * 0.28 * (0.55 * Math.sin(u * TAU * 1.5 + t * 0.10 + 1) + 0.3 * Math.sin(u * TAU * 3.6 - t * 0.07) + 0.15 * Math.sin(u * TAU * 8.5 + t * 0.16)); };
    const back = (x, t) => { const u = x / W; return H * 0.46 - H * 0.24 * (0.6 * Math.sin(u * TAU * 1.1 - t * 0.05 + 2.4) + 0.4 * Math.sin(u * TAU * 2.7 + t * 0.06 + 0.7)); };
    const draw = (t) => {
      if (frame++ % 30 === 0) readColors();
      ctx.clearRect(0, 0, W, H);
      const s = W < 600 ? 10 : 12;
      const sunX = W * 0.7, sunY = H * 0.4, sunR = Math.min(84, H * 0.3, W * 0.16);
      for (let x = s / 2; x < W; x += s) {
        const fy = front(x, t), by = back(x, t);
        for (let y = s / 2; y < H; y += s) {
          let a = 0, color = col.dot, r = 1;
          const ds = Math.hypot(x - sunX, y - sunY);
          if (y >= fy) { const d = (y - fy) / H; a = Math.max(0.12, 0.75 - d * 1.4); color = col.ink; r = y - fy < s ? 1.5 : 1.1; }
          else if (y >= by) { a = Math.max(0.1, 0.38 - ((y - by) / H) * 0.8); r = 1; }
          else if (ds < sunR) { a = 0.3 + 0.6 * (1 - ds / sunR); color = col.acc; r = 1.4; }
          else continue;
          let dx = x, dy = y;
          const dm = Math.hypot(x - mouse.x, y - mouse.y);
          if (dm < 120) { const k = 1 - dm / 120; dy -= k * k * 14; a = Math.min(1, a + k * 0.6); if (k > 0.35) color = col.acc; r += k * 0.8; }
          ctx.globalAlpha = a; ctx.fillStyle = color;
          ctx.fillRect(dx - r, dy - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 1;
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const rct = c.getBoundingClientRect();
      if (rct.bottom < 0 || rct.top > innerHeight || document.hidden) return;
      draw(now / 1000);
    };
    const move = (e) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; if (reduce) draw(0); };
    const leave = () => { mouse.x = mouse.y = -1e4; if (reduce) draw(0); };
    const ro = new ResizeObserver(() => { resize(); readColors(); draw(reduce ? 0 : performance.now() / 1000); });
    ro.observe(c);
    c.addEventListener('pointermove', move); c.addEventListener('pointerleave', leave);
    const themeObs = new MutationObserver(() => { readColors(); if (reduce) draw(0); });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); themeObs.disconnect(); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave); };
  }, []);
  return (
    <footer aria-hidden="true" className="relative h-[220px] sm:h-[300px] [mask-image:linear-gradient(to_bottom,transparent,#000_18%)]">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
    </footer>
  );
}
