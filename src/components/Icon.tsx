const P: Record<string, string> = {
  play: 'M7 4.5v15l13-7.5z',
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
  next: 'M5 4.5v15l10-7.5zM17 4h2.5v16H17z',
  prev: 'M19 4.5v15L9 12zM4.5 4H7v16H4.5z',
  close: 'M5.6 4.2 12 10.6l6.4-6.4 1.4 1.4-6.4 6.4 6.4 6.4-1.4 1.4-6.4-6.4-6.4 6.4-1.4-1.4 6.4-6.4-6.4-6.4z',
  plus: 'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z',
  minus: 'M4 11h16v2H4z',
  up: 'M12 5.5 19 13l-1.4 1.4L12 8.4l-5.6 6L5 13z',
  down: 'M12 18.5 5 11l1.4-1.4 5.6 6 5.6-6L19 11z',
  right: 'M13.6 5.4 20.2 12l-6.6 6.6-1.4-1.4 4.2-4.2H4v-2h12.4l-4.2-4.2z',
  left: 'M10.4 5.4 3.8 12l6.6 6.6 1.4-1.4L7.6 13H20v-2H7.6l4.2-4.2z',
  check: 'M9.5 16.2 4.8 11.5l-1.4 1.4 6.1 6.1L21 7.5l-1.4-1.4z',
  trash: 'M9 3h6l1 2h4v2H4V5h4zM6 9h12l-1 12H7z',
  search: 'M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.8 4.8-1.4 1.4-4.8-4.8A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z',
  mirror: 'M11 2h2v20h-2zM9 6 3 18h6zM15 6v12h6z',
  restart: 'M12 4a8 8 0 1 1-7.4 5H7a6 6 0 1 0 5-3v3L7 5l5-4z',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16 8.5a5 5 0 0 1 0 7l-1.4-1.4a3 3 0 0 0 0-4.2zM18.5 6a8.5 8.5 0 0 1 0 12l-1.4-1.4a6.5 6.5 0 0 0 0-9.2z',
  mute: 'M4 9h4l5-4v14l-5-4H4zM16.3 9.3l1.7 1.7 1.7-1.7 1.4 1.4-1.7 1.7 1.7 1.7-1.4 1.4-1.7-1.7-1.7 1.7-1.4-1.4 1.7-1.7-1.7-1.7z',
  voice: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11h2a4 4 0 0 0 8 0h2a6 6 0 0 1-5 5.9V20h3v2H8v-2h3v-3.1A6 6 0 0 1 6 11z',
  music: 'M9 17.5V6l11-3v11.5a3 3 0 1 1-2-2.8V7.6l-7 1.9v8a3 3 0 1 1-2-2.8z',
  external: 'M14 4h6v6h-2V7.4l-7.3 7.3-1.4-1.4L16.6 6H14zM5 6h6v2H6v10h10v-5h2v7H4V6z',
  copy: 'M8 3h12v12h-2V5H8zM4 7h12v14H4z',
  download: 'M11 3h2v10l3.6-3.6L18 10.8 12 16.8l-6-6 1.4-1.4L11 13zM4 19h16v2H4z',
  edit: 'M15.2 3.8 20.2 8.8 9 20H4v-5zm0 2.8L6 15.8V18h2.2l9.2-9.2z',
  heart: 'M12 20.5 4.2 12.8a4.8 4.8 0 0 1 6.8-6.8L12 7l1-1a4.8 4.8 0 0 1 6.8 6.8z',
  info: 'M11 10h2v8h-2zM12 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
  sliders: 'M4 6h9v2H4zm13 0h3v2h-3zm-2-2h2v6h-2zM4 16h3v2H4zm7 0h9v2h-9zm-2-2h2v6H9z',
  timer: 'M9 2h6v2H9zm3 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-1 3v5.4l3.8 2.2 1-1.7-2.8-1.6V9z',
  flame: 'M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.6 1-3.6S9 11 11 11c0-4 1-9 1-9z',
  fullscreen: 'M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z',
  grip: 'M8 5h2v2H8zm6 0h2v2h-2zM8 11h2v2H8zm6 0h2v2h-2zM8 17h2v2H8zm6 0h2v2h-2z',
  barcode: 'M2 4h2v16H2zm3.5 0h1v16h-1zM8 4h2v16H8zm3.5 0h1v16h-1zM14 4h3v16h-3zm4.5 0h1v16h-1zM21 4h1.5v16H21z',
  bolt: 'M13 2 5 13.5h5.5L9.5 22 19 9.5h-5.8z',
  image: 'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v10.6l4-4.1 3 3 4-5 3 3.7V6zm4 1.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  shelf: 'M3 19h18v2H3zM4 11h3v7H4zm4.5-4h3v11h-3zM13 9h3v9h-3zm4.6-.8 2.9-.8 2.4 9.7-2.9.7z',
};

export function Icon({ name, size = 20, className }: { name: keyof typeof P | string; size?: number; className?: string }) {
  return (
    <svg className={`icon ${className ?? ''}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d={P[name] ?? ''} />
    </svg>
  );
}
