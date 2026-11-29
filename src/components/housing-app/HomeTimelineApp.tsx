import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useLowPower } from '../../lib/device';

/* A coded version of the HomeTimeline Figma prototype (Student-Housing_TimelineV2),
   with real app behavior: state that sticks, push/pop screens, animated progress. */

const C = {
  bg: '#F7F5F0',
  card: '#FFFFFF',
  ink: '#1F1F1F',
  sub: '#8E8D88',
  line: '#E3E0D8',
  slate: '#5D7E82',
  coral: '#D7776A',
  dark: '#1F1F1F',
};
const font = '-apple-system, "SF Pro Text", Inter, system-ui, sans-serif';
const push = { type: 'spring', stiffness: 380, damping: 38 } as const;
const press = { scale: 0.96 };

/* ── Icons ─────────────────────────────────── */
type IconName = 'house' | 'plane' | 'snow' | 'box' | 'pin' | 'people' | 'compass' | 'user' | 'calendar' | 'check' | 'thumb' | 'trend' | 'back' | 'save' | 'chev' | 'dollar' | 'list';
function Icon({ name, size = 20, stroke = 1.7 }: { name: IconName; size?: number; stroke?: number }) {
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
  }[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {p}
    </svg>
  );
}

export function HomeTimelineIcon() {
  return (
    <span className="flex h-full w-full items-center justify-center" style={{ background: '#8FA3A4', color: '#fff' }}>
      <Icon name="house" size={50} stroke={1.6} />
    </span>
  );
}

/* ── Data (copy from the Figma file) ───────── */
type Task = { id: string; title: string; critical?: boolean; done: boolean };
const initialTasks: Task[] = [
  { id: 't1', title: 'Find temporary housing for first 6 weeks', critical: true, done: false },
  { id: 't2', title: 'Open a US bank account', critical: true, done: false },
  { id: 't3', title: 'Get a local phone number', done: false },
  { id: 't4', title: 'Explore neighborhoods near campus', done: false },
];

type Phase = { key: string; name: string; short: string; desc: string; color: string; icon: IconName; start: number; end: number };
const initialPhases: Phase[] = [
  { key: 'landing', name: 'Phase 1: Landing', short: 'A New Start', desc: 'First weeks arrival period', color: C.slate, icon: 'plane', start: 1, end: 6 },
  { key: 'winter', name: 'Phase 2: Winter Break', short: 'Winter Break', desc: 'Short-term sublet planning', color: C.coral, icon: 'snow', start: 14, end: 18 },
  { key: 'summer', name: 'Phase 3: Summer Planning', short: 'Summer', desc: 'Long-term housing decisions', color: C.dark, icon: 'box', start: 24, end: 28 },
];

type Post = { id: string; tag: 'Landing' | 'Sublet' | 'Long-term'; meta: string; title: string; place: string; body: string; tip?: string; likes: number };
const initialPosts: Post[] = [
  {
    id: 'p1', tag: 'Landing', meta: 'Columbia • 2023', title: 'Perfect landing spot for NYC newbies', place: 'West Harlem Hostel',
    body: 'Stayed here my first 6 weeks and it was exactly what I needed. Close to campus, met other international students, and gave me time to apartment hunt without pressure.',
    tip: 'Use the first week to explore neighborhoods before committing to long-term lease', likes: 89,
  },
  {
    id: 'p2', tag: 'Sublet', meta: 'NYU • 2022', title: 'Subletting saved me $2,400 this summer', place: 'Summer sublet in East Village',
    body: 'I went home for summer break and sublet my room. Posted 4 weeks early on the Facebook group and got 8 inquiries. Made sure to use the lease template from housing office.',
    tip: 'Start posting 6-8 weeks before break. Video call potential subletters to vet them', likes: 156,
  },
  {
    id: 'p3', tag: 'Long-term', meta: 'Columbia • 2023', title: 'Learned the hard way about commute time', place: 'Murray Hill Studio',
    body: 'Rent was $400 cheaper than near campus, but I spend 2 hours daily commuting. Calculate the true cost before signing!',
    tip: 'Visit during rush hour to test the commute.', likes: 47,
  },
];
const tagColor = { Landing: C.slate, Sublet: C.coral, 'Long-term': C.dark } as const;

/* ── Small parts ───────────────────────────── */
function Screen({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`absolute inset-0 overflow-y-auto overflow-x-hidden ${className}`}
      style={{ background: C.bg, scrollbarWidth: 'none', paddingTop: 'var(--app-top, 54px)', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}
    >
      {children}
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : press}
      className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full border-0 text-[15px] font-medium text-white transition-colors"
      style={{ background: disabled ? '#C9C7C2' : C.dark }}
    >
      {children}
    </motion.button>
  );
}

function Avatar() {
  return (
    <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full text-white" style={{ background: C.slate }}>
      <Icon name="user" size={18} />
    </span>
  );
}

/* Fixed-seed scatter so renders stay pure. */
const rand = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

function Confetti() {
  const lowPower = useLowPower();
  const pieces = useMemo(
    () =>
      Array.from({ length: lowPower ? 14 : 40 }, (_, i) => ({
        i,
        x: (rand(i, 1) - 0.5) * 340,
        y: 200 + rand(i, 2) * 360,
        r: rand(i, 3) * 540 - 270,
        s: 6 + rand(i, 4) * 7,
        up: 140 + rand(i, 6) * 80,
        c: [C.coral, C.slate, '#F2C94C', '#E8A0B4', '#7FC8C0'][i % 5],
        d: rand(i, 5) * 0.15,
        round: i % 3 === 0,
      })),
    [lowPower],
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-[38%] z-10">
      {pieces.map((p) => (
        <motion.span
          key={p.i}
          className="absolute block"
          style={{ width: p.s, height: p.s, background: p.c, borderRadius: p.round ? 99 : 2 }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: p.x, y: [0, -p.up, p.y], rotate: p.r, opacity: [1, 1, 0] }}
          transition={{ duration: 1.6, delay: p.d, ease: [0.2, 0.7, 0.4, 1] }}
        />
      ))}
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 11;
  const len = 2 * Math.PI * r;
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <circle cx="14" cy="14" r={r} fill="none" stroke={C.line} strokeWidth="2.5" />
      <motion.circle
        cx="14" cy="14" r={r} fill="none" stroke={C.slate} strokeWidth="2.5" strokeLinecap="round"
        strokeDasharray={len}
        initial={false}
        animate={{ strokeDashoffset: len * (1 - value) }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        transform="rotate(-90 14 14)"
      />
    </svg>
  );
}

function CountUp({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => `${Math.round(v)}%`);
  useEffect(() => {
    const a = animate(mv, value, { duration: 0.6, ease: 'easeOut' });
    return () => a.stop();
  }, [mv, value]);
  return <motion.span>{text}</motion.span>;
}

/* ── Screens ───────────────────────────────── */
function Welcome({ onStart }: { onStart: () => void }) {
  const rows = [
    { c: C.slate, t: 'A New Start (Week 1-6)', d: 'Find short-term housing near campus while you settle in' },
    { c: C.coral, t: 'Break Sublets', d: 'Plan winter/summer sublets to offset rent costs' },
    { c: C.dark, t: 'Move-in (Week 6-32)', d: 'Decide to renew your lease or find a new place' },
  ];
  const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };
  return (
    <Screen className="flex flex-col px-[22px]">
      <motion.div className="flex min-h-full flex-1 flex-col justify-center pb-[var(--app-bottom,26px)]" initial="hidden" animate="show" transition={{ staggerChildren: 0.08, delayChildren: 0.15 }}>
        <motion.div variants={item} className="mx-auto flex h-[64px] w-[64px] items-center justify-center rounded-[14px] text-white" style={{ background: '#8FA3A4' }}>
          <Icon name="house" size={36} />
        </motion.div>
        <motion.p variants={item} className="m-0 mt-[18px] text-center text-[22px] tracking-[-0.01em]" style={{ color: C.ink }}>HomeTimeline</motion.p>
        <motion.p variants={item} className="m-0 mt-[10px] text-center text-[13px]" style={{ color: C.sub }}>Your trustful housing guide for international students</motion.p>
        <motion.div variants={item} className="mt-[40px] rounded-[16px] border px-[18px] py-[18px]" style={{ background: C.card, borderColor: '#CFCCC4' }}>
          <p className="m-0 mb-[14px] text-[10px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>Your journey in 3 phases</p>
          {rows.map((r, i) => (
            <motion.div key={r.t} className="flex gap-[14px] py-[9px]" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 + i * 0.1 }}>
              <span className="mt-[2px] h-[22px] w-[22px] shrink-0 rounded-full" style={{ background: r.c }} />
              <span>
                <span className="block text-[14px] font-medium" style={{ color: C.ink }}>{r.t}</span>
                <span className="mt-[3px] block text-[12px] leading-[1.4]" style={{ color: C.sub }}>{r.d}</span>
              </span>
            </motion.div>
          ))}
        </motion.div>
        <motion.div variants={item} className="mt-[36px]">
          <PrimaryButton onClick={onStart}>
            Get started <Icon name="chev" size={16} />
          </PrimaryButton>
        </motion.div>
      </motion.div>
    </Screen>
  );
}

function DateField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="mt-[18px] block">
      <span className="mb-[8px] block text-[10px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>{label}</span>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-[48px] w-full rounded-[12px] border bg-white px-[14px] text-[16px] outline-none transition-shadow focus:shadow-[0_0_0_3px_rgba(93,126,130,0.25)]"
        style={{ borderColor: '#BDBAB2', color: C.ink, fontFamily: font }}
      />
    </label>
  );
}

function Dates({ start, end, setStart, setEnd, onBack, onNext }: { start: string; end: string; setStart: (v: string) => void; setEnd: (v: string) => void; onBack: () => void; onNext: () => void }) {
  const ready = Boolean(start && end && end > start);
  return (
    <Screen className="px-[22px]">
      <div className="mx-auto mt-[90px] flex w-fit" style={{ color: C.sub }}>
        <Icon name="calendar" size={34} stroke={1.4} />
      </div>
      <p className="m-0 mt-[16px] text-center text-[22px] tracking-[-0.01em]" style={{ color: C.ink }}>When does your program start?</p>
      <p className="m-0 mt-[10px] text-center text-[13px]" style={{ color: C.sub }}>We&rsquo;ll map out your entire year</p>
      <DateField label="Semester start date" value={start} onChange={setStart} />
      <DateField label="Semester end date" value={end} onChange={setEnd} />
      <div className="mt-[24px]">
        <PrimaryButton onClick={onNext} disabled={!ready}>Continue</PrimaryButton>
      </div>
      <button type="button" onClick={onBack} className="mx-auto mt-[16px] block border-0 bg-transparent text-[13px]" style={{ color: C.sub }}>Back</button>
    </Screen>
  );
}

function PhaseStepper({ phases }: { phases: Phase[] }) {
  const [tip, setTip] = useState<string | null>(null);
  useEffect(() => {
    if (!tip) return;
    const id = setTimeout(() => setTip(null), 1800);
    return () => clearTimeout(id);
  }, [tip]);
  return (
    <div className="relative mt-[14px]">
      <div className="absolute left-[16%] right-[16%] top-[15px] h-[2px]" style={{ background: C.line }} />
      <motion.div className="absolute left-[16%] top-[15px] h-[2px]" style={{ background: C.coral }} initial={{ width: 0 }} animate={{ width: '8%' }} transition={{ delay: 0.4, duration: 0.8 }} />
      <div className="relative grid grid-cols-3">
        {phases.map((p, i) => {
          const current = i === 0;
          return (
            <motion.button
              key={p.key}
              type="button"
              whileTap={press}
              onClick={() => setTip(current ? null : p.key)}
              className="relative flex flex-col items-center gap-[7px] border-0 bg-transparent p-0"
            >
              <span
                className="flex h-[32px] w-[32px] items-center justify-center rounded-full border"
                style={current ? { background: C.slate, borderColor: C.slate, color: '#fff' } : { background: C.bg, borderColor: '#BDBAB2', color: C.sub }}
              >
                <Icon name={p.icon} size={15} />
              </span>
              <span className="text-[11px]" style={{ color: current ? C.slate : C.sub, fontWeight: current ? 600 : 400 }}>{p.short}</span>
              <AnimatePresence>
                {tip === p.key && (
                  <motion.span
                    className="absolute -top-[34px] whitespace-nowrap rounded-full px-[10px] py-[5px] text-[11px] text-white"
                    style={{ background: C.dark }}
                    initial={{ opacity: 0, y: 6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4 }}
                  >
                    Starts week {p.start}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <motion.button
      layout
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.985 }}
      className="flex w-full items-start gap-[12px] border-0 border-b bg-transparent px-0 py-[16px] text-left"
      style={{ borderColor: '#BDBAB2', borderBottomStyle: 'solid', borderBottomWidth: 1 }}
    >
      <motion.span
        className="mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[5px] border-[1.6px]"
        animate={{ background: task.done ? C.slate : 'rgba(0,0,0,0)', borderColor: task.done ? C.slate : '#2A2A2A' }}
        transition={{ duration: 0.2 }}
      >
        <AnimatePresence>
          {task.done && (
            <motion.svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.05 }} />
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.span>
      <span className="min-w-0 flex-1">
        <motion.span
          className="block text-[15px]"
          style={{ textDecorationLine: 'line-through', textDecorationThickness: '1.2px' }}
          initial={false}
          animate={{ color: task.done ? C.sub : C.ink, textDecorationColor: task.done ? C.sub : 'rgba(142,141,136,0)' }}
          transition={{ duration: 0.3 }}
        >
          {task.title}
        </motion.span>
        <AnimatePresence mode="wait" initial={false}>
          {task.done ? (
            <motion.span key="d" className="mt-[6px] block text-[11px]" style={{ color: C.slate }} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              ✓ Completed
            </motion.span>
          ) : task.critical ? (
            <motion.span key="c" className="mt-[6px] block text-[11px]" style={{ color: C.coral }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Critical
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}

function Now({ tasks, setTasks, phases, onTimeline }: { tasks: Task[]; setTasks: (fn: (t: Task[]) => Task[]) => void; phases: Phase[]; onTimeline: () => void }) {
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const done = tasks.filter((t) => t.done).length;
  const landing = phases[0];
  const toggle = (id: string) => {
    navigator.vibrate?.(8); // light haptic where supported
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
    const t = tasks.find((x) => x.id === id);
    if (t && !t.done) setCelebrate(done + 1 === tasks.length ? 'All landing tasks done' : 'Landing task completed');
  };
  return (
    <>
    <Screen className="px-[22px] pb-[120px]">
      <div className="flex justify-end">
        <Avatar />
      </div>
      <div className="-mx-[22px] mt-[8px] border-t" style={{ borderColor: C.line }} />
      <p className="m-0 mt-[14px] flex items-center gap-[6px] text-[10px] font-semibold uppercase tracking-[0.06em]" style={{ color: C.sub }}>
        <span style={{ color: C.coral }}><Icon name="pin" size={13} /></span> New York
      </p>
      <div className="mt-[10px] flex items-center justify-between">
        <p className="m-0 text-[34px] font-bold tracking-[-0.02em]" style={{ color: C.ink }}>Week 1</p>
        <motion.span
          className="flex h-[48px] w-[48px] items-center justify-center rounded-full text-white"
          style={{ background: C.slate }}
          animate={{ rotate: [0, -8, 0], y: [0, -2, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Icon name="plane" size={22} />
        </motion.span>
      </div>
      <div className="mt-[18px] flex items-center justify-between text-[11px]" style={{ color: C.sub }}>
        <span>Week {landing.start}-{landing.end} • 21 weeks remaining</span>
        <motion.button type="button" whileTap={press} onClick={onTimeline} className="flex items-center gap-[2px] border-0 bg-transparent p-0 text-[11px]" style={{ color: C.sub }}>
          Full timeline <Icon name="chev" size={12} />
        </motion.button>
      </div>
      <PhaseStepper phases={phases} />
      <div className="-mx-[0px] mt-[16px] border-t" style={{ borderColor: '#BDBAB2' }} />
      <div className="mt-[16px] flex items-start justify-between">
        <div>
          <p className="m-0 text-[19px]" style={{ color: C.ink }}>Current Tasks</p>
          <p className="m-0 mt-[6px] text-[11px]" style={{ color: C.sub }}>Landing • {done}/{tasks.length} completed</p>
        </div>
        <div className="flex flex-col items-end gap-[4px]">
          <ProgressRing value={done / tasks.length} />
          <span className="text-[11px] font-semibold tabular-nums" style={{ color: C.ink }}>
            <CountUp value={Math.round((done / tasks.length) * 100)} />
          </span>
        </div>
      </div>
      <div className="mt-[6px]">
        {tasks.map((t) => (
          <TaskRow key={t.id} task={t} onToggle={() => toggle(t.id)} />
        ))}
      </div>
    </Screen>

      <AnimatePresence>
        {celebrate && (
          <motion.div className="absolute inset-0 z-20 flex items-center justify-center px-[22px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCelebrate(null)}>
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]" />
            <Confetti />
            <motion.div
              className="relative w-full rounded-[20px] bg-white px-[20px] py-[26px] text-center shadow-[0_20px_50px_rgba(0,0,0,0.15)]"
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            >
              <p className="m-0 text-[21px]" style={{ color: C.ink }}>Nice work!</p>
              <p className="m-0 mt-[10px] text-[13px]" style={{ color: C.ink }}>{celebrate}</p>
              <p className="m-0 mt-[22px] text-[11px]" style={{ color: '#B5B3AE' }}>Tap to continue</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Editor({ start, end, setStart, setEnd, phases, setPhases, onBack }: { start: string; end: string; setStart: (v: string) => void; setEnd: (v: string) => void; phases: Phase[]; setPhases: (p: Phase[]) => void; onBack: (saved: boolean) => void }) {
  const [draft, setDraft] = useState(phases);
  const [s, setS] = useState(start);
  const [e, setE] = useState(end);
  const setWeek = (i: number, field: 'start' | 'end', v: string) => {
    const n = Math.max(1, Math.min(52, Number(v) || 1));
    setDraft((d) => d.map((p, j) => (j === i ? { ...p, [field]: n } : p)));
  };
  const input = 'h-[44px] w-full rounded-[10px] border bg-white px-[12px] text-[16px] outline-none focus:shadow-[0_0_0_3px_rgba(93,126,130,0.25)]';
  return (
    <Screen className="pb-[40px]">
      <div className="sticky top-0 z-10 px-[22px] pb-[14px]" style={{ background: C.bg }}>
        <div className="flex items-center justify-between">
          <motion.button type="button" whileTap={press} onClick={() => onBack(false)} className="border-0 bg-transparent p-1" style={{ color: C.ink }} aria-label="Back">
            <Icon name="back" size={20} />
          </motion.button>
          <motion.button
            type="button"
            whileTap={press}
            onClick={() => {
              setPhases(draft);
              setStart(s);
              setEnd(e);
              onBack(true);
            }}
            className="flex items-center gap-[6px] rounded-full border-0 px-[14px] py-[8px] text-[13px] font-medium text-white"
            style={{ background: C.slate }}
          >
            <Icon name="save" size={15} /> Save
          </motion.button>
        </div>
        <p className="m-0 mt-[14px] text-[22px]" style={{ color: C.ink }}>Timeline Editor</p>
        <p className="m-0 mt-[6px] text-[12px]" style={{ color: C.sub }}>Customize your academic year timeline</p>
      </div>
      <div className="border-t px-[22px]" style={{ borderColor: '#2A2A2A' }}>
        <p className="m-0 mt-[20px] flex items-center gap-[8px] text-[10px] font-semibold uppercase tracking-[0.06em]" style={{ color: C.sub }}>
          <Icon name="calendar" size={14} /> Academic year
        </p>
        <label className="mt-[16px] block text-[12px]" style={{ color: C.ink }}>
          Semester Start Date
          <input type="date" value={s} onChange={(ev) => setS(ev.target.value)} className={`${input} mt-[8px]`} style={{ borderColor: '#BDBAB2', fontFamily: font }} />
        </label>
        <label className="mt-[14px] block text-[12px]" style={{ color: C.ink }}>
          Semester End Date
          <input type="date" value={e} onChange={(ev) => setE(ev.target.value)} className={`${input} mt-[8px]`} style={{ borderColor: '#BDBAB2', fontFamily: font }} />
        </label>
        <div className="my-[24px] border-t" style={{ borderColor: C.line }} />
        {draft.map((p, i) => (
          <motion.div key={p.key} className="mb-[22px]" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }}>
            <div className="flex items-start gap-[12px]">
              <span className="mt-[2px] h-[22px] w-[22px] shrink-0 rounded-full" style={{ background: p.color }} />
              <div>
                <p className="m-0 text-[15px]" style={{ color: C.ink }}>{p.name}</p>
                <p className="m-0 mt-[4px] text-[11px]" style={{ color: C.sub }}>{p.desc}</p>
              </div>
            </div>
            <div className="mt-[12px] grid grid-cols-2 gap-[10px]">
              {(['start', 'end'] as const).map((f) => (
                <label key={f} className="block text-[11px]" style={{ color: C.sub }}>
                  {f === 'start' ? 'Start Week' : 'End Week'}
                  <input type="number" inputMode="numeric" min={1} max={52} value={p[f]} onChange={(ev) => setWeek(i, f, ev.target.value)} className={`${input} mt-[6px]`} style={{ borderColor: '#8E8D88', color: C.ink, fontFamily: font }} />
                </label>
              ))}
            </div>
          </motion.div>
        ))}
        <p className="m-0 mt-[8px] border-l-2 pl-[12px] text-[11px] leading-[1.5]" style={{ borderColor: C.line, color: C.sub }}>
          Adjust your academic year dates and phase timing to match your university&rsquo;s calendar. Changes will update your timeline and task scheduling.
        </p>
      </div>
    </Screen>
  );
}

function Community({ posts, setPosts }: { posts: Post[]; setPosts: (fn: (p: Post[]) => Post[]) => void }) {
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [sheet, setSheet] = useState(false);
  const [draft, setDraft] = useState('');
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const [first, ...rest] = text.split(/(?<=[.!?])\s+/);
    setPosts((p) => [{ id: `u${Date.now()}`, tag: 'Landing', meta: 'You • now', title: first.slice(0, 60), place: 'Shared from HomeTimeline', body: rest.join(' ') || first, likes: 0 }, ...p]);
    setDraft('');
    setSheet(false);
  };
  return (
    <>
      <Screen className="pb-[150px]">
        <div className="flex items-center justify-between px-[22px] pb-[12px]">
          <div>
            <p className="m-0 text-[20px]" style={{ color: C.ink }}>Community</p>
            <p className="m-0 mt-[4px] text-[11px]" style={{ color: C.sub }}>Real experiences from students</p>
          </div>
          <Avatar />
        </div>
        <div className="border-t" style={{ borderColor: '#2A2A2A' }} />
        <AnimatePresence initial={false}>
          {posts.map((p) => (
            <motion.article
              key={p.id}
              layout
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              className="overflow-hidden px-[22px]"
            >
              <div className="border-b py-[22px]" style={{ borderColor: '#2A2A2A' }}>
                <div className="flex items-center justify-between">
                  <span className="rounded-[4px] px-[8px] py-[5px] text-[9px] font-semibold text-white" style={{ background: tagColor[p.tag] }}>{p.tag}</span>
                  <span className="text-[9px]" style={{ color: C.sub }}>{p.meta}</span>
                </div>
                <p className="m-0 mt-[14px] text-[16px]" style={{ color: C.ink }}>{p.title}</p>
                <p className="m-0 mt-[5px] text-[10px]" style={{ color: C.sub }}>{p.place}</p>
                <p className="m-0 mt-[14px] text-[12.5px] leading-[1.6]" style={{ color: '#55544F' }}>{p.body}</p>
                {p.tip && (
                  <div className="mt-[14px] border-l-2 pl-[10px]" style={{ borderColor: C.slate }}>
                    <p className="m-0 text-[8px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>💡 Tip</p>
                    <p className="m-0 mt-[4px] text-[11px] leading-[1.5]" style={{ color: '#55544F' }}>{p.tip}</p>
                  </div>
                )}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setLiked((l) => ({ ...l, [p.id]: !l[p.id] }))}
                  className="mt-[16px] flex items-center gap-[6px] border-0 bg-transparent p-0 text-[11px]"
                  style={{ color: liked[p.id] ? C.coral : C.sub }}
                  aria-pressed={!!liked[p.id]}
                >
                  <motion.span animate={liked[p.id] ? { scale: [1, 1.35, 1], rotate: [0, -12, 0] } : { scale: 1 }} transition={{ duration: 0.35 }}>
                    <Icon name="thumb" size={14} />
                  </motion.span>
                  <span className="tabular-nums">{p.likes + (liked[p.id] ? 1 : 0)}</span>
                </motion.button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </Screen>
      <motion.button
        type="button"
        whileTap={press}
        onClick={() => setSheet(true)}
        className="absolute left-[22px] right-[22px] z-10 flex h-[48px] items-center justify-center gap-[8px] rounded-full border-0 text-[13px] text-white shadow-[0_10px_24px_rgba(0,0,0,0.2)]"
        style={{ background: C.dark, bottom: 'calc(78px + var(--app-bottom, 26px))' }}
      >
        <Icon name="trend" size={16} /> Share your experience
      </motion.button>
      <AnimatePresence>
        {sheet && (
          <>
            <motion.div className="absolute inset-0 z-30 bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div
              className="absolute inset-x-0 bottom-0 z-40 rounded-t-[22px] bg-white px-[22px] pt-[10px]"
              style={{ paddingBottom: 'calc(14px + var(--app-bottom, 26px))' }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={push}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => info.offset.y > 80 && setSheet(false)}
            >
              <div className="mx-auto h-[5px] w-[38px] rounded-full bg-black/15" />
              <p className="m-0 mt-[16px] text-[17px] font-semibold" style={{ color: C.ink }}>Share your experience</p>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Where did you stay, and what would you tell a new student?"
                rows={4}
                className="mt-[14px] w-full resize-none rounded-[12px] border p-[12px] text-[16px] outline-none focus:shadow-[0_0_0_3px_rgba(93,126,130,0.25)]"
                style={{ borderColor: C.line, fontFamily: font, color: C.ink }}
              />
              <div className="mt-[14px]">
                <PrimaryButton onClick={send} disabled={!draft.trim()}>Post</PrimaryButton>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function Explore({ phases, onLanding }: { phases: Phase[]; onLanding: () => void }) {
  const total = 32;
  const cards = [
    { p: phases[0], badge: `Week ${phases[0].start}-${phases[0].end}`, title: 'A New Start', body: 'Your first weeks in a new city. Find temporary housing near campus while you settle in and complete essential tasks.', facts: [['pin', '6 housing options near campus'], ['list', 'Essential tasks: Bank account, phone number, explore neighborhoods'], ['dollar', 'Budget: $180-450/week']] as [IconName, string][], link: 'Explore Landing phase' },
    { p: phases[1], badge: 'Winter + Summer', title: 'Break Sublets', body: 'Going home for winter or summer? Sublet your room to offset rent costs.', facts: [] as [IconName, string][] },
    { p: phases[2], badge: `Week 6-${total}`, title: 'Move-in', body: 'Decide to renew your lease or find a new place.', facts: [] as [IconName, string][] },
  ];
  return (
    <Screen className="pb-[120px]">
      <div className="flex items-center justify-between px-[22px] pb-[12px]">
        <p className="m-0 text-[20px]" style={{ color: C.ink }}>Explore</p>
        <Avatar />
      </div>
      <div className="border-t px-[22px]" style={{ borderColor: '#2A2A2A' }}>
        <p className="m-0 mt-[18px] text-[8.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: C.sub }}>Academic year timeline</p>
        <div className="relative mt-[10px] h-[5px] rounded-full" style={{ background: C.dark }}>
          {phases.slice(0, 2).map((p, i) => (
            <motion.span
              key={p.key}
              className="absolute top-0 h-full rounded-full"
              style={{ left: `${((p.start - 1) / total) * 100}%`, background: p.color }}
              initial={{ width: 0 }}
              animate={{ width: `${((p.end - p.start + 1) / total) * 100}%` }}
              transition={{ delay: 0.2 + i * 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
          <motion.span className="absolute -top-[3px] left-0 h-[11px] w-[11px] rounded-full border-2 border-white" style={{ background: C.coral }} animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 1.8, repeat: Infinity }} />
        </div>
        <div className="mt-[8px] flex justify-between text-[9px]" style={{ color: C.sub }}>
          <span>Week 1</span>
          <span>Week {total}</span>
        </div>
        {cards.map((c, i) => (
          <motion.section key={c.title} className="border-b py-[24px]" style={{ borderColor: C.line }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08 }}>
            <div className="flex items-center gap-[8px]">
              <span className="h-[18px] w-[18px] rounded-full" style={{ background: c.p.color }} />
              <span className="rounded-full px-[10px] py-[6px] text-[8.5px] font-semibold uppercase text-white" style={{ background: c.p.color }}>{c.badge}</span>
            </div>
            <div className="mt-[12px] flex items-start justify-between gap-[12px]">
              <div className="min-w-0">
                <p className="m-0 text-[20px]" style={{ color: C.ink }}>{c.title}</p>
                <p className="m-0 mt-[8px] text-[12.5px] leading-[1.55]" style={{ color: '#55544F' }}>{c.body}</p>
              </div>
              <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full text-white" style={{ background: c.p.color }}>
                <Icon name={c.p.icon} size={21} />
              </span>
            </div>
            {c.facts.map(([icon, text]) => (
              <p key={text} className="m-0 mt-[8px] flex items-start gap-[8px] text-[10.5px]" style={{ color: '#55544F' }}>
                <span className="mt-[1px] shrink-0" style={{ color: C.sub }}><Icon name={icon} size={12} /></span>
                {text}
              </p>
            ))}
            {c.link && (
              <motion.button type="button" whileTap={press} onClick={onLanding} className="mt-[14px] flex items-center gap-[4px] border-0 bg-transparent p-0 text-[11px] font-medium" style={{ color: C.slate }}>
                {c.link} <Icon name="chev" size={12} />
              </motion.button>
            )}
          </motion.section>
        ))}
      </div>
    </Screen>
  );
}

type Tab = 'community' | 'now' | 'explore';
function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const items: { key: Tab; label: string; icon: IconName }[] = [
    { key: 'community', label: 'Community', icon: 'people' },
    { key: 'now', label: 'Now', icon: 'pin' },
    { key: 'explore', label: 'Explore', icon: 'compass' },
  ];
  return (
    <div
      className="absolute inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t"
      style={{ height: 'calc(62px + var(--app-bottom, 26px))', paddingBottom: 'var(--app-bottom, 26px)', background: 'rgba(250,249,246,0.92)', borderColor: C.line, backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}
    >
      {items.map((it) => {
        const active = tab === it.key;
        if (it.key === 'now') {
          return (
            <motion.button key={it.key} type="button" whileTap={press} onClick={() => setTab('now')} className="flex flex-col items-center justify-center gap-[4px] border-0 bg-transparent">
              <motion.span className="flex h-[36px] w-[36px] items-center justify-center rounded-full text-white" animate={{ background: active ? C.coral : '#C9C7C2', scale: active ? 1 : 0.92 }}>
                <Icon name="pin" size={18} />
              </motion.span>
              <span className="text-[10px] font-semibold" style={{ color: active ? C.ink : C.sub }}>{it.label}</span>
            </motion.button>
          );
        }
        return (
          <motion.button key={it.key} type="button" whileTap={press} onClick={() => setTab(it.key)} className="flex flex-col items-center justify-center gap-[5px] border-0 bg-transparent pt-[6px]" style={{ color: active ? C.ink : '#B5B3AE' }}>
            <Icon name={it.icon} size={18} />
            <span className="text-[10px]" style={{ fontWeight: active ? 600 : 400 }}>{it.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* ── App ───────────────────────────────────── */
type Route = 'welcome' | 'dates' | 'main' | 'editor';
const order: Route[] = ['welcome', 'dates', 'main', 'editor'];

export default function HomeTimelineApp() {
  const [route, setRoute] = useState<Route>('welcome');
  const [dir, setDir] = useState(1);
  const [tab, setTab] = useState<Tab>('now');
  const [start, setStart] = useState('2025-09-02');
  const [end, setEnd] = useState('2026-05-15');
  const [tasks, setTasks] = useState(initialTasks);
  const [phases, setPhases] = useState(initialPhases);
  const [posts, setPosts] = useState(initialPosts);
  const [toast, setToast] = useState<string | null>(null);
  const [tabDir, setTabDir] = useState(1);

  const go = (r: Route) => {
    setDir(order.indexOf(r) >= order.indexOf(route) ? 1 : -1);
    setRoute(r);
  };
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 1600);
    return () => clearTimeout(id);
  }, [toast]);

  const back = route === 'dates' ? () => go('welcome') : route === 'editor' ? () => go('main') : null;

  const tabs: Tab[] = ['community', 'now', 'explore'];
  const changeTab = (t: Tab) => {
    setTabDir(tabs.indexOf(t) - tabs.indexOf(tab));
    setTab(t);
  };

  const view =
    route === 'welcome' ? (
      <Welcome onStart={() => go('dates')} />
    ) : route === 'dates' ? (
      <Dates start={start} end={end} setStart={setStart} setEnd={setEnd} onBack={() => go('welcome')} onNext={() => go('main')} />
    ) : route === 'editor' ? (
      <Editor
        start={start}
        end={end}
        setStart={setStart}
        setEnd={setEnd}
        phases={phases}
        setPhases={setPhases}
        onBack={(saved) => {
          go('main');
          if (saved) setToast('Timeline saved');
        }}
      />
    ) : (
      <>
        <AnimatePresence initial={false} custom={tabDir}>
          <motion.div
            key={tab}
            className="absolute inset-0"
            custom={tabDir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 24 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -24 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {tab === 'now' && <Now tasks={tasks} setTasks={setTasks} phases={phases} onTimeline={() => go('editor')} />}
            {tab === 'community' && <Community posts={posts} setPosts={setPosts} />}
            {tab === 'explore' && <Explore phases={phases} onLanding={() => changeTab('now')} />}
          </motion.div>
        </AnimatePresence>
        <TabBar tab={tab} setTab={changeTab} />
      </>
    );

  return (
    <div
      className="absolute inset-0 overflow-hidden select-none [&_input]:select-text [&_textarea]:select-text"
      style={{ background: C.bg, fontFamily: font, color: C.ink, WebkitFontSmoothing: 'antialiased', WebkitTapHighlightColor: 'transparent', WebkitTouchCallout: 'none' }}
    >
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={route === 'main' ? 'main' : route}
          className="absolute inset-0"
          custom={dir}
          variants={{
            enter: (d: number) => ({ x: d > 0 ? '100%' : '-28%', opacity: d > 0 ? 1 : 0.6 }),
            center: { x: 0, opacity: 1 },
            exit: (d: number) => ({ x: d > 0 ? '-28%' : '100%', opacity: d > 0 ? 0.6 : 1 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={push}
          style={{ boxShadow: '-12px 0 30px rgba(0,0,0,0.08)', touchAction: back ? 'pan-y' : undefined }}
          /* iOS back swipe on pushed screens */
          drag={back ? 'x' : false}
          dragDirectionLock
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={{ left: 0, right: 0.9 }}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (back && (info.offset.x > 110 || info.velocity.x > 500)) back();
          }}
        >
          {view}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="absolute left-1/2 z-50 flex items-center gap-[8px] rounded-full px-[16px] py-[10px] text-[13px] font-medium text-white shadow-lg"
            style={{ background: C.dark, x: '-50%', top: 'calc(var(--app-top, 54px) + 8px)' }}
            initial={{ y: -30, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            <Icon name="check" size={15} stroke={2.4} /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
