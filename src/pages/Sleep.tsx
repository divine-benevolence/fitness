import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { TenCard } from '../components/Tens';
import { Emoji, ExtLink, PageHead, Seg } from '../components/ui';
import { REFS } from '../data/refs';
import { hm, num, todayKey } from '../lib/format';
import { journal, logDay } from '../state/data';
import { useSettings } from '../state/settings';

const NEED: { from: number; to: number; label: string; hours: string }[] = [
  { from: 0, to: 0.99, label: 'Infants (4–12 months)', hours: '12–16 h including naps' },
  { from: 1, to: 2.99, label: 'Toddlers (1–2 years)', hours: '11–14 h including naps' },
  { from: 3, to: 5.99, label: 'Pre-school (3–5 years)', hours: '10–13 h including naps' },
  { from: 6, to: 12.99, label: 'Children (6–12 years)', hours: '9–12 h' },
  { from: 13, to: 17.99, label: 'Teenagers (13–18 years)', hours: '8–10 h' },
  { from: 18, to: 200, label: 'Adults', hours: '7 h or more (most do best with 7–9)' },
];

const DRINKS = [
  { id: 'coffee', name: 'Coffee (mug)', mg: 95 },
  { id: 'espresso', name: 'Espresso shot', mg: 63 },
  { id: 'chai', name: 'Chai / black tea', mg: 47 },
  { id: 'green', name: 'Green tea', mg: 28 },
  { id: 'cola', name: 'Cola (can)', mg: 34 },
  { id: 'energy', name: 'Energy drink (250 ml)', mg: 80 },
  { id: 'choc', name: 'Dark chocolate (30 g)', mg: 24 },
];

const WIND = ['Dim the lights an hour before bed', 'Screens away (or night mode) 30–60 min before', 'Cool, dark, quiet room (about 18–20 °C)', 'Same wake-up time every day — even weekends', 'No caffeine after early afternoon', 'A short stretch or 4-7-8 breathing in bed', 'Morning daylight for 10+ minutes'];

const toMin = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};
const fromMin = (m: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setMinutes(((m % 1440) + 1440) % 1440);
  return d;
};

export default function Sleep() {
  const p = useSettings().profile;
  const [mode, setMode] = useState<'wake' | 'now'>('wake');
  const [wake, setWake] = useState('06:30');
  const [cups, setCups] = useState<{ id: string; at: string }[]>([
    { id: 'coffee', at: '08:00' },
    { id: 'chai', at: '16:00' },
  ]);
  const [bed, setBed] = useState('22:30');
  const [half, setHalf] = useState(5);
  const [checks, setChecks] = useState<Set<number>>(new Set());
  const j = journal.use();
  const today = j[todayKey()];
  const [logBed, setLogBed] = useState(today?.sleep?.bed ?? '23:00');
  const [logWake, setLogWake] = useState(today?.sleep?.wake ?? '06:30');
  const [quality, setQuality] = useState(today?.sleep?.quality ?? 3);

  const need = NEED.find((n) => p.age >= n.from && p.age <= n.to) ?? NEED[NEED.length - 1];
  const fallAsleep = 15;
  const options = useMemo(() => {
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    return [6, 5, 4].map((c) => {
      const len = c * 90;
      if (mode === 'wake') return { cycles: c, time: fromMin(toMin(wake) - len - fallAsleep), hours: len / 60 };
      return { cycles: c, time: fromMin(nowMin + fallAsleep + len), hours: len / 60 };
    });
  }, [mode, wake]);

  // caffeine curve (first-order elimination)
  const curve = useMemo(() => {
    const pts: { m: number; mg: number }[] = [];
    for (let m = 6 * 60; m <= 30 * 60; m += 10) {
      let mg = 0;
      for (const c of cups) {
        const d = DRINKS.find((x) => x.id === c.id)!;
        let start = toMin(c.at);
        if (start < 6 * 60) start += 1440;
        if (m >= start) mg += d.mg * Math.pow(0.5, (m - start) / 60 / half);
      }
      pts.push({ m, mg });
    }
    return pts;
  }, [cups, half]);
  const total = cups.reduce((a, c) => a + (DRINKS.find((x) => x.id === c.id)?.mg ?? 0), 0);
  let bedM = toMin(bed);
  if (bedM < 6 * 60) bedM += 1440;
  const atBed = curve.reduce((best, pt) => (Math.abs(pt.m - bedM) < Math.abs(best.m - bedM) ? pt : best), curve[0]).mg;
  const max = Math.max(100, ...curve.map((x) => x.mg));
  const W = 600;
  const H = 180;
  const X = (m: number) => ((m - 360) / 1440) * W;
  const Y = (mg: number) => H - 20 - (mg / max) * (H - 40);

  let logHours = (toMin(logWake) - toMin(logBed) + 1440) % 1440 / 60;
  if (logHours === 0) logHours = 24;

  return (
    <div className="page">
      <PageHead
        eyebrow="Sleep"
        emoji="moon"
        title={
          <>
            Recovery happens <em>at night.</em>
          </>
        }
        lede="Muscles repair, memories settle and hunger hormones reset while you sleep. Time your night in 90-minute cycles, watch your caffeine, and build a wind-down that works."
      />

      <div className="sleep-grid">
        <div className="card pad sleep-calc">
          <p className="eyebrow">Sleep-cycle calculator</p>
          <Seg value={mode} onChange={setMode} options={[{ value: 'wake', label: 'I need to wake at…' }, { value: 'now', label: 'Going to bed now' }]} />
          {mode === 'wake' && <input className="input big-input num" type="time" value={wake} onChange={(e) => setWake(e.target.value)} aria-label="Wake-up time" />}
          <p className="small muted">{mode === 'wake' ? 'Be in bed by one of these times (allowing ~15 min to fall asleep):' : 'Set an alarm for one of these times:'}</p>
          <div className="cycles">
            {options.map((o, i) => (
              <div key={o.cycles} className={`cycle ${i === 1 ? 'best' : ''}`}>
                <span className="num big">{hm(o.time)}</span>
                <small>
                  {o.cycles} cycles · {num(o.hours)} h {i === 0 ? '· long night' : i === 1 ? '· ideal for most adults' : '· short night'}
                </small>
              </div>
            ))}
          </div>
          <p className="small muted">Cycles average ~90 minutes but vary between people and through the night — use these as a guide and adjust to how you wake.</p>
        </div>
        <div className="card pad sleep-need">
          <Emoji name="bed" size={64} />
          <p className="eyebrow">How much you need</p>
          <p className="num big">{need.hours}</p>
          <p className="muted">{need.label} · recommended by the American Academy of Sleep Medicine</p>
          <ul className="need-list small">
            {NEED.map((n) => (
              <li key={n.label} className={n === need ? 'on' : ''}>
                <span>{n.label}</span>
                <b>{n.hours}</b>
              </li>
            ))}
          </ul>
          <p className="small">
            <ExtLink href={REFS.sleepAdult.url}>Adults (Watson 2015)</ExtLink> · <ExtLink href={REFS.sleepKids.url}>Children (Paruthi 2016)</ExtLink>
          </p>
        </div>
      </div>

      <section className="section">
        <div className="card pad caffeine">
          <div className="row between">
            <div>
              <p className="eyebrow">Caffeine curve</p>
              <h2 className="h2">
                What’s still in you <em>at bedtime?</em>
              </h2>
            </div>
            <div className="caff-stat">
              <span className={`num big ${atBed > 50 ? 'bad-text' : atBed > 25 ? 'warn-text' : 'good-text'}`}>{Math.round(atBed)} mg</span>
              <small className="muted">at {hm(fromMin(bedM))} · {total} mg today {total > 400 ? '(over the 400 mg/day EFSA guide)' : ''}</small>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="caff-chart" role="img" aria-label="Caffeine in your body across the day">
            {[6, 9, 12, 15, 18, 21, 24, 27].map((h) => (
              <g key={h}>
                <line x1={X(h * 60)} x2={X(h * 60)} y1={10} y2={H - 20} className="grid" />
                <text x={X(h * 60)} y={H - 4} textAnchor="middle" className="sc-label">
                  {String(h % 24).padStart(2, '0')}:00
                </text>
              </g>
            ))}
            <path className="caff-area" d={`M0 ${Y(0)} ${curve.map((pt) => `L${X(pt.m)} ${Y(pt.mg)}`).join(' ')} L${W} ${Y(0)} Z`} />
            <path className="caff-line" d={curve.map((pt, i) => `${i ? 'L' : 'M'}${X(pt.m)} ${Y(pt.mg)}`).join(' ')} />
            <line x1={X(bedM)} x2={X(bedM)} y1={10} y2={H - 20} className="bed-line" />
            <text x={X(bedM) + 4} y={22} className="sc-val">
              bed
            </text>
          </svg>
          <div className="caff-inputs">
            {cups.map((c, i) => (
              <div key={i} className="caff-cup">
                <select className="input" value={c.id} onChange={(e) => setCups(cups.map((x, j) => (j === i ? { ...x, id: e.target.value } : x)))} aria-label="Drink">
                  {DRINKS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} · {d.mg} mg
                    </option>
                  ))}
                </select>
                <input className="input num" type="time" value={c.at} onChange={(e) => setCups(cups.map((x, j) => (j === i ? { ...x, at: e.target.value } : x)))} aria-label="Time" />
                <button className="icon-btn sm" onClick={() => setCups(cups.filter((_, j) => j !== i))} aria-label="Remove drink">
                  <Icon name="trash" size={14} />
                </button>
              </div>
            ))}
            <div className="row">
              <button className="btn small" onClick={() => setCups([...cups, { id: 'coffee', at: '13:00' }])}>
                <Icon name="plus" size={14} /> Add a drink
              </button>
              <label className="row small">
                Bedtime <input className="input num" style={{ width: 120 }} type="time" value={bed} onChange={(e) => setBed(e.target.value)} />
              </label>
              <label className="row small">
                Half-life
                <Seg small label="Half-life" value={half} onChange={setHalf} options={[{ value: 3, label: 'Fast 3 h' }, { value: 5, label: 'Typical 5 h' }, { value: 7, label: 'Slow 7 h' }]} />
              </label>
            </div>
          </div>
          <p className="small muted">
            Caffeine’s half-life is about 5 hours in most adults (longer in pregnancy and with some medicines). EFSA considers up to 400 mg/day — and single doses up to 200 mg — safe for healthy adults. <ExtLink href={REFS.caffeine.url}>EFSA 2015</ExtLink>
          </p>
        </div>
      </section>

      <div className="sleep-grid section">
        <div className="card pad">
          <p className="eyebrow">Wind-down</p>
          <h2 className="h3">Tonight’s checklist</h2>
          <ul className="checklist">
            {WIND.map((w, i) => (
              <li key={w}>
                <label>
                  <input type="checkbox" checked={checks.has(i)} onChange={() => setChecks((c) => { const n = new Set(c); n.has(i) ? n.delete(i) : n.add(i); return n; })} />
                  <span>{w}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="row">
            <a className="btn" href="#program-bedtime">
              🌙 Bedtime stretch
            </a>
            <a className="btn" href="#breathe">
              4-7-8 breathing
            </a>
          </div>
        </div>
        <div className="card pad">
          <p className="eyebrow">Log last night</p>
          <div className="row">
            <label className="field">
              <span>Went to bed</span>
              <input className="input num" type="time" value={logBed} onChange={(e) => setLogBed(e.target.value)} />
            </label>
            <label className="field">
              <span>Woke up</span>
              <input className="input num" type="time" value={logWake} onChange={(e) => setLogWake(e.target.value)} />
            </label>
          </div>
          <p className="num big">{num(logHours)} h</p>
          <p className="label">Quality</p>
          <div className="row">
            {[1, 2, 3, 4, 5].map((q) => (
              <button key={q} className={`feel ${quality === q ? 'on' : ''}`} onClick={() => setQuality(q)} aria-label={`${q} of 5`}>
                {['😫', '😕', '😐', '🙂', '😴'][q - 1]}
              </button>
            ))}
          </div>
          <button className="btn primary" style={{ marginTop: 14 }} onClick={() => logDay((d) => ({ ...d, sleep: { bed: logBed, wake: logWake, hours: logHours, quality } }))}>
            {today?.sleep ? <><Icon name="check" size={16} /> Saved — update</> : 'Save to Garden'}
          </button>
        </div>
      </div>
      <div className="section">
        <TenCard id="sunlight" linked />
      </div>
    </div>
  );
}
