import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { Bullet, Sign } from './MtaSign';
import { MTA_FONT, lineFor, lines } from './mtaLines';
import { useT } from '../i18n/useT';
import type { TranslationKey } from '../i18n/translations';
import { useIsPhone } from '../lib/device';
import SwipeDeck from './SwipeDeck';

const ease = [0.22, 1, 0.36, 1] as const;

const levels = [
  { color: '#3B7BFF', crowd: 1, word: 'trainLevelLow', status: 'trainStatusOnTime', label: 'trainColorBlue' },
  { color: '#F2B632', crowd: 3, word: 'trainLevelMedium', status: 'trainStatusMinor', label: 'trainColorYellow' },
  { color: '#FF4D4D', crowd: 5, word: 'trainLevelHigh', status: 'trainStatusSevere', label: 'trainColorRed' },
] as const satisfies readonly {
  color: string;
  crowd: number;
  word: TranslationKey;
  status: TranslationKey;
  label: TranslationKey;
}[];

const stops = ['Court St', 'Jay St–MetroTech', 'DeKalb Av', 'Atlantic Av–Barclays Ctr', '36 St'];

function Person({ on, color }: { on: boolean; color: string }) {
  return (
    <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden>
      <circle cx="7" cy="4" r="3.2" fill={on ? color : '#2A2A33'} />
      <path d="M1.5 17c0-4 2.4-6.6 5.5-6.6s5.5 2.6 5.5 6.6z" fill={on ? color : '#2A2A33'} />
    </svg>
  );
}

function Board({ level, compact = false }: { level: number; compact?: boolean }) {
  const t = useT();
  const l = levels[level];
  return (
    <div
      className="relative mx-auto w-full overflow-hidden rounded-[18px] bg-[#0B0B0F] text-white"
      style={{
        aspectRatio: '9 / 16',
        maxWidth: compact ? 220 : 300,
        boxShadow: `0 0 0 6px #1B1B22, 0 24px 60px -20px ${l.color}${level === 2 ? 'AA' : '55'}`,
        transition: 'box-shadow 0.6s ease',
      }}
    >
      <div className="flex h-full flex-col p-[9%] font-[500]">
        <div className="flex items-center justify-between">
          <span className="text-[0.62rem] tracking-[0.14em] text-white/55">JAY ST–METROTECH</span>
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FCCC0A] text-[0.6rem] font-bold text-black">R</span>
        </div>
        <div className="relative mt-[10%] flex-1 pl-4">
          <span className="absolute left-[5px] top-1 bottom-1 w-px bg-white/25" />
          {stops.map((stop, i) => (
            <div key={stop} className="relative mb-[9%] text-[0.78rem] leading-tight">
              <span
                className="absolute -left-[14px] top-[5px] h-[7px] w-[7px] rounded-full"
                style={{ background: i === 1 ? l.color : '#FCCC0A', transition: 'background 0.5s' }}
              />
              <span className={i === 1 ? 'text-white' : 'text-white/70'}>{stop}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 pt-[7%]">
          <p className="text-[0.55rem] tracking-[0.16em] text-white/45">{String(t('trainBoardArrival'))}</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-[1.05rem]">R · {level === 2 ? '9' : '2'} min</span>
            <span className="text-[0.7rem]" style={{ color: l.color, transition: 'color 0.5s' }}>
              {String(t(l.word))}
            </span>
          </div>
          <div className="mt-2 flex gap-[3px]">
            {Array.from({ length: 6 }, (_, i) => (
              <Person key={i} on={i < l.crowd} color={l.color} />
            ))}
          </div>
          <p className="mt-[8%] text-[0.55rem] tracking-[0.16em] text-white/45">{String(t('trainBoardService'))}</p>
          <div className="mt-2 flex items-center gap-2 text-[0.8rem]">
            <motion.span
              className="h-2 w-2 rounded-full"
              style={{ background: l.color }}
              animate={{ opacity: level === 2 ? [1, 0.25, 1] : 1 }}
              transition={{ duration: 1, repeat: level === 2 ? Infinity : 0 }}
            />
            {String(t(l.status))}
          </div>
        </div>
      </div>
    </div>
  );
}

function OldBoard() {
  return (
    <div
      className="relative mx-auto w-full overflow-hidden rounded-[18px] bg-[#0B0B0F] text-white"
      style={{ aspectRatio: '9 / 16', maxWidth: 220, boxShadow: '0 0 0 6px #1B1B22' }}
    >
      <div className="flex h-full flex-col justify-center gap-[10%] p-[10%]">
        {[
          ['R', '#FCCC0A', '2 min'],
          ['N', '#FCCC0A', '4 min'],
          ['R', '#FCCC0A', '9 min'],
        ].map(([line, color, time], i) => (
          <div key={i} className="flex items-center justify-between text-[0.95rem]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full text-[0.7rem] font-bold text-black" style={{ background: color }}>
              {line}
            </span>
            <span className="text-white/80">{time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BoardCompare() {
  const t = useT();
  return (
    <div className="grid grid-cols-2 gap-[10px] sm:gap-[var(--space-lg)]">
      {[
        { key: 'trainCompareToday', sub: 'trainCompareTodaySub', board: <OldBoard />, accent: false },
        { key: 'trainCompareSmart', sub: 'trainCompareSmartSub', board: <Board level={1} compact />, accent: true },
      ].map(({ key, sub, board, accent }, i) => (
        <motion.div
          key={key}
          className="min-w-0 rounded-2xl border px-[10px] pt-[12px] pb-[12px] sm:px-[var(--space-lg)] sm:pt-[var(--space-xl)] sm:pb-[var(--space-lg)]"
          style={{
            borderColor: accent ? 'color-mix(in srgb, var(--color-accent-primary) 35%, transparent)' : 'rgb(0 0 0 / 0.1)',
            background: accent ? 'color-mix(in srgb, var(--color-accent-primary) 6%, transparent)' : 'rgb(0 0 0 / 0.03)',
          }}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: i * 0.12, ease }}
        >
          {board}
          <p className={`type-caption text-[0.75rem] sm:text-[0.9rem] mt-[var(--space-md)] sm:mt-[var(--space-lg)] mb-[var(--space-xs)] ${accent ? 'text-[var(--color-accent-primary)]' : ''}`}>
            {String(t(key as TranslationKey))}
          </p>
          <p className="text-[0.88rem] sm:text-[1.05rem] leading-snug sm:leading-relaxed m-0">{String(t(sub as TranslationKey))}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function LiveBoard() {
  const t = useT();
  const [level, setLevel] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => setLevel((v) => (v + 1) % levels.length), 2600);
    return () => window.clearInterval(id);
  }, [auto]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[var(--space-xl)] items-center rounded-3xl bg-black/[0.03] border border-black/10 p-[var(--space-lg)] md:p-[var(--space-xl)]">
      <Board level={level} />
      <div>
        <div className="flex flex-col gap-[var(--space-sm)]">
          {levels.map((l, i) => (
            <button
              key={l.label}
              type="button"
              onClick={() => {
                setAuto(false);
                setLevel(i);
              }}
              className="flex items-center gap-[var(--space-md)] rounded-2xl border px-[var(--space-md)] py-[var(--space-sm)] text-left"
              style={{
                borderColor: level === i ? l.color : 'rgb(0 0 0 / 0.1)',
                background: level === i ? `${l.color}14` : 'transparent',
                transition: 'border-color 0.3s, background 0.3s',
              }}
              aria-pressed={level === i}
            >
              <span className="h-7 w-7 shrink-0 rounded-full" style={{ background: l.color }} />
              <span>
                <span className="block text-[1.05rem] font-medium leading-snug">{String(t(l.word))}</span>
                <span className="block text-[0.92rem] text-[var(--color-text-muted)] leading-snug">{String(t(l.label))}</span>
              </span>
            </button>
          ))}
        </div>
        <ul className="mt-[var(--space-lg)] space-y-[var(--space-xs)]">
          {(['trainSpec1', 'trainSpec2', 'trainSpec3'] as const).map((key) => (
            <li key={key} className="flex gap-[var(--space-sm)] text-[0.95rem] leading-relaxed text-[var(--color-text-muted)]">
              <span className="text-[var(--color-accent-primary)]">—</span>
              {String(t(key))}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function FeedDiagram() {
  const t = useT();
  const nodes = [
    { x: 8, y: 66, w: 132, h: 78, title: 'MTA GTFS-RT', lines: ['trainFeedA1', 'trainFeedA2'] },
    { x: 244, y: 55, w: 132, h: 100, title: 'trainFeedB', lines: ['trainFeedB1', 'trainFeedB2'], accent: true },
    { x: 492, y: 8, w: 120, h: 78, title: 'trainFeedC', lines: ['trainFeedC1', 'trainFeedC2'] },
    { x: 492, y: 124, w: 120, h: 78, title: 'trainFeedD', lines: ['trainFeedD1', 'trainFeedD2'] },
  ] as const;
  const edges = [
    { d: 'M140,105 L244,105', label: 'trainFeedEdge1', lx: 192, ly: 97, delay: 0.95 },
    { d: 'M376,88 L424,88 L424,47 L492,47', label: 'trainFeedEdge2', lx: 458, ly: 39, delay: 1.3 },
    { d: 'M376,122 L424,122 L424,163 L492,163', label: 'trainFeedEdge3', lx: 458, ly: 155, delay: 1.45 },
  ] as const;
  const label = (key: string) => (key.startsWith('train') ? String(t(key as TranslationKey)) : key);
  return (
    <svg viewBox="0 0 620 210" fill="none" className="w-full" aria-label="One live feed, through the server, to the station board and the phone">
      <defs>
        <marker id="tf-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto-start-reverse">
          <path d="M0,0.5 L0,5.5 L6.5,3 z" fill="currentColor" fillOpacity="0.45" />
        </marker>
      </defs>
      {nodes.map((n, i) => {
        const accent = 'accent' in n;
        return (
          <motion.g
            key={n.title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: i * 0.24, ease }}
          >
            <rect
              x={n.x}
              y={n.y}
              width={n.w}
              height={n.h}
              rx="14"
              fill={accent ? 'var(--color-accent-primary)' : 'currentColor'}
              fillOpacity={accent ? 0.08 : 0.04}
              stroke={accent ? 'var(--color-accent-primary)' : 'currentColor'}
              strokeOpacity={accent ? 0.35 : 0.18}
            />
            <text x={n.x + n.w / 2} y={n.y + (accent ? 34 : 30)} textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="13" fontWeight="700">
              {label(n.title)}
            </text>
            {n.lines.map((line, li) => (
              <text key={line} x={n.x + n.w / 2} y={n.y + (accent ? 56 : 49) + li * 15} textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="8.5" opacity="0.45">
                {label(line)}
              </text>
            ))}
          </motion.g>
        );
      })}
      {edges.map((e) => (
        <g key={e.label}>
          <motion.path d={e.d} stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.4" markerEnd="url(#tf-arrow)" initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: e.delay }} />
          <motion.text x={e.lx} y={e.ly} textAnchor="middle" fill="currentColor" fontSize="8" initial={{ opacity: 0 }} whileInView={{ opacity: 0.5 }} viewport={{ once: true }} transition={{ delay: e.delay + 0.35, duration: 0.25 }}>
            {label(e.label)}
          </motion.text>
        </g>
      ))}
      <motion.text x="310" y="178" textAnchor="middle" fill="currentColor" fontSize="8" initial={{ opacity: 0 }} whileInView={{ opacity: 0.45 }} viewport={{ once: true }} transition={{ delay: 2, duration: 0.3 }}>
        ↻ {String(t('trainFeedLoop'))}
      </motion.text>
    </svg>
  );
}

function StationFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <div
      className="rounded-[4px] p-[10px]"
      style={{
        backgroundColor: '#e7e4dc',
        backgroundImage:
          'linear-gradient(rgb(0 0 0 / 0.08) 1px, transparent 1px), linear-gradient(90deg, rgb(0 0 0 / 0.08) 1px, transparent 1px)',
        backgroundSize: '22px 28px',
        boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.06)',
      }}
    >
      <div
        className="rounded-[3px] p-[5px]"
        style={{
          background: 'linear-gradient(165deg, #d7d9dd 0%, #9ea2a8 38%, #6e7278 100%)',
          boxShadow: '0 1px 0 rgb(255 255 255 / 0.7) inset, 0 10px 18px -14px rgb(0 0 0 / 0.8)',
        }}
      >
        <div className="overflow-hidden bg-black" style={{ boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.6)' }}>
          <img src={src} alt={alt} loading="lazy" className="block h-auto w-full" />
        </div>
      </div>
    </div>
  );
}

function PhoneFrame({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[22px] bg-black ${className}`} style={{ aspectRatio: '390 / 844', boxShadow: '0 0 0 5px #1B1B22, 0 18px 40px -24px rgb(0 0 0 / 0.6)' }}>
      <img src={src} alt={alt} loading="lazy" className="block h-full w-full object-cover object-top" />
    </div>
  );
}

export function VersionSplit() {
  const t = useT();
  const versions = [
    {
      n: '01',
      head: 'trainVerStation',
      sub: 'trainVerStationSub',
      img: './mta/screens/station-board.jpg',
      alt: 'Station board: stop list, train arrival with crowd icons, service status',
      rows: ['trainVerStationWhere', 'trainVerStationRead', 'trainVerStationInput'],
    },
    {
      n: '02',
      head: 'trainVerPhone',
      sub: 'trainVerPhoneSub',
      img: './mta/screens/phone-gmap.jpg',
      alt: 'Phone: G line map with a crowd icon at every stop',
      rows: ['trainVerPhoneWhere', 'trainVerPhoneRead', 'trainVerPhoneInput'],
    },
  ] as const;
  const rowLabels = ['trainVerRowWhere', 'trainVerRowRead', 'trainVerRowInput'] as const;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-lg)]">
      {versions.map((v, i) => (
        <motion.div
          key={v.n}
          className="grid grid-cols-[minmax(0,34%)_minmax(0,1fr)] gap-x-[var(--space-lg)] gap-y-[var(--space-md)] rounded-2xl border border-black/10 bg-black/[0.03] p-[var(--space-lg)]"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: i * 0.12, ease }}
        >
          <div className="max-w-[150px] self-start md:row-span-2">
            {i === 0 ? (
              <StationFrame src={v.img} alt={v.alt} />
            ) : (
              <PhoneFrame src={v.img} alt={v.alt} className="mx-auto w-[82%]" />
            )}
          </div>
          <div className="flex min-w-0 flex-col">
            <Bullet label={Number(v.n)} color={lineFor(i)} diamond size={30} className="mb-[var(--space-sm)]" />
            <p className="font-bold leading-none tracking-tight mb-[var(--space-sm)]" style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.1rem)' }}>{String(t(v.head))}</p>
            <p className="text-[1rem] leading-relaxed">{String(t(v.sub))}</p>
          </div>
          <dl className="col-span-2 m-0 self-end md:col-span-1 md:col-start-2">
            {v.rows.map((row, ri) => (
              <div key={row} className="flex gap-[var(--space-sm)] border-t border-black/10 py-[6px] text-[0.9rem]">
                <dt className="type-caption w-[5.5rem] shrink-0 pt-[2px] text-[0.72rem]">{String(t(rowLabels[ri]))}</dt>
                <dd className="m-0 text-[var(--color-text-muted)]">{String(t(row))}</dd>
              </div>
            ))}
          </dl>
        </motion.div>
      ))}
    </div>
  );
}

export function BuiltBoard() {
  const t = useT();
  const parts = [
    ['trainAnat1', 'trainAnat1Sub'],
    ['trainAnat2', 'trainAnat2Sub'],
    ['trainAnat3', 'trainAnat3Sub'],
    ['trainAnat4', 'trainAnat4Sub'],
  ] as const;
  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-[var(--space-xl)] items-start">
      <div className="mx-auto w-full max-w-[320px]">
        <StationFrame src="./mta/screens/station-board.jpg" alt="The built station board for Court Sq–23 St on the G line" />
      </div>
      <ol className="m-0 list-none p-0 md:sticky md:top-[18vh]">
        {parts.map(([head, sub], i) => (
          <motion.li
            key={head}
            className="border-t border-black/10 py-[var(--space-md)]"
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.45, delay: i * 0.1, ease }}
          >
            <Bullet label={i + 1} color={lineFor(i)} size={24} className="mb-[var(--space-sm)]" />
            <p className="text-[1.1rem] font-bold leading-snug mb-[2px]">{String(t(head))}</p>
            <p className="text-[0.95rem] text-[var(--color-text-muted)] leading-relaxed">{String(t(sub))}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

export function PhoneScreens() {
  const t = useT();
  const screens = [
    ['phone-arrivals', 'trainPhoneQ1', 'trainPhoneQ1Sub'],
    ['phone-finder', 'trainPhoneQ2', 'trainPhoneQ2Sub'],
    ['phone-gmap', 'trainPhoneQ3', 'trainPhoneQ3Sub'],
  ] as const;
  return (
    <div className="-mx-[var(--space-md)] flex snap-x snap-mandatory gap-[var(--space-lg)] overflow-x-auto px-[var(--space-md)] pb-[var(--space-sm)] pt-[6px] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
      {screens.map(([img, q, sub], i) => (
        <motion.figure
          key={img}
          className="m-0 w-[44vw] max-w-[220px] shrink-0 snap-start md:w-auto md:max-w-none"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: i * 0.09, ease }}
        >
          <PhoneFrame src={`./mta/screens/${img}.jpg`} alt={String(t(q))} />
          <figcaption className="mt-[var(--space-md)]">
            <Bullet label={i + 1} color={lineFor(i)} size={24} className="mb-[var(--space-sm)]" />
            <p className="text-[1.05rem] font-bold leading-snug mb-[2px]">{String(t(q))}</p>
            <p className="text-[0.9rem] text-[var(--color-text-muted)] leading-snug">{String(t(sub))}</p>
          </figcaption>
        </motion.figure>
      ))}
    </div>
  );
}

export function CrowdBand() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, 173, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setCount(Math.round(v)) });
    return () => controls.stop();
  }, [inView]);

  return (
    <div ref={ref} className="relative">
      <div className="relative z-[1] md:max-w-[58%]">
        <Sign as="p" bullets={[{ label: '!', color: { bg: levels[2].color, fg: '#fff' } }]} className="mb-[var(--space-md)]">{String(t('trainCrowdLabel'))}</Sign>
        <p className="m-0 font-bold leading-[1.02] tracking-tight" style={{ fontSize: 'clamp(2rem, 4.6vw, 3.9rem)', textShadow: '0 0 18px var(--color-bg), 0 0 6px var(--color-bg)' }}>
          {String(t('trainCrowdHead'))}
        </p>
      </div>

      <div className="relative -mt-[clamp(0.5rem,7vw,6.5rem)]">
        <motion.img
          src="./mta/crowd.jpg"
          alt="A crowd of commuters seen from behind, sparse on the left and packed shoulder to shoulder on the right"
          loading="lazy"
          className="block w-full select-none"
          initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }}
          animate={inView ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 } : undefined}
          transition={{ duration: 1.8, ease: [0.4, 0, 0.2, 1] }}
        />
        <motion.div
          className="absolute bottom-[6%] right-[2.5%] text-right"
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6, delay: 0.5, ease }}
        >
          <p className="m-0 font-bold leading-[0.85] tracking-tight tabular-nums" style={{ fontSize: 'clamp(2.8rem, 10vw, 8.5rem)', color: levels[2].color }}>{count}</p>
          <p className="m-0 ml-auto mt-[var(--space-xs)] hidden max-w-[20rem] text-[0.9rem] leading-snug text-white/85 md:block">{String(t('trainCrowdCountSub'))}</p>
        </motion.div>
      </div>

      <div className="relative" role="img" aria-label={String(t('trainCrowdMeter'))}>
        <div className="h-[10px]" style={{ background: `linear-gradient(90deg, ${levels[0].color}, ${levels[1].color} 50%, ${levels[2].color})` }} />
        <motion.span
          className="absolute top-[12px] block h-0 w-0 -translate-x-1/2 border-x-[7px] border-b-[10px] border-x-transparent"
          style={{ borderBottomColor: '#111' }}
          initial={{ left: '0%' }}
          animate={inView ? { left: '94%' } : undefined}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden
        />
      </div>
      <div className="mt-[var(--space-md)] grid grid-cols-3 text-[0.85rem] font-bold" aria-hidden>
        {levels.map((l, i) => (
          <span key={l.word} style={{ color: l.color }} className={i === 0 ? 'text-left' : i === 1 ? 'text-center' : 'text-right'}>{String(t(l.word))}</span>
        ))}
      </div>
      <p className="m-0 mt-[var(--space-sm)] text-right text-[0.85rem] leading-snug text-[var(--color-text-muted)] md:hidden">
        <span className="font-bold tabular-nums" style={{ color: levels[2].color }}>{count}</span> {String(t('trainCrowdCountSub'))}
      </p>
    </div>
  );
}

type RideSlide = { img: string; alt: string; kind: 'station' | 'phone' | 'photo' | 'wide'; head: TranslationKey; sub: TranslationKey };

const rideSlides: RideSlide[] = [
  { img: './mta/screens/station-board.jpg', alt: 'The built station board for Court Sq–23 St on the G line', kind: 'station', head: 'trainVerStation', sub: 'trainVerStationSub' },
  { img: './mta/two-screens.jpg', alt: 'Two portrait boards on a tiled station wall', kind: 'photo', head: 'trainBoardTwo', sub: 'trainBoardTwoCap' },
  { img: './mta/screens/phone-arrivals.jpg', alt: 'Live arrivals for the G line on a phone', kind: 'phone', head: 'trainPhoneQ1', sub: 'trainPhoneQ1Sub' },
  { img: './mta/screens/phone-finder.jpg', alt: 'Station finder routes from Times Square to Grand Central', kind: 'phone', head: 'trainPhoneQ2', sub: 'trainPhoneQ2Sub' },
  { img: './mta/screens/phone-gmap.jpg', alt: 'Vertical G line map with crowd icons at each stop', kind: 'phone', head: 'trainPhoneQ3', sub: 'trainPhoneQ3Sub' },
  { img: './mta/screens/station-gline.jpg', alt: 'Horizontal G line route map with crowd icons at each stop', kind: 'wide', head: 'trainPhoneWide', sub: 'trainPhoneWideSub' },
];

function RideVisual({ slide }: { slide: RideSlide }) {
  if (slide.kind === 'station') {
    return (
      <div className="w-[min(220px,19vh)] md:w-[min(300px,26vh)]">
        <StationFrame src={slide.img} alt={slide.alt} />
      </div>
    );
  }
  if (slide.kind === 'phone') {
    return <PhoneFrame src={slide.img} alt={slide.alt} className="h-full w-full" />;
  }
  if (slide.kind === 'wide') {
    return (
      <div className="w-full overflow-hidden rounded-2xl bg-black" style={{ boxShadow: '0 0 0 6px #1B1B22, 0 30px 60px -30px rgb(0 0 0 / 0.6)' }}>
        <img src={slide.img} alt={slide.alt} className="block w-full" />
      </div>
    );
  }
  return <img src={slide.img} alt={slide.alt} className="block max-h-[46vh] w-auto max-w-full rounded-xl shadow-2xl md:max-h-[64vh]" />;
}

export function RideTimeline() {
  const t = useT();
  const isPhone = useIsPhone();
  const ref = useRef<HTMLDivElement>(null);
  const count = rideSlides.length + 1;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [step, setStep] = useState(0);
  const [local, setLocal] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const idx = Math.min(count - 1, Math.floor(v * count));
    setStep(idx);
    setLocal(v * count - idx);
  });

  const heroStep = 1 / count;
  const imgY = useTransform(scrollYProgress, [0, heroStep], ['0%', '-6%']);
  const imgX = useTransform(scrollYProgress, [0, heroStep], ['0%', '-4%']);
  const imgOp = useTransform(scrollYProgress, [0, heroStep * 0.6], [1, 0]);
  const txtY = useTransform(scrollYProgress, [0, heroStep * 0.5], ['0%', '-12%']);
  const txtOp = useTransform(scrollYProgress, [0, heroStep * 0.45], [1, 0]);
  const tagY = useTransform(scrollYProgress, [0, heroStep * 0.35], ['0%', '-8%']);
  const tagOp = useTransform(scrollYProgress, [0, heroStep * 0.3], [1, 0]);
  const progress = ((step + local) / (count - 1)) * 100;
  const slide = step > 0 ? rideSlides[step - 1] : null;

  if (isPhone) {
    return (
      <div style={{ fontFamily: MTA_FONT }}>
        <p className="m-0 mt-[var(--space-xl)] text-[1.05rem] leading-relaxed text-[var(--color-text-muted)]">{String(t('trainCrowdHead'))}</p>
        <SwipeDeck
          label="Ride walkthrough"
          slideClass="w-[84%]"
          items={rideSlides.map((s, i) => ({
            key: String(s.head),
            content: (
              <div className="flex flex-col">
                <div className={s.kind === 'phone' ? 'mx-auto h-[min(52svh,440px)]' : 'flex justify-center'} style={s.kind === 'phone' ? { aspectRatio: '390 / 844' } : undefined}>
                  <RideVisual slide={s} />
                </div>
                <div className="mt-[var(--space-md)] flex items-start gap-[var(--space-sm)]">
                  <Bullet label={i + 1} color={lineFor(i)} size={26} />
                  <div className="min-w-0">
                    <p className="m-0 font-bold leading-tight text-[1.1rem]">{String(t(s.head))}</p>
                    <p className="m-0 mt-1 text-[0.95rem] leading-snug text-[var(--color-text-muted)]">{String(t(s.sub))}</p>
                  </div>
                </div>
              </div>
            ),
          }))}
        />
      </div>
    );
  }

  return (
    <div ref={ref} className="relative my-[var(--space-xxxl)] w-screen" style={{ marginLeft: 'calc(50% - 50vw)', height: `${count * 165}vh` }}>
      <div className="sticky top-0 z-10 h-svh overflow-hidden bg-[var(--color-bg)]" style={{ fontFamily: MTA_FONT }}>
        <div className="relative h-svh w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              className="absolute inset-0"
              initial={{ y: '14vh', opacity: 0 }}
              animate={{ y: '0vh', opacity: 1 }}
              exit={{ y: '-14vh', opacity: 0 }}
              transition={{ duration: 0.45, ease }}
            >
              {!slide ? (
                <div className="flex h-svh w-full items-center justify-center px-[var(--space-xl)]">
                  <div className="grid w-full max-w-6xl grid-cols-1 items-center gap-[var(--space-xxl)] md:grid-cols-2">
                    <motion.div style={{ y: imgY, x: imgX, opacity: imgOp }} className="flex justify-center">
                      <img src="./mta/single-screen.jpg" alt="A single portrait arrival board on a subway platform" className="rounded-xl" style={{ maxHeight: '60vh', width: 'auto', maxWidth: '100%', filter: 'drop-shadow(0 32px 64px rgba(0,0,0,0.18))' }} />
                    </motion.div>
                    <div className="flex flex-col gap-[var(--space-lg)]">
                      <motion.div style={{ y: tagY, opacity: tagOp }} className="flex flex-wrap gap-[var(--space-sm)]">
                        {(['trainVerStation', 'trainVerPhone'] as const).map((k, i) => (
                          <span key={k} className="inline-flex items-center gap-[8px] rounded-[3px] bg-[#111] px-[10px] py-[6px] text-[0.85rem] font-bold text-white">
                            <Bullet label={i + 1} color={lineFor(i)} diamond size={20} />
                            {String(t(k))}
                          </span>
                        ))}
                      </motion.div>
                      <motion.h2 style={{ y: txtY, opacity: txtOp, fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)' }} className="m-0 font-bold leading-[1.05] tracking-tight">
                        {String(t('trainVersionsLabel'))}
                        <br />
                        <span style={{ color: '#00933C' }}>{String(t('trainStatement3'))}</span>
                      </motion.h2>
                      <motion.p style={{ y: txtY, opacity: txtOp }} className="m-0 max-w-md text-[1.1rem] leading-relaxed text-[var(--color-text-muted)]">
                        {String(t('trainCrowdHead'))}
                      </motion.p>
                      <motion.p style={{ y: txtY, opacity: txtOp }} className="type-caption m-0 text-[var(--color-text-muted)]">
                        {String(t('trainScrollHint'))}
                      </motion.p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-svh w-full items-center justify-center px-[var(--space-xl)] pb-[10rem] pt-[var(--space-xxl)]">
                  <div className={`grid w-full items-center gap-[var(--space-xl)] ${slide.kind === 'wide' ? 'max-w-6xl grid-cols-1' : 'max-w-5xl grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)] md:gap-[var(--space-xxl)]'}`}>
                    <div className={slide.kind === 'phone' ? 'mx-auto h-[min(46vh,420px)] md:h-[min(64vh,640px)]' : 'flex justify-center'} style={slide.kind === 'phone' ? { aspectRatio: '390 / 844' } : undefined}>
                      <RideVisual slide={slide} />
                    </div>
                    <div className="max-w-md">
                      <Bullet label={step + 1} color={lineFor(step)} size={34} className="mb-[var(--space-md)]" />
                      <p className="m-0 mb-[var(--space-xs)] font-bold leading-tight tracking-tight" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.4rem)' }}>{String(t(slide.head))}</p>
                      <p className="m-0 text-[1.05rem] leading-relaxed text-[var(--color-text-muted)]">{String(t(slide.sub))}</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute bottom-[64px] left-0 right-0 z-20 px-[var(--space-lg)] pb-[max(1.25rem,env(safe-area-inset-bottom))]" aria-hidden>
            <div className="mx-auto flex max-w-5xl flex-col gap-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[0.8rem] font-bold tracking-[0.08em] text-[var(--color-text-muted)]">
                  {String(t('trainStopLabel'))} {step + 1} / {count}
                </span>
                <span className="type-caption tabular-nums text-[var(--color-text-muted)]">{Math.round(progress)}%</span>
              </div>
              <div className="relative h-[18px]">
                <div className="absolute left-[9px] right-[9px] top-[6px] h-[6px] rounded-full bg-black/10" />
                <div className="absolute left-[9px] top-[6px] h-[6px] rounded-full transition-[width] duration-75 ease-out" style={{ width: `calc((100% - 18px) * ${progress / 100})`, background: lines.G.bg }} />
                {Array.from({ length: count }, (_, i) => (
                  <span
                    key={i}
                    className="absolute top-0 h-[18px] w-[18px] rounded-full transition-[transform,background-color] duration-200"
                    style={{
                      left: `calc((100% - 18px) * ${i / (count - 1)})`,
                      background: '#fff',
                      border: `4px solid ${i <= step ? '#111' : 'rgb(0 0 0 / 0.25)'}`,
                      boxShadow: i === step ? 'inset 0 0 0 3px #111' : undefined,
                      transform: i === step ? 'scale(1.25)' : 'scale(1)',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
