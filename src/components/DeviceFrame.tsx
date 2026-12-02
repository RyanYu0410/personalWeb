import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, useDragControls } from 'framer-motion';
import { useIsPhone } from '../lib/device';

/* The app screen is laid out at a real iPhone size and scaled to fit, so apps inside
   behave exactly like they would on a 390 × 844 phone. */
const SCREEN_W = 390;
const SCREEN_H = 844;
const spring = { type: 'spring', stiffness: 260, damping: 30, mass: 0.9 } as const;

function StatusBar({ dark }: { dark?: boolean }) {
  const ink = dark ? '#fff' : '#111';
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-[54px] items-center justify-between px-[34px] pt-[6px]" style={{ color: ink }}>
      <span className="text-[16px] font-semibold tracking-[-0.01em]" style={{ fontFamily: '-apple-system, "SF Pro Text", Inter, system-ui, sans-serif' }}>9:41</span>
      <span className="flex items-center gap-[6px]">
        <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 5} y={9 - i * 3} width="3" height={3 + i * 3} rx="1" fill="currentColor" />
          ))}
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden>
          <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .4C5.2.4 2.7 1.5.8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.8 6.8 0 0 0 8 4c-1.8 0-3.4.7-4.6 1.8l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3Zm0 3.6c.4 0 .7.1 1 .4L8 11.2 7 9.8c.3-.3.6-.4 1-.4Z" fill="currentColor" />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden>
          <rect x="0.5" y="0.5" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="19" height="9" rx="2" fill="currentColor" />
          <path d="M24.5 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

/* Scales the fixed-size screen to whatever width the frame gets. */
function useFitScale(ref: React.RefObject<HTMLElement | null>) {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      setScale(r.width / SCREEN_W);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return scale;
}

export type DeviceApp = {
  name: string;
  icon: ReactNode;
  /** Wallpaper behind the home screen. */
  wallpaper: string;
  /** Status bar text color while the app is open. */
  darkStatus?: boolean;
  /** Hide the frame's own status bar (for apps that draw their own). */
  noStatusBar?: boolean;
  render: () => ReactNode;
};

/** Home screen with one app icon, and the app that zooms open from it. */
function Screen({ app, open, onOpen, onClose }: { app: DeviceApp; open: boolean; onOpen: () => void; onClose: () => void }) {
  const drag = useRef<number | null>(null);
  const [launched, setLaunched] = useState(false);
  if (open && !launched) setLaunched(true);
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: app.wallpaper }}>
      {/* Home screen */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center"
        animate={{ scale: open ? 0.92 : 1, opacity: open ? 0 : 1, filter: open ? 'blur(6px)' : 'blur(0px)' }}
        transition={{ duration: 0.35 }}
      >
        <button type="button" onClick={onOpen} className="group flex flex-col items-center gap-[10px] border-0 bg-transparent p-0" aria-label={`Open ${app.name}`}>
          <motion.span
            className="flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[22px] shadow-[0_12px_32px_rgba(0,0,0,0.25)]"
            whileTap={{ scale: 0.9 }}
            animate={{ y: [0, -4, 0] }}
            transition={{ y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } }}
          >
            {app.icon}
          </motion.span>
          <span className="text-[15px] font-medium text-white drop-shadow" style={{ fontFamily: '-apple-system, "SF Pro Text", Inter, system-ui, sans-serif' }}>
            {app.name}
          </span>
        </button>
        <motion.span
          className="absolute bottom-[120px] rounded-full bg-white/20 px-4 py-2 text-[14px] text-white backdrop-blur-md"
          style={{ fontFamily: '-apple-system, "SF Pro Text", Inter, system-ui, sans-serif' }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity }}
        >
          Tap the icon to open
        </motion.span>
      </motion.div>

      {/* App: zooms out of the icon like an iOS launch. After the first launch it stays
          alive in the background, so reopening picks up where the visitor left off. */}
      {launched && (
        <motion.div
          className="absolute inset-0 overflow-hidden bg-white"
          style={{ transformOrigin: '50% 47%', pointerEvents: open ? 'auto' : 'none' }}
          initial={{ scale: 0.236, borderRadius: 90, opacity: 0.4 }}
          animate={open ? { scale: 1, borderRadius: 0, opacity: 1 } : { scale: 0.236, borderRadius: 90, opacity: 0 }}
          transition={spring}
          aria-hidden={!open}
        >
          {app.render()}
        </motion.div>
      )}

      {!app.noStatusBar && <StatusBar dark={open ? app.darkStatus : true} />}

      {/* Home indicator: click or swipe up to go home */}
      <div
        role="button"
        tabIndex={open ? 0 : -1}
        aria-label="Close app"
        className="absolute bottom-0 left-1/2 z-40 flex h-[34px] w-[180px] -translate-x-1/2 cursor-pointer items-center justify-center"
        style={{ touchAction: 'none' }}
        onClick={() => open && onClose()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open && onClose()}
        onPointerDown={(e) => (drag.current = e.clientY)}
        onPointerUp={(e) => {
          if (drag.current !== null && drag.current - e.clientY > 20 && open) onClose();
          drag.current = null;
        }}
      >
        <span className="h-[5px] w-[134px] rounded-full" style={{ background: open && !app.darkStatus ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.85)' }} />
      </div>
    </div>
  );
}

/**
 * Phones: the app opens as an iOS-style full-height sheet at the phone's real size
 * (no scaling), respecting the notch, the home indicator and Safari's toolbars.
 * Drag the grabber down or tap Done to close.
 */
function AppSheet({ app, open, onClose }: { app: DeviceApp; open: boolean; onClose: () => void }) {
  const controls = useDragControls();
  const sheetRef = useRef<HTMLDivElement>(null);
  // Full screen: true browser full screen where the Fullscreen API exists (Android, iPad).
  // iPhone Safari only allows it for video, so there the sheet goes edge to edge instead.
  const [expanded, setExpanded] = useState(false);

  const enterFull = () => {
    setExpanded(true);
    const el = sheetRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    try {
      if (el && document.fullscreenEnabled && el.requestFullscreen) el.requestFullscreen().catch(() => {});
      else el?.webkitRequestFullscreen?.();
    } catch {
      /* edge-to-edge fallback already applied */
    }
  };
  const exitFull = () => {
    setExpanded(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  const close = () => {
    exitFull();
    onClose();
  };

  useEffect(() => {
    // Leaving browser full screen by gesture or Esc also leaves our mode.
    const onChange = () => !document.fullscreenElement && setExpanded(false);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  if (!open && expanded) setExpanded(false);

  const font = '-apple-system, "SF Pro Text", Inter, system-ui, sans-serif';
  return (
    <div data-no-translate className="fixed inset-0 z-[200]" style={{ pointerEvents: open ? 'auto' : 'none' }} role="dialog" aria-modal="true" aria-label={app.name} aria-hidden={!open}>
      <motion.div
        className="absolute inset-0 bg-black"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? (expanded ? 1 : 0.45) : 0 }}
        transition={{ duration: 0.3 }}
        onClick={close}
      />
      <motion.div
        ref={sheetRef}
        className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden bg-white shadow-[0_-10px_40px_rgba(0,0,0,0.25)]"
        style={{
          top: expanded ? '0px' : 'calc(env(safe-area-inset-top, 0px) + 10px)',
          borderRadius: expanded ? '0px' : '14px 14px 0 0',
          transition: 'top 0.32s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.32s ease',
        }}
        initial={{ y: '100%' }}
        animate={{ y: open ? 0 : '100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 36 }}
        drag="y"
        dragListener={false}
        dragControls={controls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 600) {
            if (expanded) exitFull();
            else close();
          }
        }}
      >
        {/* Sheet header: full screen, grabber, Done */}
        <div
          className="relative z-10 flex shrink-0 touch-none items-center justify-center overflow-hidden"
          onPointerDown={(e) => !expanded && controls.start(e)}
          style={{ background: 'inherit', height: expanded ? 0 : 38, transition: 'height 0.32s cubic-bezier(0.22, 1, 0.36, 1)' }}
        >
          <button
            type="button"
            onClick={enterFull}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Full screen"
            className="absolute left-[10px] top-1/2 flex h-[32px] w-[32px] -translate-y-1/2 items-center justify-center border-0 bg-transparent p-0"
            style={{ color: '#5D7E82' }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </button>
          <span className="h-[5px] w-[36px] rounded-full bg-black/20" />
          <button
            type="button"
            onClick={close}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute right-[14px] top-1/2 -translate-y-1/2 border-0 bg-transparent p-1 text-[16px] font-semibold"
            style={{ color: '#5D7E82', fontFamily: font }}
          >
            Done
          </button>
        </div>

        {/* Full screen: a small handle at the top. Tap it, or pull down, to leave. */}
        {expanded && (
          <motion.button
            type="button"
            aria-label="Exit full screen"
            onClick={exitFull}
            onPointerDown={(e) => controls.start(e)}
            className="absolute left-1/2 z-20 flex h-[26px] w-[72px] -translate-x-1/2 touch-none items-center justify-center border-0 bg-transparent p-0"
            style={{ top: 'env(safe-area-inset-top, 0px)' }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="h-[5px] w-[40px] rounded-full bg-black/25 shadow-[0_0_0_1px_rgba(255,255,255,0.5)]" />
          </motion.button>
        )}

        <div
          className="relative flex-1 overflow-hidden"
          style={
            {
              '--app-top': expanded ? 'calc(env(safe-area-inset-top, 0px) + 24px)' : '4px',
              '--app-bottom': 'max(env(safe-area-inset-bottom, 0px), 10px)',
              '--status-pad': expanded ? 'calc(env(safe-area-inset-top, 0px) + 22px)' : '0px',
              '--home-pad': 'max(0px, calc(env(safe-area-inset-bottom, 0px) - 22px))',
            } as React.CSSProperties
          }
        >
          {app.render()}
        </div>
      </motion.div>
    </div>
  );
}

/**
 * A realistic iPhone that runs an app. Desktop: inline, with the home screen and launch
 * animation. Phones: a cover that opens the app full screen, the size of the visitor's phone.
 */
export default function DeviceFrame({ app, cover, openLabel }: { app: DeviceApp; cover: ReactNode; openLabel: string }) {
  const isPhone = useIsPhone();
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const scale = useFitScale(bodyRef);
  // Once opened, the sheet stays mounted so the app keeps its state between visits.
  const [sheetMounted, setSheetMounted] = useState(false);
  if (full && !sheetMounted) setSheetMounted(true);

  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [full]);

  if (isPhone) {
    return (
      <>
        <button
          type="button"
          onClick={() => setFull(true)}
          className="relative mx-auto block w-[min(100%,22rem)] overflow-hidden rounded-[28px] border-0 bg-[#E8E6DE] p-0 active:scale-[0.98] transition-transform"
          style={{ aspectRatio: '9 / 16' }}
        >
          {cover}
          <span className="absolute bottom-[var(--space-lg)] left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-[0.95rem] font-medium text-white shadow-lg" style={{ background: 'var(--color-accent-primary)' }}>
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
              <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
            </svg>
            {openLabel}
          </span>
        </button>
        {sheetMounted && createPortal(<AppSheet app={app} open={full} onClose={() => setFull(false)} />, document.body)}
      </>
    );
  }

  return (
    <div data-no-translate className="relative mx-auto" style={{ width: 'min(100%, 21rem, calc((100svh - 7rem) * 0.462))' }}>
      {/* Side buttons */}
      <span className="absolute -left-[3px] top-[18%] h-[6%] w-[3px] rounded-l bg-[#2A2A2C]" />
      <span className="absolute -left-[3px] top-[27%] h-[10%] w-[3px] rounded-l bg-[#2A2A2C]" />
      <span className="absolute -right-[3px] top-[24%] h-[14%] w-[3px] rounded-r bg-[#2A2A2C]" />
      <div
        className="relative rounded-[54px] bg-[#1C1C1E] p-[11px]"
        style={{ boxShadow: '0 0 0 1.5px #3A3A3C inset, 0 0 0 1px #0B0B0C, 0 40px 80px -30px rgba(0,0,0,0.45), 0 18px 36px -18px rgba(0,0,0,0.35)' }}
      >
        <div ref={bodyRef} className="relative overflow-hidden rounded-[44px] bg-black" style={{ aspectRatio: `${SCREEN_W} / ${SCREEN_H}` }}>
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})`, '--app-top': '54px', '--app-bottom': '26px', '--status-pad': '47px', '--home-pad': '12px' } as React.CSSProperties}
          >
            <Screen app={app} open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} />
            {/* Dynamic Island */}
            <div className="pointer-events-none absolute left-1/2 top-[11px] z-50 h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black" />
          </div>
        </div>
      </div>
    </div>
  );
}
