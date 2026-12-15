import { useMemo } from 'react';
import { NUT_BY_ID, target } from '../../data/nutrients';
import { budgets } from '../../lib/label';
import { num, todayKey } from '../../lib/format';
import { setDrill, useLabels } from '../../state/labels';
import { useSettings } from '../../state/settings';
import { Info } from './Info';

interface Q {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

/** Seeded random numbers, so everyone gets the same three questions all day. */
function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tsp = (n: number) => `${num(n)} teaspoon${n === 1 ? '' : 's'}`;
const r10 = (n: number) => Math.max(1, Math.round(n / 10) * 10);

function bank(p: ReturnType<typeof useSettings>['profile']) {
  const b = budgets(p);
  const t = (id: string, fb: number) => target(NUT_BY_ID[id], p).value ?? fb;
  const ca = t('calcium', 1000);
  const fe = t('iron', 14.4);
  const b12 = t('vitB12', 2.4);
  const grams = [8, 12, 16, 20, 24, 32];
  return [
    (): Q => ({ q: 'How much sodium can you have in a day?', options: ['2,000 mg', '5,000 mg', '800 mg'], answer: 0, why: 'WHO: under 2,000 mg sodium = 5 g salt, about one level teaspoon.' }),
    (): Q => ({ q: 'Your added-sugar limit for a whole day?', options: [`${b.sugarMax} g`, `${b.sugarMax * 2} g`, `${Math.round(b.sugarMax * 0.4)} g`], answer: 0, why: `10% of your ${b.kcal.toLocaleString()} kcal. Under ${b.sugarIdeal} g is even better.` }),
    (): Q => ({ q: 'Your protein target for a day?', options: [`${b.protein} g`, `${r10(b.protein * 1.7)} g`, `${r10(b.protein * 0.5)} g`], answer: 0, why: 'From your weight and activity — spread it over your meals.' }),
    (): Q => ({ q: 'How much fibre should you aim for in a day?', options: [`${b.fiber} g`, '10 g', '70 g'], answer: 0, why: 'Most people eat about half of this. Labels: ≥ 3 g per 100 g is a source.' }),
    (): Q => ({ q: 'Your saturated-fat limit for a day?', options: [`${b.satFat} g`, `${r10(b.satFat * 2.3)} g`, `${Math.round(b.satFat * 0.35)} g`], answer: 0, why: 'Under 10% of your energy. Palm oil and “vegetable fat” are the usual sources in packs.' }),
    (): Q => ({ q: 'Per 100 g of food, sugar is HIGH (red) above…', options: ['22.5 g', '10 g', '40 g'], answer: 0, why: '5 g or less per 100 g is low (green).' }),
    (): Q => ({ q: 'Per 100 g of food, salt is HIGH (red) above…', options: ['1.5 g', '0.5 g', '3 g'], answer: 0, why: '= 600 mg sodium. 0.3 g salt or less is low.' }),
    (): Q => ({ q: 'Per 100 g of food, saturated fat is HIGH (red) above…', options: ['5 g', '2 g', '12 g'], answer: 0, why: '1.5 g or less per 100 g is low.' }),
    (r?: () => number): Q => {
      const g = grams[Math.floor((r?.() ?? 0) * grams.length)];
      return { q: `${g} g of sugar is about…`, options: [tsp(g / 4), tsp(g / 2), tsp(g / 8)], answer: 0, why: 'One level teaspoon of sugar ≈ 4 g.' };
    },
    (): Q => ({ q: '1 g of salt contains how much sodium?', options: ['400 mg', '100 mg', '1,000 mg'], answer: 0, why: 'Salt is 40% sodium. Sodium (mg) × 2.5 ÷ 1,000 = salt (g).' }),
    (): Q => ({ q: 'A snack should use at most about ___ of any daily limit.', options: ['10%', '30%', '50%'], answer: 0, why: 'Over 20% is high for a snack. A meal: about 20%, high over 30%.' }),
    (): Q => ({ q: 'How much calcium do you need a day?', options: [`${ca.toLocaleString()} mg`, `${(ca * 3).toLocaleString()} mg`, `${Math.round(ca * 0.3)} mg`], answer: 0, why: `A glass of milk or fortified soy milk has about 300 mg.` }),
    (): Q => ({ q: 'Your iron target on a vegetarian diet?', options: [`${num(fe)} mg`, `${num(fe / 3)} mg`, `${num(fe * 3)} mg`], answer: 0, why: '1.8 × the usual RDA, because plant iron is absorbed less. Vitamin C with meals helps.' }),
    (): Q => ({ q: 'How much vitamin B12 do you need a day?', options: [`${num(b12)} µg`, `${num(b12 * 10)} µg`, `${num(b12 * 100)} µg`], answer: 0, why: 'Tiny — but on a veg diet it only comes from dairy, fortified foods or supplements.' }),
    (): Q => ({ q: 'A pack says 600 mg sodium per 100 g. How much salt is that?', options: ['1.5 g', '0.6 g', '6 g'], answer: 0, why: 'Sodium × 2.5 = salt. 1.5 g is the red line, so it’s on the edge.' }),
    (): Q => ({ q: 'How much industrial trans fat is OK?', options: ['None — skip “hydrogenated”', 'Up to 5 g a day', 'Any, if the label says 0 g'], answer: 0, why: 'No safe amount — and labels may round small amounts down to 0 g.' }),
    (): Q => ({ q: 'A label says 1,000 kJ. In kcal that’s about…', options: ['240 kcal', '1,000 kcal', '4,200 kcal'], answer: 0, why: 'kJ ÷ 4.184 = kcal.' }),
    (): Q => ({ q: 'About how much energy do you need a day?', options: [`${b.kcal.toLocaleString()} kcal`, `${(b.kcal + 700).toLocaleString()} kcal`, `${(b.kcal - 700).toLocaleString()} kcal`], answer: 0, why: b.personal ? 'From your age, sex, weight, height and activity.' : 'A reference adult — add weight and height in your profile for yours.' }),
  ];
}

function todays(p: ReturnType<typeof useSettings>['profile'], day: string): Q[] {
  const r = rng(day);
  const all = bank(p);
  const idx = all.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, 3).map((i) => {
    const q = all[i](r);
    const order = q.options.map((_, k) => k);
    for (let k = order.length - 1; k > 0; k--) {
      const j = Math.floor(r() * (k + 1));
      [order[k], order[j]] = [order[j], order[k]];
    }
    return { ...q, options: order.map((k) => q.options[k]), answer: order.indexOf(q.answer) };
  });
}

const yesterday = (day: string) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return todayKey(d);
};

/** Three quick questions a day: the fastest way to make the numbers stick. */
export function Drill() {
  const p = useSettings().profile;
  const st = useLabels();
  const day = todayKey();
  const qs = useMemo(() => todays(p, day), [p, day]);
  const d = st.drill.day === day ? st.drill : { ...st.drill, day, answers: [] };
  const answers = d.answers;
  const current = answers.length;
  const finished = current >= qs.length;
  const right = answers.filter((x, i) => x === qs[i]?.answer).length;
  const streak = st.drill.lastDone === day || st.drill.lastDone === yesterday(day) ? st.drill.streak : 0;

  const answer = (i: number) => {
    const next = [...answers, i];
    const patch: Parameters<typeof setDrill>[0] = { day, answers: next };
    if (next.length === qs.length) {
      const ok = next.filter((x, k) => x === qs[k].answer).length;
      const s = st.drill.lastDone === yesterday(day) ? st.drill.streak + 1 : st.drill.lastDone === day ? st.drill.streak : 1;
      Object.assign(patch, { lastDone: day, streak: s, best: Math.max(st.drill.best, s), right: st.drill.right + ok, total: st.drill.total + qs.length });
    }
    setDrill(patch);
  };

  const last = current > 0 ? qs[current - 1] : null;
  const lastPick = current > 0 ? answers[current - 1] : null;
  const showing = finished ? null : qs[current];

  return (
    <section className="dr card" aria-labelledby="dr-h">
      <div className="dr-head">
        <h2 id="dr-h" className="h3">
          Daily 3
        </h2>
        <span className={`dr-streak ${streak > 0 ? 'on' : ''}`} title={`Best: ${st.drill.best} days`}>
          🔥 {streak} day{streak === 1 ? '' : 's'}
        </span>
        <Info title="Daily 3">
          <p>Three quick questions on your own numbers and the label rules — new ones every day. Answer all three to keep your streak.</p>
          {st.drill.total > 0 && (
            <p>
              All time: {st.drill.right}/{st.drill.total} right · best streak {st.drill.best} days.
            </p>
          )}
        </Info>
      </div>
      <div className="dr-dots" aria-label={`${current} of ${qs.length} answered`}>
        {qs.map((q, i) => (
          <i key={i} className={i < current ? (answers[i] === q.answer ? 'ok' : 'no') : i === current ? 'now' : ''} />
        ))}
      </div>

      {last && lastPick !== null && (
        <p className={`dr-fb ${lastPick === last.answer ? 'ok' : 'no'}`} aria-live="polite">
          {lastPick === last.answer ? '✓ Right' : `✗ It’s ${last.options[last.answer]}`} — {last.why}
        </p>
      )}

      {showing ? (
        <div className="dr-q" key={current}>
          <p className="dr-text">{showing.q}</p>
          <div className="dr-opts">
            {showing.options.map((o, i) => (
              <button key={o} type="button" className="dr-opt" onClick={() => answer(i)}>
                {o}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="dr-done">
          <b className="num">
            {right}/{qs.length}
          </b>
          <span>{right === qs.length ? 'Perfect. See you tomorrow.' : 'Done for today — new questions tomorrow.'}</span>
        </div>
      )}
    </section>
  );
}
