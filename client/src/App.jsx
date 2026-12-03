import { useEffect, useState } from 'react';
import { Nav, Backdrop, BackToTop, CommandPalette, useTheme } from './components/Chrome.jsx';
import { Hero, Skills, Experience } from './components/Sections.jsx';
import { Projects } from './components/Projects.jsx';
import { Highlights, Personal, Contact, BasedIn, Footer } from './components/More.jsx';
import { Activity } from './components/Activity.jsx';
import { ToastProvider } from './components/ui.jsx';

/* Counts one view per browser session via the Express API; hidden if the API isn't there. */
function useViews() {
  const [views, setViews] = useState(null);
  useEffect(() => {
    let counted = false;
    try { counted = !!sessionStorage.getItem('ko-viewed'); } catch {}
    fetch('/api/views', { method: counted ? 'GET' : 'POST' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.views === 'number') {
          setViews(d.views);
          try { sessionStorage.setItem('ko-viewed', '1'); } catch {}
        }
      })
      .catch(() => {});
  }, []);
  return views;
}

export default function App() {
  const theme = useTheme();
  const views = useViews();
  const [palette, setPalette] = useState(false);
  return (
    <ToastProvider>
      <a href="#projects" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-card focus:px-4 focus:py-2">Skip to content</a>
      <Backdrop />
      <Nav theme={theme} onSearch={() => setPalette(true)} />
      <main className="frame">
        <Hero views={views} />
        <Projects />
        <Skills />
        <Highlights />
        <Activity />
        <Experience />
        <Personal />
        <Contact />
        <BasedIn />
      </main>
      <Footer />
      <BackToTop />
      <CommandPalette open={palette} setOpen={setPalette} theme={theme} />
    </ToastProvider>
  );
}
