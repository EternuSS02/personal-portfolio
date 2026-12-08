import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Copy,
  Mail,
  Music,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { profile, highlights, personal } from "../data/profile.js";
import { LAND_HEX } from "../data/land-mask.js";
import {
  Icon,
  Rich,
  Reveal,
  Section,
  Card,
  Badge,
  LogoTile,
  useToast,
  copyText,
  useInView,
} from "./ui.jsx";

/* ───────────── Highlights ───────────── */
function CountUp({ to, run }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(to);
    let raf;
    const t0 = performance.now(),
      dur = 1100;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      setV(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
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
            {h.count != null ? (
              <>
                <CountUp to={h.count} run={seen} />
                {h.big.replace(/^\d+/, "")}
              </>
            ) : (
              h.big
            )}
            {h.unit && (
              <span className="ml-2 text-[0.6em] tracking-normal">
                {h.unit.trim()}
              </span>
            )}
          </div>
          {h.year && (
            <span className="pt-1 text-[12px] text-faint">{h.year}</span>
          )}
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
        {highlights.map((h, i) => (
          <Stat key={h.title} h={h} delay={(i % 2) * 80} />
        ))}
      </div>
    </Section>
  );
}

/* ───────────── Personal ───────────── */
// "Currently listening to": a silent visualizer that loops through personal.music.playlist.
// The position comes from the clock, so every visitor sees the same song and it carries on after a reload.
const toSec = (len) => len.split(":").reduce((a, n) => a * 60 + Number(n), 0);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function nowPlaying(list) {
  const total = list.reduce((a, s) => a + s.sec, 0);
  let t = (Date.now() / 1000) % total;
  for (let i = 0; i < list.length; i++) {
    if (t < list[i].sec) return { i, elapsed: t };
    t -= list[i].sec;
  }
  return { i: 0, elapsed: 0 };
}

function Visualizer({ song, getElapsed }) {
  const canvas = useRef(null);
  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#d9d368";
    const themeObs = new MutationObserver(() => {
      accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || accent;
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // Every song gets its own fixed "character" from its title, so songs look different from each other
    let seed = [...song.title].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const pulse = (song.bpm > 140 ? song.bpm / 2 : song.bpm || 110) / 60; // beats per second
    let w = 0, h = 0, n = 0, bars, peaks, f1, f2, p1, p2;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      n = Math.max(16, Math.floor(w / 9));
      bars = new Float32Array(n); peaks = new Float32Array(n);
      f1 = Float32Array.from({ length: n }, () => 1.5 + rand() * 4);
      f2 = Float32Array.from({ length: n }, () => 3 + rand() * 7);
      p1 = Float32Array.from({ length: n }, () => rand() * 6.28);
      p2 = Float32Array.from({ length: n }, () => rand() * 6.28);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const draw = () => {
      const t = getElapsed();
      const left = song.sec - t;
      // fade in and out at the start and end of each song, and build up over its length
      const fade = Math.min(1, t / 2, left / 2);
      const swell = 0.72 + 0.28 * Math.sin((t / song.sec) * Math.PI * 3 - 1);
      const beat = reduce ? 0.4 : Math.exp(-((t * pulse) % 1) * 5);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = accent;
      const gap = 3, bw = (w - gap * (n - 1)) / n;
      for (let i = 0; i < n; i++) {
        const x = i / (n - 1);
        const low = (1 - x) ** 1.6;
        const wobble = 0.5 + 0.28 * Math.sin(t * f1[i] + p1[i]) + 0.22 * Math.sin(t * f2[i] + p2[i]);
        const target = Math.min(1, (0.16 + 0.55 * low) * (0.55 * wobble + 0.6 * beat * low + 0.25) * swell * 1.8 * fade);
        bars[i] += (target - bars[i]) * (target > bars[i] ? 0.55 : 0.14);
        peaks[i] = Math.max(peaks[i] - 0.006, bars[i]);
        const bh = Math.max(2, bars[i] * (h - 6));
        const bx = i * (bw + gap);
        ctx.globalAlpha = 0.45 + 0.55 * bars[i];
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(bx, h - bh, bw, bh, Math.min(2, bw / 2));
          ctx.fill();
        } else ctx.fillRect(bx, h - bh, bw, bh); // older browsers
        ctx.globalAlpha = 0.8;
        ctx.fillRect(bx, h - 4 - peaks[i] * (h - 6), bw, 2); // falling peak cap
      }
      ctx.globalAlpha = 1;
    };

    // Draw only while the card is on screen; with reduced motion, one calm frame per second
    let raf = 0, timer = 0, visible = false;
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf); clearInterval(timer);
      if (!visible) return;
      if (reduce) { draw(); timer = setInterval(draw, 1000); }
      else raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    return () => { cancelAnimationFrame(raf); clearInterval(timer); io.disconnect(); ro.disconnect(); themeObs.disconnect(); };
  }, [song, getElapsed]);
  return <canvas ref={canvas} aria-hidden="true" className="block h-24 w-full" />;
}

function NowPlaying({ playlist }) {
  const list = useMemo(() => playlist.map((s) => ({ ...s, sec: toSec(s.length) })), [playlist]);
  const [np, setNp] = useState(() => nowPlaying(list));
  useEffect(() => {
    const id = setInterval(() => setNp(nowPlaying(list)), 1000);
    return () => clearInterval(id);
  }, [list]);
  const song = list[np.i];
  const getElapsed = useCallback(() => nowPlaying(list).elapsed, [list]);
  const hue = [...song.title].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;

  return (
    <div className="mt-6 rounded-2xl border border-line bg-card-2 p-4 sm:p-5">
      <Visualizer song={song} getElapsed={getElapsed} />
      <div className="mt-4 border-t border-dashed border-dash pt-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-faint">Currently listening to:</p>
        <div className="mt-3 flex items-center gap-3">
          {/* a small spinning record instead of cover art */}
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full ring-1 ring-black/40 [animation:spin_4s_linear_infinite]"
            style={{ background: "repeating-radial-gradient(circle, #141414 0 1px, #222 1.5px 2.5px)" }}>
            <span className="size-4 rounded-full ring-2 ring-black/50" style={{ background: `hsl(${hue} 70% 55%)` }} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-ink">{song.title}</p>
            <p className="truncate text-[13px] text-mute">{song.artist}</p>
          </div>
        </div>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
          {/* key: a new song starts a fresh bar instead of sliding back */}
          <div key={np.i} className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear" style={{ width: `${(np.elapsed / song.sec) * 100}%` }} />
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[11px] text-faint">
          <span>{mmss(np.elapsed)}</span>
          <span>{song.length}</span>
        </div>
      </div>
    </div>
  );
}

function MusicCard() {
  const m = personal.music;
  return (
    <Card className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-accent-soft ring-1 ring-accent/30">
            <Music size={21} className="text-accent" />
          </span>
          <div>
            <h3 className="font-serif text-[30px] leading-none">{m.title}</h3>
            <p className="mt-1 text-[14px] text-faint">{m.sub}</p>
          </div>
        </div>
        <Badge>{m.tag}</Badge>
      </div>
      <p className="mt-5 text-[15px] leading-[1.65] text-mute">
        <Rich text={m.text} />
      </p>
      {m.playlist?.length > 0 && <NowPlaying playlist={m.playlist} />}
    </Card>
  );
}

export function Personal() {
  return (
    <Section id="personal" title="Personal">
      <div className="space-y-4">
        <Reveal>
          <MusicCard />
        </Reveal>
        {personal.roles.map((r) => (
          <Reveal key={r.org}>
            <Card className="p-5 sm:p-7">
              {/* title and badge share one line and wrap inside the text column, so a narrow phone never squeezes the org name */}
              <div className="flex items-start gap-4">
                <LogoTile text={r.logo} bg={r.logoBg} img={r.logoImg} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                    <h3 className="font-serif text-[27px] leading-[1.1]">
                      {r.title}
                    </h3>
                    <Badge>{r.tag}</Badge>
                  </div>
                  <p className="mt-1 text-[14px] text-faint">{r.org}</p>
                </div>
              </div>
              <p className="mt-5 text-[15px] leading-[1.65] text-mute">
                <Rich text={r.text} />
              </p>
            </Card>
          </Reveal>
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          {personal.extras.map((x, i) => (
            <Reveal key={x.title} delay={i * 80} className="h-full">
              <Card className="h-full p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-card-2 ring-1 ring-line">
                    <Icon name={x.icon} size={20} color={x.color} />
                  </span>
                  <span className="text-[12px] text-faint">{x.label}</span>
                </div>
                <p className="mt-5 font-serif text-[26px] leading-none">
                  {x.title}
                </p>
                <p className="mt-2 text-[14px] leading-relaxed text-mute">
                  {x.text}
                </p>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ───────────── Contact ───────────── */
const line =
  "w-full border-0 border-b border-line bg-transparent px-0 py-3 text-[16px] text-ink outline-none transition-colors placeholder:text-faint focus:border-accent focus-visible:outline-none";
export function Contact() {
  const toast = useToast();
  const [state, setState] = useState("idle");
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    website: "",
  });
  const [apiUp, setApiUp] = useState(false);
  useEffect(() => {
    fetch("/api/health")
      .then((r) => setApiUp(r.ok))
      .catch(() => setApiUp(false));
  }, []);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const grow = (e) => {
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  };
  const copy = async () =>
    toast((await copyText(profile.email)) ? "Email copied" : profile.email);

  const submit = async (e) => {
    e.preventDefault();
    setState("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) throw new Error();
      setState("sent");
      setForm({ name: "", email: "", message: "", website: "" });
    } catch {
      setState("error");
    }
  };

  return (
    <Section id="contact" className="!py-24">
      <Reveal className="text-center">
        <p className="mb-3 text-[14px] text-faint">Contact</p>
        <h2 className="font-serif text-[clamp(42px,8vw,60px)] leading-[0.98] tracking-[-0.02em] text-balance">
          Let’s work <i>together</i>
        </h2>
        <p className="mx-auto mt-5 max-w-[46ch] text-[16px] text-mute">
          Hiring for IT support or a developer role, or need a website for your
          business? Send me a message.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-ink px-6 text-[15px] font-medium text-bg transition-opacity hover:opacity-90"
          >
            <Mail size={17} /> Email me
          </a>
          <button
            onClick={copy}
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-card px-5 text-[15px] font-medium text-mute transition-colors hover:text-ink"
          >
            <Copy size={16} /> Copy email
          </button>
        </div>
        <p className="mt-4 text-[14px] text-faint select-all">
          {profile.email}
        </p>
      </Reveal>
      {apiUp && (
        <Reveal delay={120}>
          <form onSubmit={submit} className="mx-auto mt-14 max-w-[520px]">
            <p className="mb-2 text-center text-[13px] text-faint">
              or write here
            </p>
            <div className="grid gap-x-8 sm:grid-cols-2">
              <label className="sr-only" htmlFor="c-name">
                Name
              </label>
              <input
                id="c-name"
                required
                maxLength={80}
                value={form.name}
                onChange={set("name")}
                placeholder="Name"
                autoComplete="name"
                className={line}
              />
              <label className="sr-only" htmlFor="c-email">
                Email
              </label>
              <input
                id="c-email"
                required
                type="email"
                maxLength={120}
                value={form.email}
                onChange={set("email")}
                placeholder="Email"
                autoComplete="email"
                className={line}
              />
            </div>
            <label className="sr-only" htmlFor="c-msg">
              Message
            </label>
            <textarea
              id="c-msg"
              required
              minLength={10}
              maxLength={3000}
              rows={1}
              value={form.message}
              onChange={set("message")}
              onInput={grow}
              placeholder="Message"
              className={`${line} max-h-64 resize-none overflow-y-auto`}
            />
            <input
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={set("website")}
              className="hidden"
              aria-hidden="true"
            />
            <div className="mt-5 flex items-center justify-between gap-4">
              <p aria-live="polite" className="min-w-0 text-[13px]">
                {state === "sent" && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={15} /> Sent. Thanks!
                  </span>
                )}
                {state === "error" && (
                  <span className="inline-flex items-center gap-1.5 text-mute">
                    <AlertCircle
                      size={15}
                      className="shrink-0 text-amber-500"
                    />{" "}
                    Couldn’t send from here, use the email above.
                  </span>
                )}
              </p>
              <button
                disabled={state === "sending"}
                className="group inline-flex shrink-0 items-center gap-3 text-[15px] font-medium text-ink disabled:opacity-60"
              >
                {state === "sending" ? "Sending" : "Send"}
                <span className="grid size-10 place-items-center rounded-full bg-accent text-white dark:text-[#0a0a0b] transition-transform duration-300 group-hover:translate-x-1">
                  {state === "sending" ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <ArrowRight size={17} />
                  )}
                </span>
              </button>
            </div>
          </form>
        </Reveal>
      )}
    </Section>
  );
}

/* ───────────── Based in: ASCII hologram globe with Poland marked ─────────────
   Each character cell is projected onto a tilted sphere and looked up in a 3° land mask.
   Land gets a brightness ramp, the ocean a sparse dot grid, a scanline sweeps down. */
const LAND = (() => {
  const bits = new Uint8Array(120 * 60);
  for (let i = 0; i < LAND_HEX.length; i++) {
    const v = parseInt(LAND_HEX[i], 16);
    for (let b = 0; b < 4; b++) bits[i * 4 + b] = (v >> (3 - b)) & 1;
  }
  return bits;
})();
// Land coverage 0..1, blended between the 4 nearest 3° cells, so coastlines fade instead of popping.
function landAt(lat, lon) {
  const fx = (lon + 180) / 3 - 0.5,
    fy = (90 - lat) / 3 - 0.5;
  const x0 = Math.floor(fx),
    y0 = Math.floor(fy),
    tx = fx - x0,
    ty = fy - y0;
  const xa = ((x0 % 120) + 120) % 120,
    xb = (xa + 1) % 120;
  const ra = Math.min(59, Math.max(0, y0)) * 120,
    rb = Math.min(59, Math.max(0, y0 + 1)) * 120;
  return (
    (LAND[ra + xa] * (1 - tx) + LAND[ra + xb] * tx) * (1 - ty) +
    (LAND[rb + xa] * (1 - tx) + LAND[rb + xb] * tx) * ty
  );
}
const PIN = { lat: 51.14, lon: 23.47 }; // Chełm

function GlobeCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current,
      ctx = cv.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const D = 180 / Math.PI,
      TILT = 0.42,
      ct = Math.cos(TILT),
      st = Math.sin(TILT);
    const RAMP = ".:-=+*%#@",
      CW = 6.4,
      CH = 9.5;
    const FONT = '700 10px "JetBrains Mono", ui-monospace, monospace';
    const SPEED = 0.00018; // radians per millisecond: rotation follows the clock, not the frame count
    const FRAME = 1000 / 30; // a steady 30 fps is smoother than an uneven 60
    let rot = -0.9,
      drag = null,
      raf = 0,
      last = 0,
      lastDraw = 0;
    let col = {},
      dpr = 1,
      W = 0,
      H = 0,
      R = 0,
      cx = 0,
      cy = 0,
      n = 0;
    let PX, PY, LAT, LON, LIGHT, FLAG, K; // per character cell, precomputed on resize

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      col = {
        lit: cs.getPropertyValue("--accent").trim() || "#d9d368",
        sea: cs.getPropertyValue("--faint").trim() || "#777",
        pin: cs.getPropertyValue("--ink").trim() || "#fff",
      };
    };
    // The sphere's geometry only changes on resize, so lat/lon/light per cell is worked out once here.
    const layout = () => {
      W = cv.clientWidth;
      H = cv.clientHeight;
      if (!W || !H) return false;
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      R = Math.min(W, H) / 2 - 10;
      cx = W / 2;
      cy = H / 2;
      const tmp = [];
      for (let py = cy - R; py <= cy + R; py += CH) {
        for (let px = cx - R; px <= cx + R; px += CW) {
          const nx = (px - cx) / R,
            ny = (cy - py) / R,
            d2 = nx * nx + ny * ny;
          if (d2 > 1) continue;
          const nz = Math.sqrt(1 - d2),
            y = ny * ct + nz * st,
            z = -ny * st + nz * ct;
          tmp.push([
            px,
            py,
            Math.asin(Math.max(-1, Math.min(1, y))) * D,
            Math.atan2(nx, z) * D,
            Math.max(0, nz * 0.75 + nx * -0.15 + ny * 0.2 + 0.15),
            (d2 > 0.88 ? 1 : 0) |
              (((Math.round(px / CW) + Math.round(py / CH)) & 1) === 0 ? 2 : 0),
          ]);
        }
      }
      n = tmp.length;
      PX = new Float32Array(n);
      PY = new Float32Array(n);
      LAT = new Float32Array(n);
      LON = new Float32Array(n);
      LIGHT = new Float32Array(n);
      FLAG = new Uint8Array(n);
      K = new Float32Array(n);
      tmp.forEach((c, i) => {
        PX[i] = c[0];
        PY[i] = c[1];
        LAT[i] = c[2];
        LON[i] = c[3];
        LIGHT[i] = c[4];
        FLAG[i] = c[5];
      });
      return true;
    };

    const draw = (now) => {
      if (!n && !layout()) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.font = FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const flick = reduce
        ? 1
        : 0.9 + 0.1 * Math.sin(now * 0.013) * Math.sin(now * 0.0071);
      const scan = reduce ? -100 : ((now * 0.06) % (H + 60)) - 30;
      const shift = rot * D;
      // pass 1: land + rim, in the accent colour
      ctx.fillStyle = col.lit;
      for (let i = 0; i < n; i++) {
        const k = Math.min(
          1,
          Math.max(0, (landAt(LAT[i], LON[i] - shift) - 0.3) / 0.4),
        ); // 0 sea … 1 land
        K[i] = k;
        const boost = Math.abs(PY[i] - scan) < 14 ? 0.35 : 0;
        if (k > 0) {
          ctx.globalAlpha =
            Math.min(1, 0.35 + 0.65 * LIGHT[i] + boost) * flick * k;
          ctx.fillText(
            RAMP[Math.min(8, 3 + Math.floor(LIGHT[i] * 6))],
            PX[i],
            PY[i],
          );
        }
        if (k < 1 && FLAG[i] & 1) {
          ctx.globalAlpha = 0.5 * flick * (1 - k);
          ctx.fillText(".", PX[i], PY[i]);
        }
      }
      // pass 2: the sparse ocean grid, in the muted colour
      ctx.fillStyle = col.sea;
      for (let i = 0; i < n; i++) {
        if (K[i] >= 1 || FLAG[i] !== 2) continue;
        const boost = Math.abs(PY[i] - scan) < 14 ? 0.35 : 0;
        ctx.globalAlpha = (0.18 + boost * 0.6) * flick * (1 - K[i]);
        ctx.fillText(".", PX[i], PY[i]);
      }
      // pin, only while it's on the visible side
      const la = PIN.lat / D,
        lo = PIN.lon / D;
      const x = Math.cos(la) * Math.sin(lo + rot),
        yy = Math.sin(la),
        zz = Math.cos(la) * Math.cos(lo + rot);
      if (yy * st + zz * ct > 0.05) {
        const sx = cx + x * R,
          sy = cy - (yy * ct - zz * st) * R,
          pulse = reduce ? 0.4 : (now % 1500) / 1500;
        ctx.globalAlpha = 1 - pulse;
        ctx.strokeStyle = col.pin;
        ctx.lineWidth = 1.5;
        const rr = 6 + pulse * 22;
        ctx.strokeRect(sx - rr / 2, sy - rr / 2, rr, rr);
        ctx.globalAlpha = 1;
        ctx.fillStyle = col.pin;
        ctx.fillRect(sx - 4, sy - 4, 8, 8);
        ctx.textAlign = "left";
        ctx.fillText("PL", sx + 10, sy - 10);
      }
      ctx.globalAlpha = 1;
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? Math.min(now - last, 50) : 16; // capped, so coming back from another tab doesn't jump
      last = now;
      if (!drag) rot += dt * SPEED;
      if (drag || now - lastDraw >= FRAME - 2) { lastDraw = now; draw(now); }
    };
    const start = () => {
      if (!raf && !reduce) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const down = (e) => {
      drag = { x: e.clientX };
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {}
      cv.style.cursor = "grabbing";
    };
    const move = (e) => {
      if (!drag) return;
      rot += (e.clientX - drag.x) * 0.012;
      drag.x = e.clientX;
      if (reduce) draw(0);
    };
    const up = () => {
      drag = null;
      cv.style.cursor = "grab";
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointerleave", up);

    // only animate while on screen (no per-frame position checks)
    const io = new IntersectionObserver(([e]) =>
      e.isIntersecting ? start() : stop(),
    );
    io.observe(cv);
    const ro = new ResizeObserver(() => {
      layout();
      draw(performance.now());
    });
    ro.observe(cv);
    const themeObs = new MutationObserver(() => {
      readColors();
      draw(performance.now());
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    readColors();
    if (reduce) {
      layout();
      draw(0);
    }
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      themeObs.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      cv.removeEventListener("pointerleave", up);
    };
  }, []);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Rotating ASCII hologram of Earth with Chełm, Poland marked"
      className="block h-[300px] w-full cursor-grab touch-pan-y select-none sm:h-[340px]"
    />
  );
}

function LocalTime() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Europe/Warsaw",
    }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="font-mono text-[32px] font-semibold tracking-[0.04em] tabular-nums">
      {t}
    </span>
  );
}

const label = "font-mono text-[11.5px] uppercase tracking-[0.14em] text-faint";
export function BasedIn() {
  return (
    <section
      aria-label="Based in Chełm, Poland"
      className="sec !pb-12 !pt-14 border-t border-dashed border-dash"
    >
      <Reveal className="grid items-center gap-6 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] sm:gap-10">
        <GlobeCanvas />
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <span className={label}>Based in</span>
            <span className={label}>51°N 23°E</span>
          </div>
          <span className="mt-1 font-serif text-[clamp(44px,7vw,56px)] leading-[1.02] tracking-[-0.02em]">
            {profile.location}
          </span>
          <span className="mt-6 text-[13px] text-faint">Local time</span>
          <LocalTime />
        </div>
      </Reveal>
      <p className="mt-12 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[12.5px] text-faint">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Built with React, Express and Tailwind CSS</span>
      </p>
    </section>
  );
}

/* ───────────── Footer: dotted ridge ──────────── */
export function Footer() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current,
      ctx = c.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0,
      H = 0,
      raf = 0,
      col = {};
    // The glow that lifts the dots. `target` is where it wants to be, `glow` follows it smoothly.
    // With no mouse or finger on the footer it drifts along the ridge by itself, so it's alive on phones too.
    const target = { x: 0, y: 0, active: false, until: 0 };
    const glow = { x: -1e4, y: -1e4, k: 0 };
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      col = {
        dot: cs.getPropertyValue("--faint").trim() || "#777",
        ink: cs.getPropertyValue("--ink").trim() || "#eee",
        acc: cs.getPropertyValue("--accent").trim() || "#d9d368",
      };
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = c.clientWidth;
      H = c.clientHeight;
      c.width = W * dpr;
      c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const TAU = Math.PI * 2;
    // Waves are measured against at least 900px, so a phone shows a calm stretch of the
    // same landscape instead of the whole thing squeezed into 390px.
    const span = () => Math.max(W, 900);
    const front = (x, t) => {
      const u = x / span();
      return (
        H * 0.66 -
        H *
          0.24 *
          (0.55 * Math.sin(u * TAU * 1.5 + t * 0.1 + 1) +
            0.3 * Math.sin(u * TAU * 3.6 - t * 0.07) +
            0.15 * Math.sin(u * TAU * 8.5 + t * 0.16))
      );
    };
    const back = (x, t) => {
      const u = x / span();
      return (
        H * 0.5 -
        H *
          0.2 *
          (0.6 * Math.sin(u * TAU * 1.1 - t * 0.05 + 2.4) +
            0.4 * Math.sin(u * TAU * 2.7 + t * 0.06 + 0.7))
      );
    };
    const draw = (t) => {
      // move the glow: follow the pointer, or wander along the front ridge when idle
      const idle = !target.active && (reduce || t > target.until);
      if (idle) {
        target.x = W * (0.5 + 0.42 * Math.sin(t * 0.23));
        target.y = front(target.x, t) - 6;
      }
      const ease = reduce ? 1 : idle ? 0.04 : 0.25;
      glow.x += (target.x - glow.x) * ease;
      glow.y += (target.y - glow.y) * ease;
      glow.k += ((idle ? 0.75 : 1) - glow.k) * 0.08;

      ctx.clearRect(0, 0, W, H);
      const s = W < 600 ? 9 : 12;
      const reach = W < 600 ? 80 : 120;
      const sunX = W * (W < 600 ? 0.74 : 0.7),
        sunY = H * 0.3,
        sunR = Math.min(84, H * 0.24, W * 0.14);
      for (let x = s / 2; x < W; x += s) {
        const fy = front(x, t),
          by = back(x, t);
        for (let y = s / 2; y < H; y += s) {
          let a = 0,
            color = col.dot,
            r = 1;
          const ds = Math.hypot(x - sunX, y - sunY);
          if (y >= fy) {
            const d = (y - fy) / H;
            a = Math.max(0.12, 0.75 - d * 1.4);
            color = col.ink;
            r = y - fy < s ? 1.5 : 1.1;
          } else if (y >= by) {
            a = Math.max(0.1, 0.38 - ((y - by) / H) * 0.8);
            r = 1;
          } else if (ds < sunR) {
            a = 0.3 + 0.6 * (1 - ds / sunR);
            color = col.acc;
            r = 1.4;
          } else continue;
          let dy = y;
          const dm = Math.hypot(x - glow.x, y - glow.y);
          if (dm < reach) {
            const k = (1 - dm / reach) * glow.k;
            dy -= k * k * 14;
            a = Math.min(1, a + k * 0.6);
            if (k > 0.35) color = col.acc;
            r += k * 0.8;
          }
          ctx.globalAlpha = a;
          ctx.fillStyle = color;
          ctx.fillRect(x - r, dy - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 1;
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      draw(now / 1000);
    }; // full 60 fps, under 1 ms per frame
    // animate only while on screen, without measuring the page every frame
    const io = new IntersectionObserver(([e]) => {
      if (reduce) return;
      if (e.isIntersecting && !raf) raf = requestAnimationFrame(loop);
      else if (!e.isIntersecting) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(c);
    // Mouse: follow while over the footer. Touch: follow the finger (sideways drags; scrolling up and
    // down still works), then let the glow wander off again a moment after the finger lifts.
    const point = (e) => {
      const r = c.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      target.active = true;
      if (reduce) draw(0);
    };
    const release = () => {
      target.active = false;
      target.until = performance.now() / 1000 + 1.2;
      if (reduce) draw(0);
    };
    const ro = new ResizeObserver(() => {
      resize();
      readColors();
      draw(reduce ? 0 : performance.now() / 1000);
    });
    ro.observe(c);
    c.addEventListener("pointerdown", point);
    c.addEventListener("pointermove", point);
    c.addEventListener("pointerleave", release);
    c.addEventListener("pointerup", release);
    c.addEventListener("pointercancel", release);
    const themeObs = new MutationObserver(() => {
      readColors();
      if (reduce) draw(0);
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    readColors();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      themeObs.disconnect();
      c.removeEventListener("pointerdown", point);
      c.removeEventListener("pointermove", point);
      c.removeEventListener("pointerleave", release);
      c.removeEventListener("pointerup", release);
      c.removeEventListener("pointercancel", release);
    };
  }, []);
  return (
    <footer
      aria-hidden="true"
      className="relative h-[200px] sm:h-[300px] [mask-image:linear-gradient(to_bottom,transparent,#000_18%)]"
    >
      <canvas ref={ref} className="absolute inset-0 h-full w-full touch-pan-y" />
    </footer>
  );
}
