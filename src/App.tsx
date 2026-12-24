import { Fragment, lazy, Suspense, useEffect, type ReactNode } from 'react';
import { useRoute, type Route } from './lib/router';
import { themeOf, useSettings, type Settings } from './state/settings';
import { ensureFont, stackOf } from './lib/fonts';
import { Emoji, type EMOJI } from './components/ui';
import { Home } from './pages/Home';

const Move = lazy(() => import('./pages/Move'));
const Library = lazy(() => import('./pages/Library'));
const ExerciseDetail = lazy(() => import('./pages/ExerciseDetail'));
const Programs = lazy(() => import('./pages/Programs'));
const ProgramDetail = lazy(() => import('./pages/ProgramDetail'));
const Builder = lazy(() => import('./pages/Builder'));
const Player = lazy(() => import('./pages/Player'));
const BodyMap = lazy(() => import('./pages/BodyMap'));
const Nourish = lazy(() => import('./pages/Nourish'));
const NutrientDetail = lazy(() => import('./pages/NutrientDetail'));
const MindMapPage = lazy(() => import('./pages/NutritionMap'));
const DriTable = lazy(() => import('./pages/DriTable'));
const Plate = lazy(() => import('./pages/Plate'));
const Supplements = lazy(() => import('./pages/Supplements'));
const Labels = lazy(() => import('./pages/Labels'));
const Breathe = lazy(() => import('./pages/Breathe'));
const Sleep = lazy(() => import('./pages/Sleep'));
const Studio = lazy(() => import('./pages/Studio'));
const Garden = lazy(() => import('./pages/Garden'));
const Tens = lazy(() => import('./pages/Tens'));
const About = lazy(() => import('./pages/About'));

const NAV: { id: string; label: string; emoji: keyof typeof EMOJI; match: string[] }[] = [
  { id: 'today', label: 'Today', emoji: 'sunflower', match: ['today', 'tens'] },
  { id: 'move', label: 'Move', emoji: 'muscle', match: ['move', 'library', 'ex', 'programs', 'program', 'builder', 'bodymap', 'region'] },
  { id: 'nourish', label: 'Nourish', emoji: 'salad', match: ['nourish', 'n', 'mindmap', 'table', 'plate', 'supplements'] },
  { id: 'labels', label: 'Labels', emoji: 'label', match: ['labels'] },
  { id: 'breathe', label: 'Breathe', emoji: 'lungs', match: ['breathe'] },
  { id: 'sleep', label: 'Sleep', emoji: 'moon', match: ['sleep'] },
  { id: 'garden', label: 'Garden', emoji: 'blossom', match: ['garden'] },
  { id: 'studio', label: 'Studio', emoji: 'herb', match: ['studio'] },
];

function applyTheme(s: Settings) {
  const t = themeOf(s);
  const root = document.documentElement;
  const dark = t.scheme === 'dark';
  const vars: Record<string, string> = {
    '--bg': t.bg,
    '--card': t.card,
    '--ink': t.ink,
    '--muted': t.muted,
    '--accent': t.accent,
    '--accent2': t.accent2,
    '--on-accent': s.accent ? (luma(s.accent) > 0.6 ? '#111111' : '#ffffff') : t.onAccent,
    '--aura1': t.aura[0],
    '--aura2': t.aura[1],
    '--aura3': t.aura[2],
    '--line': dark ? 'rgba(255,255,255,.1)' : 'rgba(20,10,0,.1)',
    '--line2': dark ? 'rgba(255,255,255,.18)' : 'rgba(20,10,0,.18)',
    '--glass': dark ? 'rgba(255,255,255,.045)' : 'rgba(255,255,255,.55)',
    '--good': dark ? '#5be39a' : '#2f9e5b',
    '--warn': dark ? '#ffc857' : '#cc8400',
    '--bad': dark ? '#ff6b6b' : '#d64545',
    '--over': dark ? '#c59bff' : '#8a4fd6',
    '--shadow': dark ? '0 18px 50px -20px rgba(0,0,0,.7)' : '0 18px 40px -22px rgba(60,40,20,.35)',
    '--font-display': stackOf(s.display),
    '--font-body': stackOf(s.body),
    '--font-num': stackOf(s.numerals),
    '--radius': `${Math.round(22 * s.roundness)}px`,
    '--radius-sm': `${Math.round(12 * s.roundness)}px`,
    '--flash': s.flashColor || t.accent,
  };
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.style.fontSize = `${s.textScale * 100}%`;
  root.style.background = t.bg;
  root.dataset.scheme = t.scheme;
  root.dataset.theme = t.id;
  root.dataset.motion = s.reduceMotion ? 'reduced' : 'full';
  root.dataset.aura = s.aura ? 'on' : 'off';
  root.dataset.grain = s.grain ? 'on' : 'off';
  root.dataset.display = s.display;
  root.style.colorScheme = t.scheme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg);
  [s.display, s.body, s.numerals].forEach(ensureFont);
}

function luma(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

function page(r: Route): ReactNode {
  switch (r.name) {
    case 'today': return <Home />;
    case 'move': return <Move />;
    case 'region': return <Move region={r.arg} />;
    case 'bodymap': return <BodyMap />;
    case 'library': return <Library />;
    case 'ex': return <ExerciseDetail id={r.arg} />;
    case 'programs': return <Programs />;
    case 'program': return <ProgramDetail id={r.arg} />;
    case 'builder': return <Builder id={r.arg} />;
    case 'play': return <Player id={r.arg} />;
    case 'nourish': return <Nourish />;
    case 'n': return <NutrientDetail id={r.arg} />;
    case 'mindmap': return <MindMapPage />;
    case 'table': return <DriTable />;
    case 'plate': return <Plate />;
    case 'supplements': return <Supplements />;
    case 'labels': return <Labels />;
    case 'breathe': return <Breathe to={r.query.get('to')} />;
    case 'sleep': return <Sleep />;
    case 'studio': return <Studio />;
    case 'garden': return <Garden />;
    case 'tens': return <Tens focus={r.query.get('s')} />;
    case 'about': return <About />;
    default: return <NotFound />;
  }
}

function NotFound() {
  return (
    <div className="page narrow center-page">
      <Emoji name="seedling" size={96} />
      <h1 className="display">Nothing grows here yet.</h1>
      <p className="lede">That page doesn’t exist. Try one of the paths below.</p>
      <a className="btn primary" href="#today">Back to Today</a>
    </div>
  );
}

/** public/footbar.js adds the rest of the bar beside the feedback link. */
const mountBar = (el: HTMLElement | null) => {
  if (el) (window as unknown as { GuideFoot?: { mount(root: HTMLElement): void } }).GuideFoot?.mount(el);
};

export function App() {
  const s = useSettings();
  const r = useRoute();
  useEffect(() => applyTheme(s), [s]);
  const immersive = r.name === 'play';
  const active = NAV.find((n) => n.match.includes(r.name))?.id;

  return (
    <>
      <div className="aura" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="grain" aria-hidden="true" />
      {!immersive && (
        <header className="topbar">
          <a className="brand" href="#today" aria-label="Mojo — home">
            <Emoji name="muscle" size={30} />
            <span>Mojo</span>
          </a>
          <nav className="toplinks" aria-label="Quick links">
            <a href="#tens">10 S’s</a>
            <a href="#programs">Programs</a>
            <a href="#plate">Plate check</a>
            <a href="#about">About</a>
          </nav>
        </header>
      )}
      <main id="main" className={immersive ? 'immersive' : ''}>
        <Suspense fallback={<div className="page-loading" aria-busy="true"><span /></div>}>
          <Fragment key={`${r.name}-${r.arg}-${r.query}`}>{page(r)}</Fragment>
        </Suspense>
      </main>
      {!immersive && (
        <footer className="sitefoot" ref={mountBar}>
          <a
            className="btn"
            href={`https://github.com/divine-benevolence/fitness/issues/new?title=${encodeURIComponent(`Feedback: ${r.name}`)}&body=${encodeURIComponent(`Page: ${window.location.href}\n\nWhat is wrong, unclear or missing?\n\n`)}`}
            target="_blank"
            rel="noopener"
          >
            Give feedback on this page
          </a>
        </footer>
      )}
      {!immersive && (
        <nav className="dock" aria-label="Main">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'on' : ''} aria-current={active === n.id ? 'page' : undefined}>
              <Emoji name={n.emoji} size={34} />
              <span>{n.label}</span>
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
