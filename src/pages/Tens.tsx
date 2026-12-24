import { useEffect } from 'react';
import { TenCard, TenDial, useTens } from '../components/Tens';
import { Emoji, PageHead } from '../components/ui';
import { todayKey } from '../lib/format';
import { countDone, keyBefore, TENS, tensOf } from '../lib/tens';
import { journal, tensPrefs } from '../state/data';
import { useSettings } from '../state/settings';

export default function Tens({ focus }: { focus?: string | null }) {
  const state = useTens();
  const j = journal.use();
  const prefs = tensPrefs.use();
  const age = useSettings().profile.age;
  const key = todayKey();
  const week = Array.from({ length: 7 }, (_, i) => keyBefore(key, 6 - i)).map((k) => ({ k, s: tensOf(j, k, prefs, age) }));
  const n = countDone(state);
  const nextUp = TENS.find((t) => state[t.id].value < 1);

  useEffect(() => {
    if (!focus) return;
    // after the router's own scroll-to-top
    const id = setTimeout(() => document.getElementById(`ten-${focus}`)?.scrollIntoView({ block: 'center' }), 60);
    return () => clearTimeout(id);
  }, [focus]);

  return (
    <div className="page">
      <PageHead
        eyebrow="The 10 S’s"
        emoji="sunflower"
        title={
          <>
            Ten small things, <em>most days.</em>
          </>
        }
        lede="Sleep, sunlight, squats, strength, supplements, socialization, skillset, savor, stress control and stillness. Classes, breathing, sits and logged nights tick themselves; the rest take a tap."
      />
      <div className="tens-top">
        <div className="card pad tens-today">
          <TenDial state={state} size={230} />
          <div>
            <p className="eyebrow">Today</p>
            <p className="h2">{n === 10 ? 'All ten. Enjoy it.' : n === 0 ? 'Start anywhere.' : `${n} down.`}</p>
            {nextUp && (
              <p className="muted">
                Next, if you like: <a href={`#tens?s=${nextUp.id}`}>{nextUp.name.toLowerCase()}</a>. You don’t need all ten every day. Pick the one you keep skipping.
              </p>
            )}
          </div>
        </div>
        <div className="card pad">
          <p className="eyebrow">Last seven days</p>
          <table className="tens-week">
            <thead>
              <tr>
                <th>
                  <span className="sr-only">Habit</span>
                </th>
                {week.map(({ k }) => (
                  <th key={k} scope="col" className={k === key ? 'today' : ''}>
                    {new Date(`${k}T12:00:00`).toLocaleDateString([], { weekday: 'narrow' })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TENS.map((t) => (
                <tr key={t.id} style={{ ['--c' as string]: t.color }}>
                  <th scope="row">
                    <Emoji name={t.emoji} size={18} /> {t.name}
                  </th>
                  {week.map(({ k, s }) => (
                    <td key={k} title={`${t.name}, ${k}: ${s[t.id].text}`}>
                      <i className={s[t.id].value >= 1 ? 'full' : ''} style={{ ['--v' as string]: s[t.id].value }} />
                      <span className="sr-only">{s[t.id].value >= 1 ? 'done' : s[t.id].value > 0 ? 'partly' : 'no'}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="tens-grid section">
        {TENS.map((t) => (
          <TenCard key={t.id} id={t.id} />
        ))}
      </div>
    </div>
  );
}
