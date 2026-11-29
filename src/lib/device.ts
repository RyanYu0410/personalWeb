import { useSyncExternalStore } from 'react';

const PHONE_QUERY = '(max-width: 768px)';

function subscribeTo(query: string) {
  return (onChange: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  };
}

/** True at phone widths. Matches the `md` breakpoint used across the site. */
export function useIsPhone() {
  return useSyncExternalStore(subscribeTo(PHONE_QUERY), () => window.matchMedia(PHONE_QUERY).matches, () => false);
}

/* ── Light mode ─────────────────────────────────────────────
 * Based on measured performance only. The frame rate is sampled for the first
 * ~20 s; three slow windows in a row switch it on for the visit.
 * (Reduce Motion is handled separately by framer-motion and CSS; it doesn't lower quality.)
 * Devices that keep up (PCs, laptops, current phones) never enter it.
 * In light mode: html.low-power (CSS drops blur), the WebGL background drops to
 * lower resolution and ~30 fps, word-by-word blur text becomes one fade, and
 * framer-motion skips movement and keeps fades.
 */
let low = false;
const listeners = new Set<() => void>();

function setLow() {
  if (low) return;
  low = true;
  document.documentElement.classList.add('low-power');
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  const WINDOW_MS = 2000;
  const SLOW_FRAME_MS = 32; // ~30 fps average or worse
  const STOP_AFTER_MS = 20000;
  let start = 0;
  let windowStart = 0;
  let frames = 0;
  let slowWindows = 0;
  const tick = (now: number) => {
    if (!start) start = windowStart = now;
    frames += 1;
    if (now - windowStart >= WINDOW_MS) {
      const avg = (now - windowStart) / frames;
      // Hidden tabs throttle rAF; don't count those windows.
      if (document.visibilityState === 'visible') slowWindows = avg > SLOW_FRAME_MS ? slowWindows + 1 : 0;
      if (slowWindows >= 3) return setLow();
      windowStart = now;
      frames = 0;
    }
    if (now - start < STOP_AFTER_MS) requestAnimationFrame(tick);
  };
  // Let the first paint and image decoding settle before sampling.
  const begin = () => setTimeout(() => requestAnimationFrame(tick), 800);
  if (document.readyState === 'complete') begin();
  else window.addEventListener('load', begin, { once: true });
}

export function useLowPower() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => low,
    () => false,
  );
}
