import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../Icon';

const OPEN_EVENT = 'mojo-info-open';

/**
 * The little "i": all the explaining lives behind it. A popover beside the button on wide screens,
 * a sheet above the dock on phones. One open at a time; closes on outside tap, Escape or scroll.
 */
export function Info({ title, children, label, className, size = 'sm', trigger }: { title?: ReactNode; children: ReactNode; label?: string; className?: string; size?: 'sm' | 'md'; trigger?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const id = useRef(Math.random().toString(36).slice(2));
  const [style, setStyle] = useState<CSSProperties>({ visibility: 'hidden' });
  const [sheet, setSheet] = useState(false);

  useLayoutEffect(() => {
    if (!open || !btn.current || !pop.current) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw < 640) {
      setSheet(true);
      setStyle({});
      return;
    }
    setSheet(false);
    const b = btn.current.getBoundingClientRect();
    const w = Math.min(360, vw - 24);
    const h = pop.current.offsetHeight;
    const left = Math.max(12, Math.min(vw - w - 12, b.left + b.width / 2 - w / 2));
    const below = b.bottom + 8 + h < vh - 12 || b.top - 8 - h < 12;
    setStyle({ width: w, left, top: below ? Math.min(b.bottom + 8, vh - h - 12) : b.top - 8 - h });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const others = (e: Event) => (e as CustomEvent<string>).detail !== id.current && setOpen(false);
    const outside = (e: PointerEvent) => {
      const t = e.target as Node;
      if (pop.current?.contains(t) || btn.current?.contains(t)) return;
      setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const scroll = (e: Event) => {
      if (pop.current?.contains(e.target as Node)) return;
      if (window.innerWidth >= 640) setOpen(false);
    };
    window.addEventListener(OPEN_EVENT, others);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, true);
    const w0 = window.innerWidth;
    const resize = () => window.innerWidth !== w0 && setOpen(false);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener(OPEN_EVENT, others);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', resize);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      setStyle({ visibility: 'hidden' });
      window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id.current }));
    }
    setOpen((o) => !o);
  };

  return (
    <>
      {trigger ? (
        <button ref={btn} type="button" className={`${className ?? ''} ${open ? 'on' : ''}`} aria-expanded={open} aria-label={label} onClick={toggle}>
          {trigger}
        </button>
      ) : (
        <button ref={btn} type="button" className={`info-btn ${size} ${open ? 'on' : ''} ${className ?? ''}`} aria-expanded={open} aria-label={label ?? (typeof title === 'string' ? `About ${title}` : 'More info')} onClick={toggle}>
          <Icon name="info" size={size === 'md' ? 18 : 15} />
        </button>
      )}
      {open &&
        createPortal(
          <div ref={pop} className={`info-pop ${sheet ? 'sheet' : ''}`} role="dialog" aria-label={typeof title === 'string' ? title : 'More info'} style={style}>
            <div className="info-pop-head">
              {title && <b>{title}</b>}
              <button type="button" className="info-close" aria-label="Close" onClick={() => setOpen(false)}>
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="info-pop-body">{children}</div>
          </div>,
          document.body,
        )}
    </>
  );
}
