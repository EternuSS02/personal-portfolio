import { useRef } from 'react';
import { Mail, MapPin, Eye } from 'lucide-react';
import { profile, lead, skills, experience } from '../data/profile.js';
import { Icon, Rich, Reveal, Section, Card, Chip, Badge, LogoTile } from './ui.jsx';

const GLOW = {
  cplusplus: '#659ad2', csharp: '#9b4f96', python: '#3776ab', java: '#f89820', react: '#61dafb', nodejs: '#83cd29',
  tailwind: '#38bdf8', bootstrap: '#7952b3', postgresql: '#5b8fd1', mongodb: '#4faa41', figma: '#a259ff', canva: '#00c4cc',
};

/* ───────────── Hero ───────────── */
function Photo() {
  const ref = useRef(null);
  const tilt = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
    ref.current.style.setProperty('--sx', `${(x + 0.5) * 100}%`);
    ref.current.style.setProperty('--sy', `${(y + 0.5) * 100}%`);
  };
  const reset = () => { ref.current.style.transform = ''; };
  return (
    <div className="relative mx-auto w-[150px] sm:w-[172px] aspect-square [animation:float_6s_ease-in-out_infinite]">
      <div className="absolute -inset-4 rounded-full bg-accent/25 blur-2xl opacity-60" aria-hidden="true" />
      <div className="absolute -inset-[5px] rounded-full [animation:spin_9s_linear_infinite] [mask:radial-gradient(farthest-side,transparent_calc(100%-1.5px),#000_calc(100%-1px))]"
        style={{ background: 'conic-gradient(from 0deg, var(--accent), transparent 28%, transparent 55%, var(--accent) 75%, transparent 92%)' }} aria-hidden="true" />
      <div ref={ref} onPointerMove={tilt} onPointerLeave={reset}
        className="group relative h-full w-full overflow-hidden rounded-full border border-line bg-card shadow-2xl shadow-black/30 transition-transform duration-300 ease-out will-change-transform">
        {profile.photo ? (
          <img src={profile.photo} alt={profile.name} className="h-full w-full object-cover object-[50%_54%]" />
        ) : (
          <div className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_30%_20%,#2b2b31,#0f0f12_70%)]" role="img" aria-label={`${profile.name} monogram`}>
            <span className="font-serif text-[64px] sm:text-[76px] leading-none text-[#f4f4f5]">K<i className="text-[#d9d368]">O</i></span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: 'radial-gradient(240px circle at var(--sx,50%) var(--sy,50%), rgba(255,255,255,.18), transparent 50%)' }} />
      </div>
    </div>
  );
}

function Social({ href, label, children }) {
  if (!href) return null;
  const ext = href.startsWith('http');
  return (
    <a href={href} aria-label={label} title={label} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}
      className="grid size-11 place-items-center rounded-xl border border-line bg-card text-mute transition-all duration-200 hover:-translate-y-0.5 hover:border-faint/50 hover:text-ink hover:shadow-lg hover:shadow-black/10">
      {children}
    </a>
  );
}

export function Hero({ views }) {
  let i = 0;
  return (
    <Section id="about" className="!pt-20 sm:!pt-28 !pb-16 sm:!pb-20">
      <div className="grid items-center gap-10 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-12">
        <div className="order-2 sm:order-1">
          <Reveal as="p" className="mb-3 text-[14px] text-faint">{profile.role}</Reveal>
          <h1 className="mb-6 font-serif text-[clamp(52px,11vw,74px)] leading-[0.95] tracking-[-0.025em]" aria-label={profile.name}>
            {profile.name.split(' ').map((w, wi) => (
              <span key={wi} className="inline-block whitespace-nowrap" aria-hidden="true">
                {[...w].map((c) => <span key={i} className="ltr" style={{ '--i': i++ }}>{c}</span>)}
                {wi === 0 && <span>&nbsp;</span>}
              </span>
            ))}
          </h1>
          <Reveal as="p" delay={250} className="max-w-[54ch] text-[17px] leading-[1.7] text-mute"><Rich text={lead} /></Reveal>
          <Reveal delay={380} className="mt-7 flex flex-wrap gap-2">
            <Social href={profile.socials.linkedin} label="LinkedIn"><span className="text-[#0a66c2]"><Icon name="linkedin" size={19} /></span></Social>
            <Social href={profile.socials.github} label="GitHub"><Icon name="github" size={19} /></Social>
            <Social href={profile.socials.instagram} label="Instagram"><Icon name="instagram" size={19} /></Social>
            <Social href={profile.socials.fiverr} label="Fiverr"><Icon name="fiverr" size={28} /></Social>
            <Social href={`mailto:${profile.email}`} label={`Email ${profile.email}`}><Mail size={19} className="text-[#ef4444]" /></Social>
          </Reveal>
          <Reveal delay={480} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-faint">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/5 px-3 py-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="relative flex size-2"><span className="ping absolute inset-0 rounded-full bg-current opacity-60" /><span className="relative size-2 rounded-full bg-current" /></span>
              {profile.status}
            </span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {profile.location}</span>
            {typeof views === 'number' && <span className="inline-flex items-center gap-1.5"><Eye size={14} /> <b className="font-semibold">{views.toLocaleString('en')}</b> views</span>}
          </Reveal>
        </div>
        <Reveal delay={150} className="order-1 sm:order-2 sm:w-[200px] sm:self-center"><Photo /></Reveal>
      </div>
    </Section>
  );
}

/* ───────────── Skills ───────────── */
export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <div>
        {skills.map((g, gi) => (
          <Reveal key={g.group} delay={gi * 60} className="grid gap-3 border-b border-dashed border-dash py-5 last:border-0 sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center sm:gap-4">
            <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-faint">{g.group}</span>
            <div className="flex flex-wrap gap-x-5 gap-y-3">
              {g.items.map((s) => {
                const glow = s.color || GLOW[s.icon] || 'var(--accent)';
                return (
                  <span key={s.name} className="group inline-flex items-center gap-2 text-[15px] font-medium whitespace-nowrap cursor-default">
                    <span className="grid size-[22px] place-items-center transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-125"
                      style={{ filter: `drop-shadow(0 0 0 ${glow})` }}
                      onPointerEnter={(e) => (e.currentTarget.style.filter = `drop-shadow(0 0 8px ${glow})`)}
                      onPointerLeave={(e) => (e.currentTarget.style.filter = `drop-shadow(0 0 0 ${glow})`)}>
                      <Icon name={s.icon} size={19} color={s.color} />
                    </span>
                    <span className="transition-colors group-hover:text-ink">{s.name}</span>
                  </span>
                );
              })}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ───────────── Experience ───────────── */
export function Experience() {
  return (
    <Section id="work" title="Experience">
      <div className="space-y-5">
        {experience.map((job, ji) => (
          <Reveal key={job.org} delay={ji * 80}>
            <Card className="p-6 sm:p-7">
              <div className="flex flex-wrap items-start gap-4">
                <LogoTile text={job.logo} bg={job.logoBg} />
                <div className="min-w-[180px] flex-1">
                  <h3 className="font-serif text-[27px] sm:text-[29px] leading-[1.1]">{job.title}</h3>
                  <p className="mt-1 text-[14px] text-faint">{job.org}</p>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2 max-sm:w-full max-sm:pl-[62px]">
                  <Badge>{job.type}</Badge>
                  {job.dates && <span className="text-[12px] text-faint whitespace-nowrap">{job.dates}</span>}
                </div>
              </div>
              <ul className="mt-6 space-y-3 text-[15px] leading-[1.65] text-mute">
                {job.points.map((p, i) => (
                  <li key={i} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:size-1.5 before:rounded-full before:bg-faint/60"><Rich text={p} /></li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">{job.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
