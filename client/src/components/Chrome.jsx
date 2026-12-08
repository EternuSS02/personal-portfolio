import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Sun, Moon, Search, ArrowUp, CornerDownLeft, Hash, Copy, SunMoon, ExternalLink, Mail } from 'lucide-react';
import { profile } from '../data/profile.js';
import { copyText, useEdgeFade, useToast } from './ui.jsx';

export const SECTIONS = [
  ['about', 'About'], ['projects', 'Projects'], ['skills', 'Skills'], ['highlights', 'Highlights'],
  ['activity', 'Activity'], ['work', 'Experience'], ['personal', 'Personal'], ['contact', 'Contact'],
];

/* ── Theme with circular View Transition ── */
export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = (e) => {
    const next = !dark;
    const apply = () => {
      document.documentElement.classList.toggle('dark', next);
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', next ? '#0a0a0b' : '#f7f7f4');
      setDark(next);
      try { localStorage.setItem('ko-theme', next ? 'dark' : 'light'); } catch {}
    };
    const x = e?.clientX ?? innerWidth - 40, y = e?.clientY ?? 30;
    document.documentElement.style.setProperty('--vx', `${x}px`);
    document.documentElement.style.setProperty('--vy', `${y}px`);
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply);
    else apply();
  };
  return { dark, toggle };
}

/* ── Which section is on screen ── */
export function useActiveSection() {
  const [active, setActive] = useState('about');
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const line = Math.min(innerHeight * 0.35, 260);
        let cur = SECTIONS[0][0];
        for (const [id] of SECTIONS) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) cur = id;
        }
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = SECTIONS[SECTIONS.length - 1][0];
        setActive(cur);
      });
    };
    on();
    const t = setTimeout(on, 600);
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { clearTimeout(t); removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);
  return active;
}

/* ── Background spotlight following the cursor ── */
export function Backdrop() {
  useEffect(() => {
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--my', `${e.clientY}px`);
      });
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
  return <div className="bgfx" aria-hidden="true" />;
}

export function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => { const h = document.documentElement.scrollHeight - innerHeight; setP(h > 0 ? scrollY / h : 0); };
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);
  return p;
}

/* ── Sticky nav with sliding active pill ── */
export function Nav({ theme, onSearch }) {
  const active = useActiveSection();
  const progress = useScrollProgress();
  const wrap = useRef(null);
  const [pill, setPill] = useState({ x: 0, w: 0, show: false });
  const fade = useEdgeFade(wrap);

  useLayoutEffect(() => {
    const el = wrap.current?.querySelector(`[data-id="${active}"]`);
    if (!el) return setPill((p) => ({ ...p, show: false }));
    setPill({ x: el.offsetLeft, w: el.offsetWidth, show: true });
    const sc = wrap.current;
    if (sc.scrollWidth > sc.clientWidth) sc.scrollTo({ left: el.offsetLeft - sc.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-[960px] items-center gap-2 px-3 sm:px-4">
        {/* Logo: the handwritten K + yellow underline from the favicon (no tile, so it follows the theme) */}
        <a href="#about" aria-label="Back to top"
          className="mr-1 flex h-9 items-center border-r border-line pl-0.5 pr-3.5 font-[family-name:var(--font-hand)] text-[30px] font-semibold leading-none transition-colors hover:text-accent">
          <span className="relative -translate-y-[3px]">
            K
            <svg aria-hidden="true" viewBox="0 0 40 6" className="absolute -bottom-[4px] -left-[4px] h-[6px] w-[calc(100%+8px)] overflow-visible">
              <path d="M0 4 C 10 0, 22 0, 30 2.5 S 38 5, 40 1" fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </span>
        </a>
        <nav ref={wrap} className="no-scrollbar relative flex flex-1 items-center gap-0.5 overflow-x-auto" style={fade} aria-label="Sections">
          <span aria-hidden="true" className="absolute top-1/2 h-8 -translate-y-1/2 rounded-lg bg-card-2 ring-1 ring-line transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
            style={{ left: pill.x, width: pill.w, opacity: pill.show ? 1 : 0 }} />
          {SECTIONS.slice(0, 7).map(([id, label]) => (
            <a key={id} data-id={id} href={`#${id}`}
              className={`relative z-10 shrink-0 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] transition-colors ${active === id ? 'text-ink' : 'text-faint hover:text-ink'}`}>
              {label}
            </a>
          ))}
        </nav>
        <button onClick={onSearch} className="hidden sm:flex items-center gap-2 h-9 rounded-lg border border-line bg-card px-2.5 text-[12.5px] text-faint hover:text-ink transition-colors" aria-label="Open command menu">
          <Search size={14} /> <kbd className="font-sans text-[11px]">⌘K</kbd>
        </button>
        <button onClick={onSearch} className="sm:hidden grid size-10 place-items-center rounded-lg text-faint hover:text-ink" aria-label="Open command menu"><Search size={17} /></button>
        <button onClick={theme.toggle} className="grid size-10 shrink-0 place-items-center rounded-lg text-faint hover:text-ink transition-colors" aria-label={theme.dark ? 'Switch to light theme' : 'Switch to dark theme'}>
          {theme.dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
      <div className="absolute inset-x-0 -bottom-px h-px origin-left bg-accent" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </header>
  );
}

/* ── Back to top with progress ring ── */
export function BackToTop() {
  const p = useScrollProgress();
  const C = 2 * Math.PI * 19;
  return (
    <button onClick={() => scrollTo({ top: 0 })} aria-label="Back to top"
      className={`fixed bottom-5 right-5 z-40 grid size-12 place-items-center rounded-2xl border border-line bg-card/90 backdrop-blur text-ink shadow-xl shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 ${p > 0.06 ? 'opacity-100' : 'opacity-0 pointer-events-none translate-y-2'}`}>
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="none" stroke="var(--line)" strokeWidth="2" />
        <circle cx="24" cy="24" r="19" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
      </svg>
      <ArrowUp size={17} />
    </button>
  );
}

/* ── ⌘K command palette ── */
export function CommandPalette({ open, setOpen, theme }) {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const input = useRef(null);

  const actions = useMemo(() => {
    const go = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    const list = [
      ...SECTIONS.map(([id, label]) => ({ group: 'Navigate', label, icon: Hash, run: go(id) })),
      { group: 'Actions', label: 'Copy email address', icon: Copy, run: async () => toast((await copyText(profile.email)) ? 'Email copied' : profile.email) },
      { group: 'Actions', label: 'Send an email', icon: Mail, run: go('contact') },
      { group: 'Actions', label: theme.dark ? 'Switch to light theme' : 'Switch to dark theme', icon: SunMoon, run: () => theme.toggle() },
      { group: 'Links', label: 'Ex Oriente Lux website', icon: ExternalLink, href: 'https://zkulturanawschod.org.pl' },
    ];
    Object.entries(profile.socials).forEach(([k, v]) => v && list.push({ group: 'Links', label: k[0].toUpperCase() + k.slice(1), icon: ExternalLink, href: v }));
    return list;
  }, [theme.dark]);

  const filtered = actions.filter((a) => a.label.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const key = (e) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/input|textarea/i.test(document.activeElement?.tagName))) { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === 'Escape') setOpen(false);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  useEffect(() => setI(0), [q]);

  const run = (a) => {
    setOpen(false);
    if (a.href) { const w = window.open(a.href, '_blank', 'noopener'); if (!w) location.href = a.href; }
    else setTimeout(a.run, 60);
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(x + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(x - 1, 0)); }
    if (e.key === 'Enter' && filtered[i]) run(filtered[i]);
  };

  let lastGroup = '';
  return (
    <div className={`fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh] transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} role="dialog" aria-modal="true" aria-label="Command menu">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className={`relative w-full max-w-[560px] overflow-hidden rounded-2xl border border-line bg-card shadow-2xl shadow-black/50 transition-transform duration-200 ${open ? 'scale-100' : 'scale-95'}`}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={17} className="text-faint" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Search or jump to…"
            className="h-14 flex-1 bg-transparent text-[16px] outline-none focus-visible:outline-none placeholder:text-faint" aria-label="Search commands" />
          {/* "esc" with a keyboard; on touch screens a tappable Close */}
          <button type="button" onClick={() => setOpen(false)} aria-label="Close"
            className="rounded-md border border-line px-1.5 py-0.5 text-[11px] text-faint hover:text-ink [@media(pointer:coarse)]:px-3 [@media(pointer:coarse)]:py-2 [@media(pointer:coarse)]:text-[13px]">
            <span className="[@media(pointer:coarse)]:hidden">esc</span>
            <span className="hidden [@media(pointer:coarse)]:inline">Close</span>
          </button>
        </div>
        <ul className="max-h-[52vh] overflow-y-auto p-2" role="listbox">
          {filtered.length === 0 && <li className="px-3 py-8 text-center text-sm text-faint">No results for “{q}”</li>}
          {filtered.map((a, idx) => {
            const head = a.group !== lastGroup ? (lastGroup = a.group) : null;
            const I = a.icon;
            return (
              <li key={a.label} role="option" aria-selected={idx === i}>
                {head && <div className="px-3 pb-1.5 pt-3 text-[11px] font-medium text-faint">{head}</div>}
                <button onMouseEnter={() => setI(idx)} onClick={() => run(a)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[14px] transition-colors ${idx === i ? 'bg-card-2 text-ink' : 'text-mute'}`}>
                  <I size={16} className="text-faint" /> <span className="flex-1">{a.label}</span>
                  {idx === i && <CornerDownLeft size={14} className="text-faint" />}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[11.5px] text-faint [@media(pointer:coarse)]:hidden">
          <span>↑↓ to move</span><span>↵ to open</span><span className="ml-auto">⌘K or / anywhere</span>
        </div>
      </div>
    </div>
  );
}
