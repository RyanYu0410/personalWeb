import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

import { MTA_FONT, lineFor, lines } from './mtaLines';

export function Bullet({
  label,
  color,
  size = 26,
  diamond = false,
  className = '',
}: {
  label: ReactNode;
  color?: { bg: string; fg: string };
  size?: number;
  diamond?: boolean;
  className?: string;
}) {
  const c = color ?? lines.G;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-bold leading-none ${className}`}
      style={{
        width: size,
        height: size,
        background: c.bg,
        color: c.fg,
        borderRadius: diamond ? 3 : '50%',
        transform: diamond ? 'rotate(45deg) scale(0.84)' : undefined,
        fontFamily: MTA_FONT,
        fontSize: size * 0.56,
        letterSpacing: '-0.02em',
      }}
      aria-hidden
    >
      <span style={{ transform: diamond ? 'rotate(-45deg)' : undefined }}>{label}</span>
    </span>
  );
}

export function Sign({
  children,
  bullets = [],
  size = 'sm',
  as: Tag = 'h3',
  className = '',
}: {
  children: ReactNode;
  bullets?: { label: ReactNode; color?: { bg: string; fg: string }; diamond?: boolean }[];
  size?: 'sm' | 'lg';
  as?: 'h2' | 'h3' | 'h4' | 'p';
  className?: string;
}) {
  const lg = size === 'lg';
  return (
    <Tag
      className={`relative m-0 ${lg ? 'flex w-full' : 'inline-flex'} items-center gap-[0.55em] rounded-[3px] bg-[#111] font-bold text-white ${className}`}
      style={{
        fontFamily: MTA_FONT,
        fontSize: lg ? 'clamp(1.7rem, 4.4vw, 3.1rem)' : '0.98rem',
        letterSpacing: lg ? '-0.02em' : '0',
        padding: lg ? '0.62em 0.6em 0.5em' : '11px 14px 8px',
        lineHeight: 1.05,
      }}
    >
      <span className="pointer-events-none absolute left-0 right-0 h-px bg-white/80" style={{ top: lg ? 9 : 4 }} aria-hidden />
      {bullets.map((b, i) => (
        <Bullet key={i} label={b.label} color={b.color} diamond={b.diamond} size={lg ? 46 : 22} />
      ))}
      <span>{children}</span>
    </Tag>
  );
}

export function StatBoard({ items }: { items: { head: string; sub: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-[3px] overflow-hidden rounded-[4px] bg-[#2a2a2a] md:grid-cols-4" style={{ fontFamily: MTA_FONT }}>
      {items.map((it, i) => (
        <motion.div
          key={it.head}
          className="relative bg-[#111] px-[var(--space-md)] pb-[var(--space-md)] pt-[var(--space-lg)] text-white"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4, delay: i * 0.12 }}
        >
          <span className="absolute left-0 right-0 top-[7px] h-px bg-white/70" aria-hidden />
          <Bullet label={i + 1} color={lineFor(i)} size={22} className="mb-[var(--space-sm)]" />
          <p className="m-0 font-bold leading-none tracking-tight tabular-nums" style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.5rem)', color: i === 3 ? '#FF4D4D' : '#fff' }}>
            {it.head}
          </p>
          <p className="m-0 mt-[var(--space-xs)] whitespace-pre-line text-[0.92rem] leading-snug text-white/60">{it.sub}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function StripMap({ stops, color = lines.G.bg }: { stops: { head: string; sub: string }[]; color?: string }) {
  const n = stops.length;
  return (
    <div className="relative" style={{ fontFamily: MTA_FONT }}>
      <motion.span
        className="absolute left-[14px] top-[11px] hidden h-[7px] rounded-full md:block"
        style={{ background: color, right: `calc((100% - ${n - 1} * var(--space-md)) / ${n} - 14px)`, transformOrigin: 'left' }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}
        aria-hidden
      />
      <ol className="relative m-0 grid list-none grid-cols-1 gap-[var(--space-lg)] p-0 md:grid-cols-5 md:gap-[var(--space-md)]">
        {stops.map((s, i) => {
          const terminal = i === 0 || i === n - 1;
          return (
            <motion.li
              key={s.head}
              className="relative flex gap-[var(--space-md)] md:flex-col md:gap-[var(--space-md)]"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.4, delay: 0.2 + i * 0.16 }}
            >
              {i < n - 1 && (
                <span
                  className="absolute left-[11px] top-[14px] w-[7px] md:hidden"
                  style={{ background: color, height: 'calc(100% + var(--space-lg))' }}
                  aria-hidden
                />
              )}
              <span
                className="relative z-[1] block h-[29px] w-[29px] shrink-0 rounded-full"
                style={{ background: '#fff', border: '5px solid #111', boxShadow: terminal ? 'inset 0 0 0 4px #111' : undefined }}
                aria-hidden
              />
              <span>
                <span className="type-caption block text-[0.72rem] text-[var(--color-text-muted)]">0{i + 1}</span>
                <span className="block text-[1.15rem] font-bold leading-snug tracking-tight">{s.head}</span>
                <span className="block whitespace-pre-line text-[0.95rem] leading-snug text-[var(--color-text-muted)]">{s.sub}</span>
              </span>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
