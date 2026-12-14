/**
 * Full-screen Bench mode (#112, PRD WB-11). Entering it hides the non-essential
 * layout regions (navigation, parts drawer, side panel, Mission panel) through
 * the layout flags, keeping the toolbars (Run controls) and the Bench. Where
 * the Fullscreen API is available the page also goes full screen; where it
 * isn't (iOS Safari on iPhone), hiding the regions is the whole effect.
 * Escape, the browser's own exit, or the button leaves it.
 */

interface FullscreenDocument {
  readonly fullscreenEnabled?: boolean;
  readonly webkitFullscreenEnabled?: boolean;
  readonly fullscreenElement?: Element | null;
  readonly webkitFullscreenElement?: Element | null;
  exitFullscreen?: () => Promise<void>;
  webkitExitFullscreen?: () => void;
}

interface FullscreenElement {
  requestFullscreen?: (options?: FullscreenOptions) => Promise<void>;
  webkitRequestFullscreen?: () => void;
}

const doc = () => document as unknown as FullscreenDocument;

/** True when this browser can put an element full screen (false on iPhone Safari). */
export function fullscreenApiAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  const d = doc();
  return Boolean(d.fullscreenEnabled ?? d.webkitFullscreenEnabled);
}

const fullscreenElement = () => doc().fullscreenElement ?? doc().webkitFullscreenElement ?? null;

class FullScreenBench {
  /** The layout is in full-screen mode (with or without the Fullscreen API). */
  active = $state(false);
  /** The browser is showing the page full screen (the API worked). */
  native = $state(false);

  constructor() {
    if (typeof document === 'undefined') return;
    const changed = () => {
      // The browser left full screen (its own Escape handling, or a gesture): leave the mode too.
      if (!fullscreenElement() && this.native) {
        this.native = false;
        this.active = false;
      }
    };
    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('webkitfullscreenchange', changed);
  }

  async enter(): Promise<void> {
    if (this.active) return;
    this.active = true;
    if (!fullscreenApiAvailable()) return;
    const root = document.documentElement as unknown as FullscreenElement;
    try {
      if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
      else root.webkitRequestFullscreen?.();
      this.native = fullscreenElement() !== null;
    } catch {
      // Refused (e.g. inside an iframe without allow="fullscreen"): the layout fallback still applies.
      this.native = false;
    }
  }

  async exit(): Promise<void> {
    if (!this.active) return;
    this.active = false;
    const wasNative = this.native;
    this.native = false;
    if (!wasNative || !fullscreenElement()) return;
    const d = doc();
    try {
      if (d.exitFullscreen) await d.exitFullscreen();
      else d.webkitExitFullscreen?.();
    } catch {
      // Already left.
    }
  }

  toggle(): Promise<void> {
    return this.active ? this.exit() : this.enter();
  }
}

export const fullScreen = new FullScreenBench();
