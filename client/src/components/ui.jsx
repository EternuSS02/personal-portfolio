import { useEffect, useRef, useState, createContext, useContext, useCallback } from 'react';
import { PenTool, Briefcase, Code2, Layers, Triangle, Mountain, Circle, Check, Headset, Server, Database, Container, AppWindow } from 'lucide-react';

// Only the icons listed here can be used as "lu:Name" in profile.js (keeps the bundle small)
const Lucide = { PenTool, Briefcase, Code2, Layers, Triangle, Mountain, Circle, Check, Headset, Server, Database, Container, AppWindow };
import { icons } from '../data/icons.js';

/* Icon: brand key from icons.js, or "lu:Name" for a lucide icon */
export function Icon({ name, size = 18, color, className = '' }) {
  if (!name) return null;
  if (name.startsWith('lu:')) {
    const C = Lucide[name.slice(3)] || Lucide.Circle;
    return <C size={size} color={color} strokeWidth={2} className={className} aria-hidden="true" />;
  }
  const ic = icons[name];
  if (!ic) return null;
  if (ic.svg) {
    return <span className={`inline-grid place-items-center [&>svg]:w-full [&>svg]:h-full ${className}`} style={{ width: size, height: size }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ic.svg }} />;
  }
  const fill = color || (ic.hex && ic.hex !== '000000' ? `#${ic.hex}` : 'currentColor');
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={fill} className={className} aria-hidden="true"><path d={ic.path} /></svg>
  );
}

export function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : <span key={i}>{p}</span>
  );
}

/* In-view detection Geometry-based (not IntersectionObserver) so it behaves the same in iframes, after
   scroll restoration and when the tab was hidden on load. One shared loop for all elements. */
const watched = new Map();
let loop = 0;
function check() {
  const vh = innerHeight || document.documentElement.clientHeight;
  watched.forEach((cb, el) => {
    const r = el.getBoundingClientRect();
    if (r.top < vh - 30 || r.bottom < 0) { watched.delete(el); cb(); }
  });
  if (!watched.size) { clearInterval(loop); loop = 0; removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); }
}
let raf = 0;
const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(check); };
export function whenInView(el, cb) {
  watched.set(el, cb);
  if (!loop) {
    loop = setInterval(check, 350);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
  }
  requestAnimationFrame(check);
  return () => watched.delete(el);
}
export function useInView(ref, cb) {
  useEffect(() => (ref.current ? whenInView(ref.current, cb) : undefined), []);
}

/* Fade the edges of a sideways-scrolling strip, but only on the side that has more to scroll */
export function useEdgeFade(ref) {
  const [edges, setEdges] = useState({ l: false, r: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const l = el.scrollLeft > 4;
      const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setEdges((e) => (e.l === l && e.r === r ? e : { l, r }));
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => { el.removeEventListener('scroll', update); ro.disconnect(); };
  }, [ref]);
  if (!edges.l && !edges.r) return undefined;
  const mask = `linear-gradient(to right, ${edges.l ? 'transparent, #000 32px' : '#000'}, ${edges.r ? '#000 calc(100% - 32px), transparent' : '#000'})`;
  return { maskImage: mask, WebkitMaskImage: mask };
}

/* Reveal on scroll */
export function useReveal() {
  const ref = useRef(null);
  useInView(ref, () => ref.current?.classList.add('in'));
  return ref;
}
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useReveal();
  return <Tag ref={ref} className={`reveal ${className}`} style={{ '--d': `${delay}ms` }} {...rest}>{children}</Tag>;
}


export function Section({ id, title, children, className = '' }) {
  return (
    <section id={id} className={`sec ${className}`}>
      {title && (
        <Reveal as="h2" className="font-serif text-[38px] sm:text-[40px] leading-none tracking-[-0.01em] mb-9">{title}</Reveal>
      )}
      {children}
      <span className="dot l" /><span className="dot r" />
    </section>
  );
}

/* Spotlight card: tracks cursor for the glowing border */
export function Card({ className = '', children, as: Tag = 'div', ...rest }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };
  return <Tag onPointerMove={onMove} className={`spot ${className}`} {...rest}>{children}</Tag>;
}

export function Chip({ children }) {
  return <span className="text-[12px] leading-none text-mute bg-card-2 border border-line rounded-md px-2.5 py-1.5 whitespace-nowrap">{children}</span>;
}

export function Badge({ children, tone = 'default' }) {
  const tones = {
    default: 'text-mute border-line',
    live: 'text-emerald-500 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5',
    wip: 'text-accent border-accent/30 bg-accent-soft',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11.5px] leading-none border rounded-full px-2.5 py-1.5 whitespace-nowrap ${tones[tone]}`}>
      {tone !== 'default' && (
        <span className="relative flex size-1.5">
          <span className="ping absolute inset-0 rounded-full bg-current opacity-60" />
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

export function LogoTile({ text, bg, img, size = 46 }) {
  if (img) return (
    // padding in px from the tile size (a % padding would be measured from the parent's width)
    <div className="shrink-0 rounded-xl bg-white ring-1 ring-black/10" style={{ width: size, height: size, padding: Math.round(size * 0.12) }}>
      <img src={img} alt="" draggable="false" className="size-full object-contain" />
    </div>
  );
  return (
    <div className="grid place-items-center rounded-xl text-white font-semibold shadow-inner shrink-0 ring-1 ring-white/10"
      style={{ width: size, height: size, background: bg, fontSize: text.length > 2 ? 12.5 : 16 }}>
      {text}
    </div>
  );
}


const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null);
  const t = useRef();
  const show = useCallback((m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(null), 2400); }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" className={`fixed left-1/2 bottom-6 z-[60] -translate-x-1/2 transition-all duration-300 ${msg ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'}`}>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-card/95 backdrop-blur px-4 py-2.5 text-sm shadow-2xl shadow-black/30">
          <Lucide.Check size={16} className="text-emerald-500" /> {msg}
        </div>
      </div>
    </ToastCtx.Provider>
  );
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch { return false; }
  }
}
