import type { BarcodeFormat } from 'barcode-detector/ponyfill';

/**
 * Barcode reading for the label scanner.
 *
 * Uses the browser's own BarcodeDetector where it exists (Chrome on Android, macOS, ChromeOS). Everywhere else
 * (iPhone, Firefox, desktop Chrome on Windows/Linux) it loads a WebAssembly port of the ZXing reader, served from
 * this site — nothing is fetched from a CDN, and the ~1 MB file is only downloaded the first time you scan.
 */

export interface Detected {
  rawValue: string;
  format: string;
}
export interface Detector {
  detect(source: ImageBitmapSource): Promise<Detected[]>;
}

const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];
let cached: Promise<Detector> | null = null;

interface NativeCtor {
  new (opts: { formats: string[] }): Detector;
  getSupportedFormats(): Promise<string[]>;
}

export function getDetector(): Promise<Detector> {
  cached ??= (async () => {
    const Native = (globalThis as { BarcodeDetector?: NativeCtor }).BarcodeDetector;
    if (Native) {
      try {
        const supported = await Native.getSupportedFormats();
        const formats = FORMATS.filter((f) => supported.includes(f));
        if (formats.includes('ean_13')) return new Native({ formats });
      } catch {
        /* fall through to the WebAssembly reader */
      }
    }
    const [{ BarcodeDetector, prepareZXingModule }, { default: wasmUrl }] = await Promise.all([import('barcode-detector/ponyfill'), import('zxing-wasm/reader/zxing_reader.wasm?url')]);
    prepareZXingModule({
      overrides: { locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? wasmUrl : prefix + path) },
    });
    return new BarcodeDetector({ formats: FORMATS as BarcodeFormat[] });
  })();
  cached.catch(() => {
    cached = null;
  });
  return cached;
}

/** Can this browser open the camera at all? (Needs HTTPS, which GitHub Pages has.) */
export const cameraAvailable = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && window.isSecureContext;

export async function openCamera(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
  });
}

export function stopStream(s: MediaStream | null | undefined) {
  s?.getTracks().forEach((t) => t.stop());
}

/** Turn the phone's torch on or off where the camera supports it. */
export async function setTorch(s: MediaStream, on: boolean): Promise<boolean> {
  const track = s.getVideoTracks()[0];
  const caps = (track?.getCapabilities?.() ?? {}) as { torch?: boolean };
  if (!caps.torch) return false;
  await track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
  return true;
}

export function hasTorch(s: MediaStream): boolean {
  const track = s.getVideoTracks()[0];
  return !!((track?.getCapabilities?.() ?? {}) as { torch?: boolean }).torch;
}

/** Read a barcode from a photo (the fallback when live camera access isn't available). */
export async function detectInFile(file: Blob): Promise<string | null> {
  const det = await getDetector();
  const bmp = await createImageBitmap(file);
  try {
    const found = await det.detect(bmp);
    return found[0]?.rawValue ?? null;
  } finally {
    bmp.close();
  }
}
