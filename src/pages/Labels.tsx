import { useEffect, useMemo, useRef } from 'react';
import { DailyBox } from '../components/labels/DailyBox';
import { Drill } from '../components/labels/Drill';
import { Finder } from '../components/labels/Finder';
import { AvoidBoard, CheatSheet, Sources } from '../components/labels/Guide';
import { Info } from '../components/labels/Info';
import { LabelPanel, PortionBar } from '../components/labels/LabelPanel';
import { Shelf } from '../components/labels/Shelf';
import { Emoji } from '../components/ui';
import { analyse, type LabelInput } from '../lib/label';
import { setDraft, syncShelfVerdict, useLabels } from '../state/labels';
import { useSettings } from '../state/settings';
import '../styles/labels.css';

/** Label check: search, scan or type a pack's label — and get it stamped against your own daily numbers. */
export default function Labels() {
  const prof = useSettings().profile;
  const st = useLabels();
  const a = useMemo(() => analyse(st.draft, prof), [st.draft, prof]);
  const stage = useRef<HTMLDivElement>(null);
  const verdict = a.ready ? a.portion.verdict : null;

  useEffect(() => syncShelfVerdict(verdict), [verdict]);

  const toLabel = () => requestAnimationFrame(() => stage.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  const change = (patch: Partial<LabelInput>) => setDraft(patch);

  return (
    <div className="page wide-page labels-page">
      <header className="lc-hero">
        <Emoji name="label" size={52} className="lc-hero-ico" />
        <div>
          <p className="eyebrow">Label check</p>
          <h1 className="display">
            Search it. Scan it. <em>Stamp it.</em>
          </h1>
        </div>
        <Info title="What this tab does" size="md">
          <p>Find any packaged food by name or barcode (or type its label in), and Mojo stamps it against your own daily numbers: approved, go easy, handle with care, or rejected.</p>
          <p>Come back for the Daily 3 — three quick questions a day — and within a few weeks you’ll read a label at a glance.</p>
        </Info>
      </header>

      <Finder onLoaded={toLabel} />

      <div className="lc-stage" ref={stage}>
        <div className="lc-labelcol">
          <PortionBar input={st.draft} a={a} onChange={change} />
          <LabelPanel key={st.seq} input={st.draft} a={a} st={st} onChange={change} />
        </div>
        <DailyBox a={a} input={st.draft} />
      </div>

      <div className="lc-pair">
        <Drill />
        <Shelf onOpen={toLabel} />
      </div>

      <AvoidBoard />
      <CheatSheet />
      <Sources />
    </div>
  );
}
