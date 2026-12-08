import { useEffect, useRef, useState } from 'react';
import { Figure } from '../components/Figure';
import { Icon } from '../components/Icon';
import { Poster } from '../components/Poster';
import { ConfirmButton, PageHead, Ring, Seg, Toggle } from '../components/ui';
import { EX_BY_ID } from '../data/exercises';
import { AVATARS } from '../figure/avatars';
import { cue, speak, voices } from '../lib/audio';
import { ensureFont, FONTS, stackOf, type FontId } from '../lib/fonts';
import { exportAll, importAll } from '../state/store';
import { DEFAULT_SETTINGS, patch, settings, THEMES, useSettings, type FlashStyle } from '../state/settings';

const TONES = ['#f1d3c0', '#e0ac8a', '#c98f73', '#a86d4f', '#7b4a33', '#4f2f22', '#e9edf2', '#9fb6ff', '#ffb199', '#a7c88d'];
const PREVIEW = ['squat', 'jumping-jacks', 'push-up', 'side-lunge', 'cobra'];

export default function Studio() {
  const s = useSettings();
  const [pv, setPv] = useState(0);
  const [importErr, setImportErr] = useState('');
  const [flashDemo, setFlashDemo] = useState(0);
  const [vs, setVs] = useState(voices());
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    FONTS.forEach((f) => ensureFont(f.id));
    const on = () => setVs(voices());
    speechSynthesis?.addEventListener?.('voiceschanged', on);
    return () => speechSynthesis?.removeEventListener?.('voiceschanged', on);
  }, []);
  useEffect(() => {
    const t = setInterval(() => setPv((x) => (x + 1) % PREVIEW.length), 5000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!flashDemo) return;
    const t = setTimeout(() => setFlashDemo((x) => (x > 1 ? x - 1 : 0)), 1000);
    return () => clearTimeout(t);
  }, [flashDemo]);
  const ex = EX_BY_ID[PREVIEW[pv]];
  const font = (role: 'display' | 'body' | 'numerals', id: FontId) => patch({ [role]: id } as Partial<typeof s>);

  return (
    <div className="page">
      <PageHead
        eyebrow="Studio"
        emoji="herb"
        title={
          <>
            Make it <em>yours.</em>
          </>
        }
        lede="Colours, typefaces, your coach’s look, how the timer flashes and how the coach sounds. Everything changes live and is saved on this device."
      >
        <ConfirmButton className="btn ghost" ask="Tap again to reset (profile stays)" onConfirm={() => settings.set({ ...DEFAULT_SETTINGS, profile: s.profile })}>
          Reset to default
        </ConfirmButton>
      </PageHead>

      <div className="studio">
        <div className="studio-preview card sticky">
          <div className="studio-stage">
            <Figure anim={ex.anim} highlight={ex.primary} secondary={ex.secondary} smooth interactive label="Coach preview" />
            {flashDemo > 0 && <div key={flashDemo} className={`flash flash-${s.flash} demo`} aria-hidden="true" />}
          </div>
          <div className="studio-hud">
            <div>
              <p className="eyebrow">Preview · {ex.name}</p>
              <p className="display" style={{ fontSize: '2.2rem' }}>
                Strong <em>today.</em>
              </p>
              <p className="small muted">Body text looks like this — clear and calm.</p>
            </div>
            <Ring value={flashDemo ? flashDemo / 3 : 0.68} size={110} stroke={8} className={flashDemo && s.flash === 'ring' ? 'pulse' : ''}>
              <span className="num" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
                {flashDemo || 42}
              </span>
            </Ring>
          </div>
        </div>

        <div className="studio-controls">
          <section className="card pad">
            <h2 className="h3">Palette</h2>
            <div className="themes">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  className={`theme-sw ${s.theme === t.id ? 'on' : ''}`}
                  onClick={() => patch({ theme: t.id, accent: '', display: t.fonts.display, body: t.fonts.body, numerals: t.fonts.numerals })}
                  style={{ background: `radial-gradient(circle at 30% 20%, ${t.aura[1]}55, transparent 60%), ${t.bg}`, color: t.ink }}
                >
                  <span className="sw-dots">
                    <i style={{ background: t.accent }} />
                    <i style={{ background: t.accent2 }} />
                    <i style={{ background: t.card }} />
                  </span>
                  <b>{t.name}</b>
                  <small style={{ color: t.muted }}>{t.mood}</small>
                </button>
              ))}
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <label className="row small">
                <input type="color" value={s.accent || THEMES.find((t) => t.id === s.theme)!.accent} onChange={(e) => patch({ accent: e.target.value })} aria-label="Custom accent colour" />
                Custom accent
              </label>
              {s.accent && (
                <button className="chip" onClick={() => patch({ accent: '' })}>
                  Use theme accent
                </button>
              )}
            </div>
          </section>

          <section className="card pad">
            <h2 className="h3">Coach avatar</h2>
            <p className="small muted">Not a person — a figure. Pick the material that motivates you.</p>
            <div className="avatars">
              {AVATARS.map((a) => (
                <button key={a.id} className={`avatar-sw ${s.avatar === a.id ? 'on' : ''}`} onClick={() => patch({ avatar: a.id, tone: '' })}>
                  <Poster ex={EX_BY_ID['side-lunge']} avatar={a.id} size={160} motion="hover" />
                  <b>{a.name}</b>
                  <small className="muted">{a.blurb}</small>
                </button>
              ))}
            </div>
            {AVATARS.find((a) => a.id === s.avatar)?.toned && (
              <div className="row" style={{ marginTop: 14 }}>
                <span className="label">Tone</span>
                {TONES.map((c) => (
                  <button key={c} className={`tone-dot ${s.tone === c ? 'on' : ''}`} style={{ background: c }} onClick={() => patch({ tone: c })} aria-label={`Tone ${c}`} />
                ))}
                <input type="color" value={s.tone || AVATARS.find((a) => a.id === s.avatar)!.defaultTone} onChange={(e) => patch({ tone: e.target.value })} aria-label="Custom tone" />
                {s.tone && (
                  <button className="chip" onClick={() => patch({ tone: '' })}>
                    Default
                  </button>
                )}
              </div>
            )}
          </section>

          <section className="card pad">
            <h2 className="h3">Typefaces</h2>
            {(['display', 'body', 'numerals'] as const).map((role) => (
              <div key={role} className="font-row">
                <p className="label">{role === 'display' ? 'Headlines' : role === 'body' ? 'Reading text' : 'Numbers & timers'}</p>
                <div className="fonts">
                  {FONTS.filter((f) => f.roles.includes(role)).map((f) => (
                    <button key={f.id} className={`font-sw ${s[role] === f.id ? 'on' : ''}`} onClick={() => font(role, f.id)} style={{ fontFamily: stackOf(f.id) }} title={f.note}>
                      <span className="font-sample">{role === 'numerals' ? '0:45' : 'Aa'}</span>
                      <small>{f.name}</small>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <label className="field" style={{ marginTop: 10 }}>
              <span>Text size · {Math.round(s.textScale * 100)}%</span>
              <input type="range" min={0.9} max={1.3} step={0.05} value={s.textScale} onChange={(e) => patch({ textScale: Number(e.target.value) })} />
            </label>
            <label className="field">
              <span>Corner roundness</span>
              <input type="range" min={0} max={1.6} step={0.1} value={s.roundness} onChange={(e) => patch({ roundness: Number(e.target.value) })} />
            </label>
          </section>

          <section className="card pad">
            <h2 className="h3">Timer flash</h2>
            <p className="small muted">How the screen warns you in the final seconds of each interval.</p>
            <Seg
              value={s.flash}
              onChange={(v: FlashStyle) => patch({ flash: v })}
              options={[
                { value: 'edge', label: 'Glowing edges' },
                { value: 'full', label: 'Full screen' },
                { value: 'ring', label: 'Pulse the ring' },
                { value: 'off', label: 'Off' },
              ]}
            />
            <div className="row" style={{ marginTop: 12 }}>
              <label className="row small">
                <input type="color" value={s.flashColor || THEMES.find((t) => t.id === s.theme)!.accent} onChange={(e) => patch({ flashColor: e.target.value })} aria-label="Flash colour" />
                Flash colour
              </label>
              {s.flashColor && (
                <button className="chip" onClick={() => patch({ flashColor: '' })}>
                  Match accent
                </button>
              )}
              <span className="label">Start</span>
              <Seg small value={s.flashFrom} onChange={(v) => patch({ flashFrom: v })} options={[3, 5, 10].map((n) => ({ value: n, label: `last ${n} s` }))} />
              <button className="btn small" onClick={() => setFlashDemo(3)}>
                <Icon name="play" size={14} /> Try it
              </button>
            </div>
          </section>

          <section className="card pad">
            <h2 className="h3">Coach sound & feel</h2>
            <Toggle on={s.voice} onChange={(v) => patch({ voice: v })} label="Voice coach" hint="Names each move, counts you in, says ‘halfway’, reads form cues" />
            {s.voice && vs.length > 0 && (
              <div className="row">
                <select className="input" value={s.voiceName} onChange={(e) => patch({ voiceName: e.target.value })} aria-label="Voice">
                  <option value="">System default voice</option>
                  {vs.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <button className="btn small" onClick={() => speak('Squats. Fifteen reps. Chest proud, heels heavy.', true)}>
                  Test
                </button>
              </div>
            )}
            <Toggle on={s.beeps} onChange={(v) => patch({ beeps: v })} label="Beeps" hint="3-2-1 countdown and a ‘go’ tone" />
            <button className="btn small" onClick={() => { cue.tick(); setTimeout(cue.tick, 400); setTimeout(cue.go, 800); }}>
              Hear beeps
            </button>
            <Toggle on={s.haptics} onChange={(v) => patch({ haptics: v })} label="Vibration" hint="On phones that support it" />
            <Toggle on={s.autoAdvance} onChange={(v) => patch({ autoAdvance: v })} label="Auto-advance rep sets" hint="Off: tap ‘Done’ after each rep set" />
            <label className="field">
              <span>Get-ready countdown · {s.countIn} s</span>
              <input type="range" min={3} max={20} step={1} value={s.countIn} onChange={(e) => patch({ countIn: Number(e.target.value) })} />
            </label>
          </section>

          <section className="card pad">
            <h2 className="h3">Atmosphere & comfort</h2>
            <Toggle on={s.aura} onChange={(v) => patch({ aura: v })} label="Living colour aura in the background" />
            <Toggle on={s.grain} onChange={(v) => patch({ grain: v })} label="Film grain texture" />
            <Toggle on={s.reduceMotion} onChange={(v) => patch({ reduceMotion: v })} label="Reduce motion" hint="Fewer animations; exercise cards stay still" />
            <div className="row">
              <span className="label">Units</span>
              <Seg small value={s.units} onChange={(v) => patch({ units: v })} options={[{ value: 'metric', label: 'kg · cm' }, { value: 'imperial', label: 'lb · in' }]} />
            </div>
          </section>

          <section className="card pad">
            <h2 className="h3">Your data</h2>
            <p className="small muted">Everything lives in this browser — no account, no server. Back it up or move it to another device.</p>
            <div className="row">
              <button
                className="btn"
                onClick={() => {
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(new Blob([exportAll()], { type: 'application/json' }));
                  a.download = `ojas-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                }}
              >
                <Icon name="download" size={16} /> Export backup
              </button>
              <button className="btn" onClick={() => file.current?.click()}>
                Import backup
              </button>
              <input
                ref={file}
                type="file"
                accept="application/json"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    setImportErr('');
                    importAll(await f.text());
                  } catch (err) {
                    setImportErr((err as Error).message || 'That file is not an Ojas backup.');
                  }
                }}
              />
            </div>
            {importErr && <p className="small bad-text">{importErr}</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
