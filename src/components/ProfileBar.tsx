import { ACTIVITY, stageFor, type Profile } from '../data/nutrients';
import { patchProfile, useSettings } from '../state/settings';
import { Seg } from './ui';

/** Age, sex, body and diet — everything the nutrient targets depend on. Stored on this device only. */
export function ProfileBar({ compact = false }: { compact?: boolean }) {
  const p = useSettings().profile;
  const imperial = useSettings().units === 'imperial';
  return (
    <div className={`profile-bar card ${compact ? 'compact' : ''}`}>
      <label className="pb-field">
        <span>Age</span>
        <input className="input num" type="number" min={1} max={110} value={p.age} onChange={(e) => patchProfile({ age: Math.max(1, Math.min(110, Number(e.target.value) || 1)) })} />
      </label>
      <div className="pb-field">
        <span>Sex</span>
        <Seg small label="Sex" value={p.sex} onChange={(v) => patchProfile({ sex: v })} options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }]} />
      </div>
      {!compact && (
        <>
          <label className="pb-field">
            <span>Weight {imperial ? 'lb' : 'kg'}</span>
            <input
              className="input num"
              type="number"
              min={10}
              max={400}
              value={p.weight ? Math.round(imperial ? p.weight * 2.2046 : p.weight) : ''}
              onChange={(e) => patchProfile({ weight: Number(e.target.value) ? (imperial ? Number(e.target.value) / 2.2046 : Number(e.target.value)) : undefined })}
            />
          </label>
          <label className="pb-field">
            <span>Height {imperial ? 'in' : 'cm'}</span>
            <input
              className="input num"
              type="number"
              min={50}
              max={250}
              value={p.height ? Math.round(imperial ? p.height / 2.54 : p.height) : ''}
              onChange={(e) => patchProfile({ height: Number(e.target.value) ? (imperial ? Number(e.target.value) * 2.54 : Number(e.target.value)) : undefined })}
            />
          </label>
          <label className="pb-field">
            <span>Activity</span>
            <select className="input" value={p.activity} onChange={(e) => patchProfile({ activity: e.target.value as Profile['activity'] })}>
              {Object.entries(ACTIVITY).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <div className="pb-field">
        <span>Diet</span>
        <Seg small label="Diet" value={p.diet} onChange={(v) => patchProfile({ diet: v })} options={[{ value: 'lacto', label: 'Vegetarian (dairy, no egg)' }, { value: 'vegan', label: 'Vegan' }]} />
      </div>
      <p className="pb-stage small muted">
        Showing needs for: <b>{p.sex === 'male' ? 'Male' : 'Female'}, {stageFor(p.age)} years</b>
        {p.age < 19 && ' (child/teen values)'} · saved only on this device
      </p>
    </div>
  );
}
