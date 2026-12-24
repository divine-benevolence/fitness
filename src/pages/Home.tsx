import { useEffect, useMemo, useState } from 'react';
import { Figure } from '../components/Figure';
import { Flower } from '../components/Flower';
import { FoodPic } from '../components/FoodPic';
import { Icon } from '../components/Icon';
import { Poster } from '../components/Poster';
import { TenStrip } from '../components/Tens';
import { Emoji, Seg, type EMOJI } from '../components/ui';
import { EX_BY_ID } from '../data/exercises';
import { NUTRIENTS, target } from '../data/nutrients';
import { PROGRAMS } from '../data/programs';
import { minutes, num, todayKey } from '../lib/format';
import { topSources } from '../lib/nutrition';
import { FOCUS_BY_ID, summary, timedSession } from '../lib/workout';
import { journal, streak } from '../state/data';
import { useSettings } from '../state/settings';
import { ProgramCard } from './Programs';

const DAY_FOCUS = ['stretch', 'upper', 'lower', 'core', 'full', 'glutes', 'cardio'];

const PORTALS: { href: string; emoji: keyof typeof EMOJI; title: string; text: string; tone: string }[] = [
  { href: '#move', emoji: 'muscle', title: 'Move', text: 'Follow-along classes led by a 3D coach. Tap any muscle to train it.', tone: 'var(--accent)' },
  { href: '#nourish', emoji: 'salad', title: 'Nourish', text: 'Every vitamin and mineral you need at your age — and the vegetarian foods that carry them.', tone: '#6dbb63' },
  { href: '#breathe', emoji: 'lungs', title: 'Breathe', text: 'Box breathing, cyclic sighing, 4-7-8 and a meditation timer with singing bowls.', tone: '#5fb7e8' },
  { href: '#sleep', emoji: 'moon', title: 'Sleep', text: 'Sleep-cycle calculator, caffeine curve and a wind-down that works.', tone: '#9b8bd1' },
];

/** The best things for you cost nothing. */
const FREE: { name: string; emoji: keyof typeof EMOJI; href: string }[] = [
  { name: 'Walking', emoji: 'walker', href: '#tens?s=sunlight' },
  { name: 'Sunlight', emoji: 'sun', href: '#tens?s=sunlight' },
  { name: 'Sleep', emoji: 'moon', href: '#sleep' },
  { name: 'Water', emoji: 'drop', href: '#garden' },
  { name: 'Quiet time', emoji: 'lotus', href: '#breathe?to=meditate' },
  { name: 'A slow breath', emoji: 'lungs', href: '#breathe' },
  { name: 'Gratitude', emoji: 'hands', href: '#tens?s=savor' },
];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Still up?' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Good night';
}

export function Home() {
  const s = useSettings();
  const j = journal.use();
  const [mins, setMins] = useState(10);
  const focus = DAY_FOCUS[new Date().getDay()];
  const w = useMemo(() => timedSession(focus, mins, 2), [focus, mins]);
  const sum = summary(w, s.profile.weight);
  const reel = useMemo(() => w.main.map((i) => EX_BY_ID[i.ex]), [w]);
  const [k, setK] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setK((x) => x + 1), 4000);
    return () => clearInterval(t);
  }, []);
  const ex = reel[k % reel.length];
  const dayIdx = Math.floor(Date.now() / 86400000);
  const featured = NUTRIENTS.filter((n) => n.foodKey && n.kind !== 'macro')[dayIdx % NUTRIENTS.filter((n) => n.foodKey && n.kind !== 'macro').length];
  const foods = topSources(featured, s.profile, 4);
  const st = streak(j);
  const classes = PROGRAMS.filter((p) => p.group === 'Follow-along');

  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-text reveal">
          <p className="eyebrow">
            {greeting()} · {new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="display hero-title">
            Move. Nourish. <em>Breathe.</em> Sleep.
          </h1>
          <p className="lede">A calm, beautiful place to look after your whole self — with a 3D coach who moves with you, a nutrition atlas built for vegetarians, and tools for breath and rest. Free, private, no account.</p>
          <div className="today-card card">
            <div className="today-top">
              <div>
                <p className="label">Today’s follow-along · {FOCUS_BY_ID[focus].emoji} {FOCUS_BY_ID[focus].name}</p>
                <p className="today-name">
                  {w.main.length} moves · {w.rounds} {w.rounds > 1 ? 'rounds' : 'round'} · {minutes(sum.seconds)}
                </p>
              </div>
              <Seg small label="Length" value={mins} onChange={setMins} options={[{ value: 10, label: '10 min' }, { value: 20, label: '20 min' }]} />
            </div>
            <div className="today-strip">
              {reel.slice(0, 6).map((e) => (
                <Poster key={e.id} ex={e} size={120} />
              ))}
            </div>
            <div className="row">
              <a className="btn primary big" href={`#play-${w.id}`}>
                <Icon name="play" /> Start {mins}-minute session
              </a>
              <a className="btn ghost" href="#move">
                Choose another
              </a>
            </div>
          </div>
        </div>
        <div className="hero-stage">
          <div className="hero-halo" aria-hidden="true" />
          <Figure anim={ex.anim} highlight={ex.primary} secondary={ex.secondary} smooth interactive label={`Your coach, demonstrating ${ex.name}`} />
          <div className="maker-now">
            <span className="tag accent">Live coach</span> <b>{ex.name}</b>
          </div>
        </div>
      </section>

      <section className="portals reveal">
        {PORTALS.map((p) => (
          <a key={p.href} className="card portal" href={p.href} style={{ ['--tone' as string]: p.tone }}>
            <Emoji name={p.emoji} size={84} />
            <h2 className="h2">{p.title}</h2>
            <p className="muted small">{p.text}</p>
            <span className="portal-go">
              <Icon name="right" />
            </span>
          </a>
        ))}
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">The 10 S’s</p>
            <h2 className="h2">
              Ten small things, <em>most days.</em>
            </h2>
          </div>
          <a className="btn ghost" href="#tens">
            Open the list <Icon name="right" size={16} />
          </a>
        </div>
        <TenStrip />
      </section>

      <section className="section free" aria-label="A thought">
        <p className="free-lines">
          {FREE.map((f) => (
            <span key={f.name}>
              <a href={f.href}>
                <Emoji name={f.emoji} size={36} />
                {f.name}
              </a>{' '}
              is <em>free.</em>{' '}
            </span>
          ))}
        </p>
        <p className="lede">The best things for you cost nothing but a little time.</p>
      </section>

      <section className="section home-row">
        <a className="card pad home-garden" href="#garden">
          <Flower day={j[todayKey()]} size={150} />
          <div>
            <p className="eyebrow">Your garden</p>
            <p className="h3">{st ? `${st}-day streak` : 'Plant today’s flower'}</p>
            <p className="small muted">Each workout, plate check, breath session and logged night grows a petal.</p>
          </div>
        </a>
        <a className="card pad home-nutrient" href={`#n-${featured.id}`} style={{ ['--c' as string]: featured.color }}>
          <p className="eyebrow">Nutrient of the day</p>
          <p className="h2" style={{ margin: 0 }}>
            {featured.name}
          </p>
          <p className="small muted clamp3">{featured.role}</p>
          <div className="row">
            <span className="num big">
              {num(target(featured, s.profile).value)} {featured.unit}
            </span>
            <span className="small muted">a day for you</span>
          </div>
          <div className="row">
            {foods.map((f) => (
              <FoodPic key={f.food.id} food={f.food} size={48} />
            ))}
          </div>
        </a>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Follow-along classes</p>
            <h2 className="h2">
              Ten minutes. Twenty. <em>Just press play.</em>
            </h2>
          </div>
          <a className="btn ghost" href="#programs">
            All programs <Icon name="right" size={16} />
          </a>
        </div>
        <div className="hscroll">
          {classes.map((p) => (
            <ProgramCard key={p.id} p={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
