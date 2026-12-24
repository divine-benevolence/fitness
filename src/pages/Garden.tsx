import { Flower } from '../components/Flower';
import { TenStrip } from '../components/Tens';
import { PageHead, Stepper } from '../components/ui';
import { minutes, num, todayKey } from '../lib/format';
import { emptyDay, journal, logDay, petals, streak } from '../state/data';

const MOODS = ['😞', '😐', '🙂', '😄', '🤩'];

export default function Garden() {
  const j = journal.use();
  const key = todayKey();
  const today = j[key] ?? emptyDay();
  const st = streak(j);
  const days: string[] = [];
  const d = new Date();
  d.setDate(d.getDate() - 7 * 11 - d.getDay()); // the Sunday eleven weeks before this week's Sunday
  for (let i = 0; i < 7 * 12; i++) {
    days.push(todayKey(d));
    d.setDate(d.getDate() + 1);
  }
  const week = Array.from({ length: 7 }, (_, i) => {
    const x = new Date();
    x.setDate(x.getDate() - i);
    return j[todayKey(x)];
  });
  const moved = week.reduce((a, w) => a + (w?.workouts.reduce((b, x) => b + x.seconds, 0) ?? 0), 0);
  const sessions = week.reduce((a, w) => a + (w?.workouts.length ?? 0), 0);
  const breath = week.reduce((a, w) => a + (w?.breathMin ?? 0), 0);
  const sleeps = week.filter((w) => w?.sleep).map((w) => w!.sleep!.hours);
  const history = Object.entries(j)
    .flatMap(([k, v]) => v.workouts.map((w) => ({ ...w, day: k })))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 12);
  const p = petals(today);

  return (
    <div className="page">
      <PageHead
        eyebrow="Garden"
        emoji="blossom"
        title={
          <>
            Every day, <em>a flower.</em>
          </>
        }
        lede="Each petal is one part of the day: move, nourish, breathe, sleep. Fill them and your garden blooms. Nothing leaves this device."
      />
      <div className="garden-top">
        <div className="card pad today-flower">
          <Flower day={today} size={260} labels />
          <div>
            <p className="eyebrow">Today</p>
            <ul className="petal-list">
              <li>
                <i style={{ background: 'var(--accent)' }} /> Move <b>{Math.round(p.move * 100)}%</b> <a href="#move">20 min goal →</a>
              </li>
              <li>
                <i style={{ background: '#6dbb63' }} /> Nourish <b>{p.nourish ? 'logged' : '—'}</b> <a href="#plate">Check your plate →</a>
              </li>
              <li>
                <i style={{ background: '#5fb7e8' }} /> Breathe <b>{today.breathMin} min</b> <a href="#breathe">5 min goal →</a>
              </li>
              <li>
                <i style={{ background: '#9b8bd1' }} /> Sleep <b>{today.sleep ? `${num(today.sleep.hours)} h` : '—'}</b> <a href="#sleep">Log it →</a>
              </li>
            </ul>
            <div className="row">
              <span className="label">Water</span>
              <Stepper label="glasses of water" value={today.water} min={0} max={20} unit="glasses" onChange={(v) => logDay((x) => ({ ...x, water: v }))} />
            </div>
            <div className="row" style={{ marginTop: 10 }}>
              <span className="label">Mood</span>
              {MOODS.map((m, i) => (
                <button key={m} className={`feel ${today.mood === i ? 'on' : ''}`} onClick={() => logDay((x) => ({ ...x, mood: i }))} aria-label={`Mood ${i + 1} of 5`}>
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="garden-stats">
          <div className="card pad stat">
            <span className="num big">{st}</span>
            <small>day streak 🔥</small>
          </div>
          <div className="card pad stat">
            <span className="num big">{minutes(moved)}</span>
            <small>moved this week · {sessions} sessions</small>
          </div>
          <div className="card pad stat">
            <span className="num big">{breath} min</span>
            <small>breathing this week</small>
          </div>
          <div className="card pad stat">
            <span className="num big">{sleeps.length ? `${num(sleeps.reduce((a, b) => a + b, 0) / sleeps.length)} h` : '—'}</span>
            <small>average sleep (logged nights)</small>
          </div>
        </div>
      </div>

      <section className="section">
        <h2 className="h2">Today’s 10 S’s</h2>
        <TenStrip />
      </section>

      <section className="section">
        <h2 className="h2">Twelve weeks</h2>
        <div className="garden-grid card pad" role="grid" aria-label="Last twelve weeks">
          {days.map((k) => (
            <div key={k} className={`garden-day ${k === key ? 'today' : ''} ${k > key ? 'future' : ''}`} title={k}>
              {k <= key && <Flower day={j[k]} size={44} animate={false} />}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="h2">Recent sessions</h2>
        {!history.length && (
          <p className="muted">
            No sessions yet. <a href="#move">Start a 10-minute follow-along</a> and your first petal will appear.
          </p>
        )}
        <ul className="history">
          {history.map((h, i) => (
            <li key={i} className="card flat">
              <b>{h.name}</b>
              <span className="muted small">{new Date(h.at).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
              <span className="num">{minutes(h.seconds)}</span>
              <span className="num muted">~{h.kcal} kcal</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
