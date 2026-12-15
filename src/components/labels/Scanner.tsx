import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cameraAvailable, detectInFile, getDetector, hasTorch, openCamera, setTorch, stopStream } from '../../lib/scan';
import { Icon } from '../Icon';

type Status = 'starting' | 'live' | 'nocam' | 'denied' | 'error';

/** Full-screen barcode scanner: live camera, a photo fallback, or type the digits. */
export default function Scanner({ onClose, onCode, validate }: { onClose: () => void; onCode: (code: string) => void; validate: (code: string) => boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<Status>('starting');
  const [torchOk, setTorchOk] = useState(false);
  const [torch, setTorchOn] = useState(false);
  const [typed, setTyped] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const done = useRef(false);

  const finish = (code: string) => {
    if (done.current) return;
    done.current = true;
    navigator.vibrate?.(60);
    onCode(code);
  };

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);

    const det = getDetector();
    det.catch(() => alive && setStatus('error'));
    (async () => {
      if (!cameraAvailable()) {
        setStatus('nocam');
        return;
      }
      try {
        const s = await openCamera();
        if (!alive) return stopStream(s);
        stream.current = s;
        const v = video.current!;
        v.srcObject = s;
        await v.play().catch(() => undefined);
        setStatus('live');
        setTorchOk(hasTorch(s));
      } catch (e) {
        setStatus((e as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'nocam');
        return;
      }
      let reader;
      try {
        reader = await det;
      } catch {
        return;
      }
      const seen = new Map<string, number>();
      const tick = async () => {
        if (!alive || done.current) return;
        const v = video.current;
        if (v && v.readyState >= 2 && v.videoWidth > 0) {
          try {
            for (const f of await reader.detect(v)) {
              const code = f.rawValue.replace(/\D/g, '');
              if (!validate(code)) continue;
              const n = (seen.get(code) ?? 0) + 1;
              seen.set(code, n);
              if (n >= 2) return finish(code); // two matching reads: no misreads
            }
          } catch {
            /* a dropped frame — keep going */
          }
        }
        timer = setTimeout(tick, 140);
      };
      tick();
    })();

    return () => {
      alive = false;
      clearTimeout(timer);
      stopStream(stream.current);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', esc);
    };
  }, []);

  const fromPhoto = async (file: File | undefined) => {
    if (!file) return;
    setNote('Reading the photo…');
    try {
      const raw = await detectInFile(file);
      const code = raw?.replace(/\D/g, '') ?? '';
      if (code && validate(code)) finish(code);
      else setNote('No barcode found in that photo. Fill the frame with the bars, in good light, and try again.');
    } catch {
      setNote('Couldn’t read that photo. Try another, or type the number under the bars.');
    }
  };

  const typedOk = validate(typed);

  return createPortal(
    <div className="scan" role="dialog" aria-modal="true" aria-label="Scan a barcode">
      <div className="scan-top">
        <b>Scan the barcode</b>
        <button ref={closeBtn} type="button" className="scan-x" aria-label="Close scanner" onClick={onClose}>
          <Icon name="close" size={22} />
        </button>
      </div>

      <div className={`scan-view ${status}`}>
        <video ref={video} playsInline muted autoPlay aria-hidden="true" />
        {status === 'live' && (
          <div className="scan-frame" aria-hidden="true">
            <i className="scan-laser" />
          </div>
        )}
        {status === 'starting' && <p className="scan-msg">Opening the camera…</p>}
        {status === 'denied' && <p className="scan-msg">Camera permission was blocked. Allow it in your browser’s site settings — or use a photo or type the number below.</p>}
        {status === 'nocam' && <p className="scan-msg">No camera here. Use a photo of the barcode, or type the number below.</p>}
        {status === 'error' && <p className="scan-msg">The barcode reader didn’t load. Check your connection, or type the number below.</p>}
      </div>

      <p className="scan-hint">{status === 'live' ? 'Hold the bars inside the frame — it reads on its own.' : ' '}</p>

      <div className="scan-actions">
        {torchOk && (
          <button
            type="button"
            className={`btn ${torch ? 'primary' : ''}`}
            aria-pressed={torch}
            onClick={async () => {
              if (stream.current && (await setTorch(stream.current, !torch))) setTorchOn(!torch);
            }}
          >
            <Icon name="bolt" size={18} /> Torch
          </button>
        )}
        <label className="btn">
          <Icon name="image" size={18} /> Use a photo
          <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => fromPhoto(e.target.files?.[0])} />
        </label>
      </div>
      {note && <p className="scan-note">{note}</p>}

      <form
        className="scan-type"
        onSubmit={(e) => {
          e.preventDefault();
          if (typedOk) finish(typed);
        }}
      >
        <input inputMode="numeric" pattern="[0-9]*" placeholder="…or type the digits under the bars" aria-label="Barcode number" value={typed} onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 14))} />
        <button type="submit" className="btn primary" disabled={!typedOk}>
          Look up
        </button>
      </form>
      {typed.length >= 8 && !typedOk && <p className="scan-note">That number’s check digit doesn’t add up — check for a typo.</p>}
    </div>,
    document.body,
  );
}
