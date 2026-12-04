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
    // Attempt native landscape lock silently (succeeds in installed PWA/standalone mode
    // without triggering browser fullscreen "exit full screen" OS toast banners).
    // On regular mobile browsers in portrait, the CSS .forced-landscape container covers
    // 100% of the viewport seamlessly in landscape without OS popups.
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    if (orientation?.lock) {
      await orientation.lock('landscape').catch(() => {});
    }
  } catch {
    // Ignore unsupported orientation lock errors; CSS .forced-landscape handles it.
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
