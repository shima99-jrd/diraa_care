// /prototype: an interactive Arabic (RTL) prototype of DIRAA CARE for product-ingredient analysis linked to the user's
// health file. Hash routes (#/home...), a nav bar, smooth page transitions. Saved samples plus the real matching engine on
// typed text. No network call, no key; the health file and history stay in localStorage on this device.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Logo } from '../showcase/art';
import { Ctx, type Draft, type ProtoCtx } from './ctx';
import { AboutPage, AnalyzePage, DashboardPage, DemoPage, HistoryPage, HomePage, ProfilePage, ResultPage, ReviewPage } from './pages';
import { loadHistory, loadProfile, type HistoryEntry, type Profile } from './store';
import { pr } from './strings';
import './prototype.css';

const parse = (): string => {
  const h = window.location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h : '/';
};

function useRoute(): [string, (p: string) => void] {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((p: string) => {
    if (parse() === p) return;
    window.location.hash = p;
    setRoute(p);
  }, []);
  return [route, go];
}

const NAV = [
  { id: 'home', label: pr.navHome, to: '/' },
  { id: 'profile', label: pr.navProfile, to: '/profile' },
  { id: 'analyze', label: pr.navAnalyze, to: '/analyze' },
  { id: 'history', label: pr.navHistory, to: '/history' },
  { id: 'about', label: pr.navAbout, to: '/about' },
] as const;

function activeNav(route: string): string {
  if (route === '/') return 'home';
  if (/^\/(profile|register|dashboard)/.test(route)) return 'profile';
  if (/^\/(analyze|review|result|demo)/.test(route)) return 'analyze';
  if (route.startsWith('/history')) return 'history';
  if (route.startsWith('/about')) return 'about';
  return '';
}

export default function Prototype() {
  const [route, go] = useRoute();
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [draft, setDraft] = useState<Draft | null>(null);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const el = document.documentElement;
    const prev = { lang: el.lang, dir: el.dir, title: document.title };
    el.lang = 'ar';
    el.dir = 'rtl';
    document.title = pr.brand;
    return () => {
      el.lang = prev.lang;
      el.dir = prev.dir;
      document.title = prev.title;
    };
  }, []);

  // every page change: close the menu, back to the top
  useEffect(() => {
    setMenu(false);
    window.scrollTo?.({ top: 0 });
  }, [route]);

  const ctx: ProtoCtx = useMemo(() => ({ profile, setProfile, history, setHistory, draft, setDraft, go }), [profile, history, draft, go]);

  const navTo = (id: string, to: string) => (id === 'profile' ? (profile ? '/dashboard' : '/register') : to);
  const active = activeNav(route);

  let page;
  const result = /^\/result\/(.+)$/.exec(route);
  if (route === '/') page = <HomePage />;
  else if (route === '/register') page = <ProfilePage key="register" editing={false} />;
  else if (route === '/profile') page = profile ? <DashboardPage /> : <ProfilePage key="register" editing={false} />;
  else if (route === '/profile/edit') page = profile ? <ProfilePage key="edit" editing /> : <ProfilePage key="register" editing={false} />;
  else if (route === '/dashboard') page = <DashboardPage />;
  else if (route === '/analyze') page = <AnalyzePage />;
  else if (route === '/review') page = <ReviewPage />;
  else if (result) page = <ResultPage id={result[1]} />;
  else if (route === '/demo') page = <DemoPage />;
  else if (route === '/history') page = <HistoryPage />;
  else if (route === '/about') page = <AboutPage />;
  else page = <HomePage />;

  return (
    <Ctx.Provider value={ctx}>
      <div className="dc-root" data-testid="prototype" dir="rtl" lang="ar">
        <a href="#dc-main" className="dc-skip" onClick={(e) => (e.preventDefault(), document.getElementById('dc-main')?.focus())}>
          {pr.skipToContent}
        </a>
        <header className="dc-header">
          <div className="dc-header-in">
            <button type="button" className="dc-brand" onClick={() => go('/')} aria-label={pr.navHome}>
              <Logo size={36} alt="" />
              <span>{pr.brand}</span>
            </button>
            <button type="button" className="dc-menu-btn" aria-expanded={menu} aria-controls="dc-nav" onClick={() => setMenu((m) => !m)}>
              {menu ? pr.menuClose : pr.menuOpen}
            </button>
            <nav id="dc-nav" aria-label={pr.navLabel} className={`dc-nav ${menu ? 'dc-nav-open' : ''}`}>
              {NAV.map((n) => (
                <a
                  key={n.id}
                  href={`#${navTo(n.id, n.to)}`}
                  aria-current={active === n.id ? 'page' : undefined}
                  className={`dc-nav-link ${active === n.id ? 'dc-nav-on' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(navTo(n.id, n.to));
                  }}
                >
                  {n.label}
                </a>
              ))}
            </nav>
          </div>
        </header>
        <main id="dc-main" tabIndex={-1} className="dc-main">
          <p className="dc-proto-badge" data-testid="dc-badge">
            {pr.protoBadge}
          </p>
          <div key={route.startsWith('/result/') ? '/result' : route} className="dc-page" data-testid="dc-page">
            {page}
          </div>
        </main>
        <footer className="dc-footer">
          <p>{pr.footerNote}</p>
        </footer>
      </div>
    </Ctx.Provider>
  );
}
