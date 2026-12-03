import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '../data/profile.js';
import { snapshot } from '../data/github-snapshot.js';
import { Icon, Reveal, Section, Card } from './ui.jsx';

/* ───────────── Data ───────────── */
const DAY = 86400e3;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const utc = (d) => Date.parse(`${d}T00:00:00Z`);
const valid = (list) => Array.isArray(list) && list.length > 0 && list.every((d) => d && typeof d.date === 'string');

function fromSnapshot() {
  const out = [];
  for (let t = utc(snapshot.from); t <= utc(snapshot.asOf); t += DAY) {
    const [count, level] = snapshot.days[iso(t)] || [0, 0];
    out.push({ date: iso(t), count, level });
  }
  return { contributions: out, asOf: snapshot.asOf };
}

/* 1. our Express API (cached on the server)  2. the public APIs directly  3. the saved snapshot */
async function loadGithub(user) {
  try {
    const r = await fetch('/api/github');
    if (r.ok) { const d = await r.json(); if (valid(d.contributions)) return { contributions: d.contributions }; }
  } catch {}
  try {
    const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
    const cal = r.ok ? await r.json() : null;
    if (valid(cal?.contributions)) return { contributions: cal.contributions };
  } catch {}
  return fromSnapshot();
}

/* Online/offline + yesterday's coding time from the server (WakaTime). Hidden until it answers. */
function useCoding() {
  const [c, setC] = useState(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetch('/api/coding')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && typeof d.online === 'boolean' && setC(d))
      .catch(() => {});
    load();
    const id = setInterval(load, 60e3); // keeps Online/Offline current while the page is open
    return () => { alive = false; clearInterval(id); };
  }, []);
  return c;
}

function summarize(days) {
  let total = 0, active = 0, longest = 0, run = 0, busiest = null;
  for (const d of days) {
    total += d.count;
    if (d.count > 0) {
      active++; run++; longest = Math.max(longest, run);
      if (!busiest || d.count > busiest.count) busiest = d;
    } else run = 0;
  }
  return { total, active, longest, busiest };
}

const MONTH = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
const LONG = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const SHORT = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function toWeeks(days) {
  const cells = Array(new Date(utc(days[0].date)).getUTCDay()).fill(null).concat(days);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  // month label goes on the first week whose Saturday is in a new month
  let prev = '';
  const months = weeks.map((w, wi) => {
    if (wi > weeks.length - 3) return null;
    const last = [...w].reverse().find(Boolean);
    const m = MONTH.format(utc(last.date));
    if (m === prev) return null;
    prev = m;
    return m;
  });
  return { weeks, months };
}

const duration = (sec) => {
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
};

/* ───────────── UI ───────────── */
const LEVEL = [
  'bg-[var(--line)]',
  'bg-[#b9d7ff] text-[#1e3a8a]',
  'bg-[#78b1ff] text-[#10265e]',
  'bg-[#3d86f5] text-white',
  'bg-[#1d5bd0] text-white',
];

function Cell({ d }) {
  if (!d) return <span />;
  return (
    <span title={`${d.count || 'No'} contribution${d.count === 1 ? '' : 's'} on ${LONG.format(utc(d.date))}`}
      className={`grid aspect-square place-items-center rounded-full font-semibold leading-none ${LEVEL[Math.min(4, d.level ?? (d.count ? 1 : 0))]}`}>
      {d.count > 0 && d.count}
    </span>
  );
}

function Stat({ label, value, unit, note }) {
  return (
    <div className="px-1 py-4 sm:px-5 sm:first:pl-0">
      <p className="text-[13px] text-faint">{label}</p>
      <p className="mt-1.5 text-[26px] font-semibold leading-none tracking-[-0.01em] sm:text-[28px]">
        {value}{unit && <span className="ml-1.5 text-[13px] font-normal text-faint">{unit}</span>}
      </p>
      {note && <p className="mt-1 text-[12px] text-faint">{note}</p>}
    </div>
  );
}

export function Activity() {
  const user = profile.github;
  const [data, setData] = useState(null);
  const coding = useCoding();
  const scroller = useRef(null);

  useEffect(() => { let alive = true; loadGithub(user).then((d) => alive && setData(d)); return () => { alive = false; }; }, [user]);

  const view = useMemo(() => {
    if (!data) return null;
    return { ...toWeeks(data.contributions), stats: summarize(data.contributions) };
  }, [data]);

  // phones scroll the calendar sideways: start at the most recent weeks
  useEffect(() => { const el = scroller.current; if (el && el.scrollWidth - el.clientWidth > 40) el.scrollLeft = el.scrollWidth; }, [view]);

  const cols = view ? view.weeks.length : 53;
  const s = view?.stats;

  return (
    <Section id="activity" title={<span className="inline-flex items-center gap-3"><Icon name="github" size={30} /> GitHub <i>activity</i></span>}>
      <Reveal>
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <div>
              <p className="text-[15px] text-mute"><b>{user}</b> on GitHub · last 12 months</p>
              {data?.asOf && <p className="mt-1 text-[12px] text-faint">Saved on {SHORT.format(utc(data.asOf))}, live data loads on the site</p>}
            </div>
            <div className="text-right max-sm:text-left">
              <a href={`https://github.com/${user}`} target="_blank" rel="noopener" className="group inline-flex items-center gap-1 text-[15px] font-semibold text-ink">
                View profile <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              {coding && (
                <div className="mt-2 text-[13px] leading-[1.6]">
                  <p className="inline-flex items-center gap-2 font-medium text-ink">
                    <span className="relative flex size-2">
                      {coding.online && <span className="ping absolute inset-0 rounded-full bg-emerald-500 opacity-60" />}
                      <span className={`relative size-2 rounded-full ${coding.online ? 'bg-emerald-500' : 'bg-faint/60'}`} />
                    </span>
                    {coding.online ? 'Online' : 'Offline'}{coding.editor && ` in ${coding.editor}`}
                  </p>
                  <p className="text-faint">
                    {coding.yesterdaySeconds > 0 ? <>Yesterday coded <b>{duration(coding.yesterdaySeconds)}</b></> : 'No coding yesterday'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {profile.githubStats && <div className="mt-5 grid grid-cols-2 border-y border-line sm:grid-cols-4 sm:divide-x sm:divide-line max-sm:[&>*:nth-child(-n+2)]:border-b max-sm:[&>*:nth-child(-n+2)]:border-line">
            <Stat label="Longest streak" value={s ? s.longest : '–'} unit={s && (s.longest === 1 ? 'day' : 'days')} />
            <Stat label="Active days" value={s ? s.active : '–'} />
            <Stat label="Busiest day" value={s?.busiest ? s.busiest.count : '–'} note={s?.busiest && SHORT.format(utc(s.busiest.date))} />
            <Stat label="Total contributions" value={s ? s.total.toLocaleString('en') : '–'} />
          </div>}

          <div ref={scroller} className="no-scrollbar -mx-1 mt-5 overflow-x-auto px-1 pt-1">
            <div className="w-[640px] sm:w-full [container-type:inline-size]">
              <div className="mb-1.5 grid gap-[2px] text-[11px] text-faint" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
                {view?.months.map((m, i) => <span key={i} className="whitespace-nowrap">{m}</span>)}
              </div>
              <div className="grid grid-flow-col grid-rows-7 gap-[2px]"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, fontSize: `max(6px, calc(100cqw / ${cols} * 0.5))` }}>
                {view
                  ? view.weeks.flatMap((w, wi) => Array.from({ length: 7 }, (_, di) => {
                      const d = w[di];
                      return <Cell key={`${wi}-${di}`} d={d} />;
                    }))
                  : Array.from({ length: cols * 7 }, (_, i) => <span key={i} className="aspect-square animate-pulse rounded-full bg-[var(--line)]" />)}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px] text-faint">
            <span className="inline-flex items-center gap-1.5">
              Less {LEVEL.map((c, i) => <span key={i} className={`size-[11px] rounded-full ${c}`} />)} More
            </span>
          </div>
        </Card>
      </Reveal>
    </Section>
  );
}
