import { RISK_LABEL, target, type Nutrient, type Profile } from '../data/nutrients';
import { num } from '../lib/format';
import { topSources } from '../lib/nutrition';
import { FoodPic } from './FoodPic';

export function NutrientCard({ n, p }: { n: Nutrient; p: Profile }) {
  const t = target(n, p);
  const foods = topSources(n, p, 3);
  return (
    <a className="card nut-card" href={`#n-${n.id}`} style={{ ['--c' as string]: n.color }}>
      <div className="nut-top">
        <span className="nut-badge" aria-hidden="true">
          {n.short.length <= 3 ? n.short : n.short.replace('Vit ', '').slice(0, 3)}
        </span>
        <span className={`tag risk-${n.vegRisk}`}>{RISK_LABEL[n.vegRisk]}</span>
      </div>
      <h3 className="nut-name">{n.name}</h3>
      <p className="nut-amount">
        <span className="num">{t.value !== null ? num(t.value) : n.id === 'fat' ? '20–35%' : '—'}</span> <small>{t.value !== null ? n.unit : 'of energy'}</small>
        <small className="muted"> · {n.basis}</small>
      </p>
      <div className="nut-foods">
        {foods.map((f) => (
          <FoodPic key={f.food.id} food={f.food} size={40} />
        ))}
        {!foods.length && <small className="muted">{n.id === 'vitD' ? 'Sunlight · fortified foods' : 'Not tracked in foods'}</small>}
      </div>
    </a>
  );
}
