export function isMobilePortraitViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth && window.innerWidth < 768;
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return Math.min(window.innerWidth, window.innerHeight) < 768;
}

export async function tryLockLandscapeOrientation(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
    };
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };

    if (!document.fullscreenElement && !doc.webkitFullscreenElement) {
      if (docEl.requestFullscreen) {
        await docEl.requestFullscreen().catch(() => {});
      } else if (docEl.webkitRequestFullscreen) {
        await docEl.webkitRequestFullscreen().catch(() => {});
      }
    }

    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    if (orientation?.lock) {
      await orientation.lock('landscape').catch(() => {});
    }
  } catch {
    // Some browsers (e.g. iOS Safari) or embedded iframes disallow orientation.lock;
    // the CSS forced-landscape wrapper handles portrait mobile viewports automatically.
  }
}

export async function exitFullscreenAndUnlockOrientation(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const orientation = screen.orientation as ScreenOrientation & {
      unlock?: () => void;
    };
    if (orientation?.unlock) {
      orientation.unlock();
    }

    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void>;
    };

    if (document.fullscreenElement || doc.webkitFullscreenElement) {
      if (document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen().catch(() => {});
      }
    }
  } catch {
    // Ignore browser fullscreen/orientation unlock errors
  }
}
