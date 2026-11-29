import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { C, press, push, useNav, type IconName } from './theme';

export function Icon({ name, size = 20, stroke = 1.7 }: { name: IconName; size?: number; stroke?: number }) {
  const p = {
    house: <path d="M4 11.5 12 5l8 6.5V20H4z M10 20v-5h4v5" />,
    plane: <path d="M10.5 13.5 4 11l1.5-1.5 7 1L17 6c.8-.8 2.2-.8 3 0s.8 2.2 0 3l-4.5 4.5 1 7L15 22l-2.5-6.5L9 19v2.5L7.5 23 6 19l-4-1.5L3.5 16H6z" />,
    snow: <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2" />,
    box: <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5 12 12l9-4.5M12 12v9" />,
    pin: <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
    people: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.9.7 3.2 2.5 3.5 5.2" />,
    compass: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm3.5-12.5-2 5-5 2 2-5z" />,
    user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21c.7-4 3.7-6.5 7.5-6.5s6.8 2.5 7.5 6.5" />,
    calendar: <path d="M4 6h16v15H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4" />,
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    thumb: <path d="M7 10v10H4V10zm0 0 4-7c1.5 0 2.5 1 2.2 2.6L12.6 9H19a2 2 0 0 1 2 2.4l-1.5 7A2 2 0 0 1 17.5 20H7" />,
    trend: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />,
    back: <path d="M19 12H5m6-6-6 6 6 6" />,
    save: <path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" />,
    chev: <path d="m9 6 6 6-6 6" />,
    dollar: <path d="M12 3v18M16.5 7.5c-.6-1.5-2.3-2.5-4.5-2.5-2.6 0-4.5 1.3-4.5 3.3 0 4.7 9.5 2.3 9.5 7.2 0 2-2.1 3.5-5 3.5-2.4 0-4.3-1.1-5-2.8" />,
    list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
    x: <path d="M6 6l12 12M18 6 6 18" />,
    phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
    bank: <path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    sun: <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />,
    clock: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />,
    award: <path d="M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 13 7 21l5-3 5 3-1.5-8" />,
    mail: <path d="M3 6h18v12H3zM3 7l9 6 9-6" />,
    edit: <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />,
    logout: <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />,
    filter: <path d="M4 6h16M7 12h10M10 18h4" />,
    send: <path d="m4 12 16-8-6 16-2-7z" />,
    arrowLeft: <path d="m15 6-6 6 6 6" />,
    locate: <path d="M12 3 4 20l8-4 8 4z" />,
  }[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {p}
    </svg>
  );
}

export function Screen({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`absolute inset-0 overflow-y-auto overflow-x-hidden ${className}`}
      style={{ background: C.bg, scrollbarWidth: 'none', paddingTop: 'var(--app-top, 54px)', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}
    >
      {children}
    </div>
  );
}

export function PrimaryButton({ children, onClick, disabled, tone = C.dark }: { children: ReactNode; onClick?: () => void; disabled?: boolean; tone?: string }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : press}
      className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full border-0 text-[15px] font-medium text-white transition-colors"
      style={{ background: disabled ? '#C9C7C2' : tone }}
    >
      {children}
    </motion.button>
  );
}

export function OutlineButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={press}
      className="flex h-[48px] w-full items-center justify-center gap-2 rounded-full border bg-transparent text-[14px] font-medium"
      style={{ borderColor: C.ink, color: C.ink }}
    >
      {children}
    </motion.button>
  );
}

/** Profile avatar: opens the profile sheet from any screen, like in the Figma file. */
export function Avatar({ tone = C.slate }: { tone?: string }) {
  const nav = useNav();
  return (
    <motion.button
      type="button"
      whileTap={press}
      onClick={nav.openProfile}
      aria-label="Profile"
      className="flex h-[38px] w-[38px] items-center justify-center rounded-full border-0 p-0 text-white"
      style={{ background: tone }}
    >
      <Icon name="user" size={18} />
    </motion.button>
  );
}

/** Back arrow on the left, avatar on the right: the header of every pushed screen. */
export function TopBar({ tone }: { tone?: string }) {
  const nav = useNav();
  return (
    <div className="flex items-center justify-between px-[22px]">
      <motion.button type="button" whileTap={press} onClick={nav.back} aria-label="Back" className="-ml-[6px] border-0 bg-transparent p-[6px]" style={{ color: C.sub }}>
        <Icon name="arrowLeft" size={20} />
      </motion.button>
      <Avatar tone={tone} />
    </div>
  );
}

export function Chip({ children, active, onClick, tone = C.slate }: { children: ReactNode; active?: boolean; onClick?: () => void; tone?: string }) {
  return (
    <motion.button
      type="button"
      whileTap={press}
      onClick={onClick}
      aria-pressed={active}
      className="flex h-[30px] items-center gap-[5px] rounded-full border px-[12px] text-[12px] transition-colors"
      style={active ? { background: tone, borderColor: tone, color: '#fff' } : { background: 'transparent', borderColor: C.ink, color: C.ink }}
    >
      {children}
    </motion.button>
  );
}

/** Bottom sheet over the current screen. Drag down or tap outside to close. */
export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: string }) {
  const nav = useNav();
  const body = (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="pointer-events-auto absolute inset-0 z-30 bg-black/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="pointer-events-auto absolute inset-x-0 bottom-0 z-40 max-h-[86%] overflow-y-auto rounded-t-[22px] px-[22px] pt-[10px]"
            style={{ background: C.bg, paddingBottom: 'calc(16px + var(--app-bottom, 26px))', scrollbarWidth: 'none' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={push}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => info.offset.y > 90 && onClose()}
          >
            <div className="mx-auto h-[5px] w-[38px] rounded-full bg-black/15" />
            {title && (
              <div className="mt-[14px] flex items-center justify-between">
                <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.08em]" style={{ color: C.ink }}>{title}</p>
                <motion.button type="button" whileTap={press} onClick={onClose} aria-label="Close" className="border-0 bg-transparent p-1" style={{ color: C.sub }}>
                  <Icon name="x" size={18} />
                </motion.button>
              </div>
            )}
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
  return nav.overlay ? createPortal(body, nav.overlay) : body;
}

export function Field({ label, icon, children }: { label: string; icon?: IconName; children: ReactNode }) {
  return (
    <label className="mt-[16px] block">
      <span className="mb-[8px] flex items-center gap-[6px] text-[10px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>
        {icon && <Icon name={icon} size={12} />}
        {label}
      </span>
      {children}
    </label>
  );
}
