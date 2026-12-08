// ─────────────────────────────────────────────────────────────
//  All site content lives here. Edit this file, not the components.
//  Empty strings / nulls are hidden on the site automatically.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Kacper Orłowski',
  initials: 'KO',
  role: 'Software Developer',
  location: 'Chełm, Poland',
  // Drop your photo into client/public/ and set the file name here, e.g. 'me.jpg'
  photo: 'me.jpg',
  email: 'k.orlowski2002@gmail.com',
  // Drop your CV into client/public/ and set the file name here, e.g. 'Kacper-Orlowski-CV.pdf'. Empty = hidden.
  resume: '',
  github: 'EternuSS02', // username for the GitHub activity section
  githubStats: false, // true = show streak / active days / busiest day / total above the calendar
  status: 'Open to IT support & developer roles',
  socials: {
    linkedin: 'https://www.linkedin.com/in/kacper-or%C5%82owski/',
    github: 'https://github.com/EternuSS02',
    instagram: 'https://www.instagram.com/k.orlos/',
    fiverr: 'https://www.fiverr.com/k_orlowski',
  },
};

export const hero = {
  main: 'Software Developer',
  roles: ['IT Support Specialist', 'Web Developer', 'UI/UX Designer'],
  // Line under it. **double asterisks** = highlighted words.
  line: '**IT support** at a housing cooperative, building web apps with **C#**, **React** and **Node.js** on the side. Previously on **SAP S/4HANA** at Mondi.',
};

// Icon keys refer to src/data/icons.js (brand) or lucide names prefixed with "lu:".
export const skills = [
  { group: 'Core', items: [
    { name: 'IT Support', icon: 'lu:Headset', color: '#34d399' },
    { name: 'Software Development', icon: 'lu:Code2', color: '#a78bfa' },
    { name: 'Business Applications', icon: 'lu:Briefcase', color: '#38bdf8' },
    { name: 'UI/UX Design', icon: 'lu:PenTool', color: '#f472b6' },
  ]},
  { group: 'Languages', items: [
    { name: 'C#', icon: 'csharp' },
    { name: 'JavaScript', icon: 'javascript' },
    { name: 'Python', icon: 'python' },
    { name: 'C++', icon: 'cplusplus' },
    { name: 'Java', icon: 'java' },
  ]},
  { group: 'Web', items: [
    { name: 'React', icon: 'react' },
    { name: 'Node.js', icon: 'nodejs' },
    { name: 'Express', icon: 'express' },
    { name: 'ASP.NET Core', icon: 'lu:Server', color: '#8b5cf6' },
    { name: 'Tailwind CSS', icon: 'tailwind' },
    { name: 'WordPress', icon: 'wordpress' },
  ]},
  { group: 'Databases', items: [
    { name: 'SQL', icon: 'lu:Database', color: '#94a3b8' },
    { name: 'PostgreSQL', icon: 'postgresql' },
    { name: 'MongoDB', icon: 'mongodb' },
  ]},
  { group: 'Tools', items: [
    { name: 'Git & GitHub', icon: 'github' },
    { name: 'Docker', icon: 'lu:Container', color: '#2496ed' },
    { name: 'SAP S/4HANA', icon: 'sap' },
    { name: 'Windows', icon: 'lu:AppWindow', color: '#0ea5e9' },
  ]},
  { group: 'Design', items: [
    { name: 'Figma', icon: 'figma' },
    { name: 'Adobe CC', icon: 'lu:Layers', color: '#ff3d2e' },
    { name: 'Affinity', icon: 'lu:Triangle', color: '#b47cff' },
    { name: 'Canva', icon: 'canva' },
    { name: 'CorelDRAW', icon: 'coreldraw', color: '#4fb04a' },
  ]},
  { group: 'Motion', items: [
    { name: 'DaVinci Resolve', icon: 'davinci', color: '#e8b04b' },
  ]},
];

export const experience = [
  {
    title: 'IT Specialist',
    org: 'Chełmska Spółdzielnia Mieszkaniowa',
    logo: 'ChSM',
    logoImg: 'logos/chsm.svg',
    logoBg: 'linear-gradient(135deg,#2f7d5b,#1b4d38)',
    type: 'Full-time',
    dates: 'Jan 2025 – Present',
    summary: 'IT helpdesk, workstations and printers, the Joomla website and print production for a housing cooperative.',
    points: [
      'First-line **IT helpdesk** for the cooperative’s staff: diagnosing hardware, software and connectivity issues on site and by phone, escalating to vendors when needed.',
      'Set up and maintain **workstations, printers and peripherals**; install and update software and keep devices ready for daily work.',
      'Keep the **IT hardware and software inventory** up to date.',
      'Maintain the cooperative’s **Joomla website**: publishing notices, documents and announcements so residents always see current information.',
      'Run in-house **print production**, from print-ready files in Adobe CC to output on the office devices.',
      'Designed a **structured digital document system** for the department, so files are found in seconds instead of minutes.',
    ],
    stack: ['Helpdesk', 'Windows', 'Printers & MFPs', 'Joomla', 'Adobe CC', 'IT inventory'],
  },
  {
    title: 'Logistics Specialist',
    org: 'Mondi Dorohusk',
    logo: 'M',
    logoImg: 'logos/mondi.svg',
    logoBg: 'linear-gradient(135deg,#1673d1,#0b3f7a)',
    type: 'SAP pilot',
    dates: 'Apr 2024 – Sep 2024',
    summary: 'Goods movements in SAP S/4HANA, and the first site to pilot a new outsourcing feature with global IT.',
    points: [
      'Worked on the **first rollout of a local outsourcing feature in SAP S/4HANA**, piloted at Dorohusk, Mondi’s smallest site in Poland.',
      'When the feature failed in daily use, **traced the defects and found working paths through SAP without admin rights**, keeping logistics running.',
      'Documented the problems and **escalated them to management**, which brought in global IT; then worked with **IT teams in Poland and Vietnam** to fix and finish the feature.',
      'Processed daily **goods movements** in **SAP S/4HANA** (receipts, issues, stock transfers) and kept stock data in line with the physical warehouse.',
    ],
    stack: ['SAP S/4HANA', 'Feature pilot', 'Global IT (PL / VN)', 'MM / Inventory'],
  },
];

export const projects = [
  {
    key: 'eol',
    name: 'Ex Oriente Lux House Gigs',
    tagline: 'Website for a home-concert foundation I co-host with my dad.',
    status: 'Live',
    points: [
      '**Tailored admin layer** with custom settings for a **restricted editor role**, so a non-technical editor runs the site without a developer.',
      'Took it from a local build to **production**: migrated with Duplicator, set up hosting, DNS, SSL and a domain mailbox routed to the foundation’s inbox.',
      'Made Google Maps and YouTube embeds **load only on click**, cutting third-party tracking and page weight on first load.',
      'Designed the front end from an HTML mockup: hero slider with **collage slides**, flip cards, animated FAQ and a blog fed from Posts, responsive on every screen.',
      'Wrote custom **PHP/JS snippets**, including a one-click RSVP that only counts heads and a spinning vinyl that opens the Spotify playlist. SEO with Rank Math.',
    ],
    stack: ['WordPress', 'Kadence', 'PHP', 'JavaScript', 'CSS', 'Rank Math', 'DirectAdmin'],
    links: [{ label: 'Live', href: 'https://zkulturanawschod.org.pl', primary: true }],
  },
  {
    key: 'helpdesk',
    name: 'Helpdesk tracker',
    tagline: 'A ticket system for IT requests: log them, prioritise them, close them.',
    status: 'In progress',
    points: [
      '**ASP.NET Core Web API** (.NET 10) with **EF Core** and **PostgreSQL**: tickets with category, priority and status, comments, and a full **status history** of who changed what and when.',
      'Cut the **stats endpoint** response time from **~47 ms to ~1 ms** (median, 50,000 tickets) by adding an **in-memory cache** that’s cleared whenever a ticket changes.',
      '**React + Tailwind CSS** front end: filterable ticket list, a detail view with an activity timeline, status changes, comments and a stats panel that refreshes after every change.',
      'Seeded **50,000 test tickets** with SQL to measure on realistic volume, and added a **mock API mode** so the front end runs with no backend or database.',
      'Built with **feature branches and pull requests**, with before/after measurements written up in the PR.',
    ],
    stack: ['C#', 'ASP.NET Core', 'EF Core', 'PostgreSQL', 'React', 'Tailwind CSS', 'Docker'],
    links: [{ label: 'Code', href: 'https://github.com/EternuSS02/helpdesk-tracker', primary: true }],
  },
  {
    key: 'lupa',
    name: 'Lupa',
    tagline: 'A brand and marketing studio for local businesses.',
    status: 'In the making',
    points: [
      'Single-page **React + Vite** site with **Tailwind CSS**: brand colours and fonts set once as design tokens, with the fonts **self-hosted** instead of loaded from Google.',
      '**Next:** services and prices from **one data file**, a detective-themed **magnifier reveal** (pointer tracking + CSS clip-path) and **local SEO** with structured data.',
    ],
    stack: ['React', 'Vite', 'Tailwind CSS', 'JavaScript'],
    links: [],
  },
  {
    key: 'site',
    name: 'This portfolio',
    tagline: 'The site you are on, built from scratch.',
    status: 'Live',
    points: [
      '**React + Vite** front end styled with **Tailwind CSS**: command palette, theme transitions, a canvas animation and scroll-driven motion.',
      '**Node.js + Express API** that runs locally and as **Vercel Functions**, with data in **Upstash Redis**: a validated contact endpoint with rate limiting and a spam honeypot, plus a view counter that never stores IP addresses.',
      'Containerised with **Docker** and checked on every push by a **GitHub Actions** CI pipeline that builds the app and smoke-tests the API.',
      'Fully responsive, keyboard accessible and respectful of reduced-motion settings.',
    ],
    stack: ['JavaScript', 'React', 'Vite', 'Node.js', 'Express', 'Tailwind CSS', 'Docker', 'GitHub Actions', 'Vercel', 'Redis'],
    links: [],
  },
];

export const highlights = [
  { big: 'S/4HANA', sub: 'SAP · Mondi Dorohusk', title: 'Feature pilot site', text: 'First site to run a new local outsourcing feature; worked with global IT in Poland and Vietnam to make it work.', year: '2024' },
  { big: '2', unit: ' sites live', count: 2, sub: 'EOLHG · this portfolio', title: 'Production websites', text: 'The foundation site, built end to end (hosting, domain, SSL, mail, SEO), and this portfolio on Vercel.', year: '2026' },
  { big: '2', unit: ' in the making', count: 2, sub: 'Lupa · helpdesk tracker', title: 'Projects in progress', text: 'A studio landing page and an ASP.NET Core + React ticket system.', year: '2026' },
  { big: '1st line', sub: 'Helpdesk', title: 'Whole cooperative', text: 'The go-to person when hardware, software or printers stop working.', year: '' },
];

export const personal = {
  music: {
    title: 'Music',
    sub: 'Guitar · Piano',
    tag: 'Passion',
    text: 'Playing **guitar** and **piano**, and picking up whatever other instrument is in the room. Music has always been my thing.',
    // "Currently listening to" loops through these. Each song stays on screen for its real length (m:ss).
    // bpm only sets how fast the visualizer pulses (approximate is fine).
    playlist: [
      { title: 'Hi Ren', artist: 'Ren', length: '8:35', bpm: 105 },
      { title: 'Nie zmieniłbym wiele', artist: 'Swiernalis', length: '3:55', bpm: 120 },
      { title: '12 to 12', artist: 'sombr', length: '4:03', bpm: 124 },
      { title: 'Heretic', artist: 'Ren', length: '3:33', bpm: 130 },
      { title: 'Wiosna', artist: 'Organek', length: '3:22', bpm: 171 },
      { title: 'Kate Moss', artist: 'Organek', length: '2:45', bpm: 170 },
      { title: 'Hydropiekłowstąpienie, Pt. 1', artist: 'Lao Che', length: '5:54', bpm: 110 },
    ],
  },
  roles: [
    {
      title: 'Co-host',
      org: 'Fundacja Ex Oriente Lux House Gigs',
      logo: 'EOL',
      logoImg: 'logos/eolhg.png',
      logoBg: 'linear-gradient(135deg,#c9a24a,#7a5a1e)',
      tag: 'Foundation',
      text: 'Co-host **house concerts** with my dad: small, up-close evenings with live music. I built the foundation’s **website** and keep it running.',
    },
  ],
  extras: [
    { icon: 'godot', label: 'Gamedev', title: 'Godot', text: 'Learning game development, one small project at a time.' },
    { icon: 'lu:Mountain', color: '#7dd3fc', label: 'Someday', title: 'Iceland', text: 'The long-term plan: work and live up north.' },
  ],
};
