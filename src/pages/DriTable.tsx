import { useState } from 'react';
import { Icon } from '../components/Icon';
import { PageHead, Seg, Toggle } from '../components/ui';
import { NUTRIENTS, STAGES, stageFor, type Nutrient } from '../data/nutrients';
import { REFS } from '../data/refs';
import { num } from '../lib/format';
import { useSettings } from '../state/settings';

type Mode = 'female' | 'male' | 'both';

function cell(n: Nutrient, i: number, mode: Mode) {
  const f = n.female[i];
  const m = n.male[i];
  if (mode === 'female') return f;
  if (mode === 'male') return m;
  return f === m ? f : null;
}

function csv(mode: Mode, withUL: boolean) {
  const head = ['Nutrient', 'Unit', 'Basis', ...STAGES.flatMap((s) => (mode === 'both' ? [`F ${s}`, `M ${s}`] : [s])), ...(withUL ? STAGES.map((s) => `UL ${s}`) : [])];
  const rows = NUTRIENTS.map((n) => [
    n.name,
    n.unit,
    n.basis,
    ...STAGES.flatMap((_, i) => (mode === 'both' ? [n.female[i] ?? '', n.male[i] ?? ''] : [(mode === 'male' ? n.male[i] : n.female[i]) ?? ''])),
    ...(withUL ? STAGES.map((_, i) => n.ul?.[i] ?? '') : []),
  ]);
  return [head, ...rows].map((r) => r.map((c) => (String(c).includes(',') ? `"${c}"` : c)).join(',')).join('\n');
}

export default function DriTable() {
  const p = useSettings().profile;
  const [mode, setMode] = useState<Mode>(p.sex);
  const [ul, setUl] = useState(true);
  const [copied, setCopied] = useState(false);
  const cur = STAGES.indexOf(stageFor(p.age));
  const groups: [string, Nutrient[]][] = [
    ['Macronutrients & water', NUTRIENTS.filter((n) => n.kind === 'macro' && n.id !== 'fat')],
    ['Vitamins', NUTRIENTS.filter((n) => n.kind === 'vitamin')],
    ['Minerals', NUTRIENTS.filter((n) => n.kind === 'mineral')],
  ];
  const download = () => {
    const blob = new Blob([csv(mode, ul)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mojo-dri-${mode}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="page wide-page">
      <PageHead
        eyebrow="Dietary Reference Intakes"
        emoji="seedling"
        title={
          <>
            Every nutrient, <em>every age.</em>
          </>
        }
        lede="Daily amounts from the National Academies’ Dietary Reference Intakes (as tabulated by the NIH Office of Dietary Supplements). Bold = Recommended Dietary Allowance; italic* = Adequate Intake. The small line is the Tolerable Upper Intake Level."
      >
        <button
          className="btn"
          onClick={async () => {
            await navigator.clipboard.writeText(csv(mode, ul));
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
        >
          <Icon name={copied ? 'check' : 'copy'} size={16} /> {copied ? 'Copied' : 'Copy CSV'}
        </button>
        <button className="btn" onClick={download}>
          <Icon name="download" size={16} /> Download
        </button>
        <button className="btn ghost" onClick={() => print()}>
          Print
        </button>
      </PageHead>
      <div className="row no-print" style={{ marginBottom: 16 }}>
        <Seg label="Sex" value={mode} onChange={setMode} options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }, { value: 'both', label: 'Both' }]} />
        <div style={{ minWidth: 220 }}>
          <Toggle on={ul} onChange={setUl} label="Show upper limits (UL)" />
        </div>
        <span className="small muted">Your column ({stageFor(p.age)}) is highlighted. Values for pregnancy & lactation are on each nutrient page.</span>
      </div>
      <div className="table-wrap card flat">
        <table className="data dri">
          <thead>
            <tr>
              <th>Nutrient</th>
              <th>Unit</th>
              {STAGES.map((s, i) => (
                <th key={s} className={`n ${i === cur ? 'cur' : ''}`}>
                  {s} y
                </th>
              ))}
            </tr>
          </thead>
          {groups.map(([title, list]) => (
            <tbody key={title}>
              <tr className="group-row">
                <th colSpan={2 + STAGES.length}>{title}</th>
              </tr>
              {list.map((n) => (
                <tr key={n.id}>
                  <td>
                    <a href={`#n-${n.id}`} className="dri-name">
                      <span className="dot" style={{ background: n.color }} />
                      {n.name}
                    </a>
                  </td>
                  <td className="muted">{n.unit}/day</td>
                  {STAGES.map((s, i) => {
                    const v = cell(n, i, mode);
                    const u = n.ul?.[i];
                    return (
                      <td key={s} className={`n ${i === cur ? 'cur' : ''} ${n.basis === 'AI' ? 'ai' : 'rda'}`}>
                        {mode === 'both' && v === null ? (
                          <span className="both">
                            <span title="Female">{num(n.female[i])}</span>
                            <span title="Male">{num(n.male[i])}</span>
                          </span>
                        ) : (
                          <span>
                            {num(v)}
                            {n.basis === 'AI' && '*'}
                          </span>
                        )}
                        {ul && u !== undefined && u !== null && <small className="ul">≤ {num(u)}</small>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <div className="card pad section prose small">
        <h2 className="h3">Reading the table</h2>
        <ul>
          <li>
            <b>RDA</b> — the daily intake that meets the needs of about 97–98% of healthy people in that group. <i>AI*</i> — used where there isn’t enough evidence for an RDA; believed to cover needs.
          </li>
          <li>
            <b>UL</b> — the highest daily intake unlikely to cause harm. For magnesium, folic acid, niacin and vitamin E the UL counts supplements and fortified foods only; for vitamin A it counts preformed retinol only. For sodium the small line is the Chronic Disease Risk Reduction intake (reduce if above).
          </li>
          <li>
            Fat has no RDA: aim for 20–35% of energy as an adult (30–40% ages 1–3, 25–35% ages 4–18), with saturated fat under 10%. Carbohydrate: 45–65% of energy.
          </li>
          <li>Vegetarians: aim for 1.8× the iron RDA (plant iron is absorbed less) and up to 1.5× the zinc RDA on high-phytate diets (IOM).</li>
        </ul>
        <p className="muted">
          Sources: <a href={REFS.driMacro.url} target="_blank" rel="noopener noreferrer">macronutrients (2005)</a>, <a href={REFS.driCaD.url} target="_blank" rel="noopener noreferrer">calcium & vitamin D (2011)</a>, <a href={REFS.dri1997.url} target="_blank" rel="noopener noreferrer">1997</a>, <a href={REFS.dri1998.url} target="_blank" rel="noopener noreferrer">1998</a>, <a href={REFS.dri2000.url} target="_blank" rel="noopener noreferrer">2000</a>, <a href={REFS.dri2001.url} target="_blank" rel="noopener noreferrer">2001</a>, <a href={REFS.driWater.url} target="_blank" rel="noopener noreferrer">water (2005)</a>, <a href={REFS.driNaK.url} target="_blank" rel="noopener noreferrer">sodium & potassium (2019)</a>. Compare with <a href={REFS.icmr.url} target="_blank" rel="noopener noreferrer">ICMR-NIN (India)</a> and <a href={REFS.efsa.url} target="_blank" rel="noopener noreferrer">EFSA (Europe)</a> values.
        </p>
      </div>
    </div>
  );
}
