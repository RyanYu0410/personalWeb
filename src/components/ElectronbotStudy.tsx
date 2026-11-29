import { useMemo, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';

import { useIsPhone } from '../lib/device';
import SwipeDeck from './SwipeDeck';

const ease = [0.25, 0.1, 0.25, 1] as const;
// Project accent, taken from the deck. Used where other pages use their own accent.
const RED = '#E0472A';
const DEEP = '#B3261E';
const img = (name: string) => `./electronbot/${name}.jpg`;

/* Same section shell as ProjectStudy / PullBackStudy: fade up, small mono title, optional headline. */
function Block({
  title,
  headline,
  className = '',
  children,
}: {
  title: string;
  headline?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.section
      className={`mb-[var(--space-xxxl)] ${className}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.6, ease }}
    >
      <h3 className="type-caption text-[1.1rem] tracking-wider mb-[var(--space-lg)]">{title}</h3>
      {headline && (
        <p className="font-semibold leading-[1.15] tracking-tight max-w-3xl mb-[var(--space-xl)]" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
          {headline}
        </p>
      )}
      {children}
    </motion.section>
  );
}

function Label({ children, tone }: { children: ReactNode; tone?: string }) {
  return (
    <p className="type-caption text-[0.85rem] tracking-wider mb-[var(--space-md)]" style={tone ? { color: tone } : undefined}>
      {children}
    </p>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="self-start inline-flex items-center justify-center min-w-[1.6rem] h-[1.4rem] px-1 rounded-[4px] text-white text-[0.7rem] font-semibold" style={{ background: RED, fontFamily: 'var(--font-mono)' }}>
      {children}
    </span>
  );
}

function Photo({ src, alt, caption, className = '', fit = 'cover', ratio = 'aspect-[4/3]' }: { src: string; alt: string; caption?: ReactNode; className?: string; fit?: 'cover' | 'contain'; ratio?: string }) {
  return (
    <figure className={`m-0 ${className}`}>
      <img src={src} alt={alt} loading="lazy" className={`w-full ${ratio} rounded-xl bg-black/[0.04] ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} />
      {caption && <figcaption className="text-[0.78rem] tracking-wide [font-family:var(--font-mono)] mt-2 text-[var(--color-text-muted)]">{caption}</figcaption>}
    </figure>
  );
}

/* Takeaway card from ProjectStudy: big faded number in the corner. */
function NumberCard({ index, title, children }: { index: number; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="relative rounded-2xl p-[var(--space-md)] overflow-hidden border border-black/12 flex flex-col" style={{ minHeight: '9rem' }}>
      <span className="absolute top-3 right-4 font-bold leading-none pointer-events-none" style={{ fontSize: '3.8rem', color: RED, opacity: 0.12 }}>
        {String(index + 1).padStart(2, '0')}
      </span>
      <p className="text-[1.1rem] font-medium leading-snug relative z-10 pt-[3.2rem] m-0">{title}</p>
      {children && <div className="text-[0.95rem] text-[var(--color-text-muted)] leading-relaxed relative z-10 mt-[var(--space-xs)] flex-1 flex flex-col">{children}</div>}
    </div>
  );
}

/* ---------- content ---------- */

const journey = [
  { n: '01', title: 'On the desk', text: 'ElectronBot by peng-zhihui: a small desk robot with a screen for a face and servos in the head and arms.' },
  { n: '02', title: 'On the shoulder', text: 'A 3D-printed mount moves it onto the shoulder. The robot lifts off, and the strap and rest stay on.' },
  { n: '03', title: 'With another person', text: 'With one robot on each person, a robot can open the conversation.' },
];

const adds = [
  { title: 'Shoulder mount', sub: '3D-printed, held by a strap' },
  { title: 'Two-person EEG comparison', sub: 'Decides the timing' },
  { title: 'Consent rules', sub: 'Both agree, either can cancel' },
];

const decisions = [
  { what: 'When', sub: 'to say hello', who: 'System suggests', basis: 'Both people’s signals look alike for 3 s', person: false },
  { what: 'Whether', sub: 'to say hello', who: 'Each person', basis: 'Consent, can be withdrawn any time', person: true },
  { what: 'What', sub: 'to say', who: 'Each person', basis: 'A line they picked ahead of time', person: true },
];

const moves = [
  { n: '01', title: 'The robot speaks first', observe: 'It says one line, then stops, and the two people take over. To test: whether they keep talking.' },
  { n: '02', title: 'Saying no is an option', observe: 'Without consent, or with a weak signal, the robot shows a waiting face or stops. To test: whether people know they can cancel.' },
  { n: '03', title: 'EEG sets the timing only', observe: 'What the robot says and how it moves comes from each wearer’s own choices. Every consent, event and output is logged.' },
];

type Cell = { text: string; move?: string };
const stages: { name: string; img: string; people: Cell; robot: Cell; host: Cell; evaluate: string; active?: boolean }[] = [
  { name: 'Set up', img: 'story-1', people: { text: 'Each picks a line and says yes', move: '02' }, robot: { text: 'On the shoulder, ready' }, host: { text: 'Connects both signals, records a baseline' }, evaluate: 'Is consent clear?' },
  { name: 'Wait together', img: 'story-2', people: { text: 'See it waiting; can stop' }, robot: { text: 'Shows a waiting face' }, host: { text: 'Checks signal quality, compares the two', move: '03' }, evaluate: 'Can people tell it’s waiting?' },
  { name: 'Signals match', img: 'story-3', people: { text: 'Both still agree' }, robot: { text: 'Gets the chosen line ready', move: '03' }, host: { text: 'Score ≥ 80 for 3 s, checks consent' }, evaluate: 'False triggers?' },
  { name: 'Robot speaks', img: 'story-4', people: { text: 'Hear the line, then talk', move: '01' }, robot: { text: 'Speaks, turns, shows a face' }, host: { text: 'Tells the robot to speak' }, evaluate: 'Does it feel like it speaks for you?', active: true },
  { name: 'Cancel', img: 'story-5', people: { text: 'Either one cancels and it ends', move: '02' }, robot: { text: 'Stops' }, host: { text: 'Resets the timer; pauses if a signal drops' }, evaluate: 'Is cancelling easy?' },
];

const pipeline = [
  { n: '03', title: 'Pairing', lines: ['Same-host receive time', '|tA − tB| ≤ 0.4 s', '20 reference: sets the scale', '12 window: compared to it'] },
  { n: '04', title: 'Feature comparison', lines: ['Theta · alpha · beta', 'relative power + change', '→ 5 features', '→ rolling correlation'], move: '03' },
  { n: '05', title: 'Score', lines: ['S = 100 × max(0, mean r)'] },
];

const forms = [
  { key: 'A', name: 'Flat plate', base: 'form-a-base', robot: 'form-a' },
  { key: 'B', name: 'Curved one-piece', base: 'form-b-base', robot: 'form-b' },
  { key: 'C', name: 'Split rest', base: 'form-c-base', robot: 'form-c', chosen: true },
];

const formRows = [
  { label: 'Fixing', a: 'Uses the original holes', b: 'Robot fixed to the rest', c: 'Original base plus a separate adapter' },
  { label: 'Fit to shoulder', a: 'Needs padding', b: 'Curved base', c: 'Curved rest sits on the body' },
  { label: 'Removal', a: 'Robot and plate come off together', b: 'Have to open it from below', c: 'Robot lifts off; strap and rest stay' },
  { label: 'Cables', a: 'Flat, needs tidying', b: 'Hard to reach for repairs', c: 'Exit through the rear notch' },
];

const parts = [
  { n: '01', src: 'structure-01-base', name: 'Original base', spec: 'Uses the 3 original screw points' },
  { n: '02', src: 'structure-02-adapter', name: 'Adapter plate', spec: '79 × 62 × 5 mm · 2 × M3 · rear notch' },
  { n: '03', src: 'structure-03-rest', name: 'Shoulder rest', spec: '100 × 106 mm · R95 curve · four 25 mm strap slots' },
  { n: '04', src: 'structure-04-check', name: 'Physical check', spec: 'Back port and cable gap on the real print' },
];

const shown = ['Pipeline runs in simulation', 'Two prototypes built and worn', 'Expression clips recorded'];
const notYet = ['Live test with two people', 'Computer-to-robot control link', 'Thresholds calibrated', 'Long-wear comfort'];

const questions = [
  { id: 'RQ1', name: 'Pressure', stage: 'Stage 4', q: 'Does the robot speaking first help people keep talking?' },
  { id: 'RQ2', name: 'Control', stage: 'Stage 1 & 5', q: 'Do people trust that they can decline or cancel?' },
  { id: 'RQ3', name: 'Being spoken for', stage: 'Stage 4', q: 'When does the robot feel like it is speaking for someone?' },
  { id: 'RQ4', name: 'Mistakes', stage: 'Stage 3', q: 'How do false or missed triggers affect trust?' },
];

/* ---------- the gap chart ---------- */

function GapChart() {
  const points = [
    { x: 4, y: 82, label: 'Wearable social coach [3]', sub: 'Analyzes speech, never speaks' },
    { x: 36, y: 46, label: 'Qoobo [2]', sub: 'Tail cushion, moves when touched', thumb: img('ref-qoobo') },
    { x: 4, y: 16, label: 'ElectronBot [1] · original platform', sub: 'Desk robot running scripts', thumb: img('ref-electronbot') },
  ];
  const mono = { fontFamily: 'var(--font-mono)' };
  return (
    <div className="rounded-2xl bg-white border border-black/8 p-[var(--space-md)] grid grid-cols-[auto_1fr] grid-rows-[1fr_auto] gap-x-2 gap-y-1">
      <div className="flex flex-col justify-between items-center text-[0.68rem] text-[var(--color-text-muted)]" style={mono}>
        <span>High</span>
        <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap">Wearer chooses what it says</span>
        <span>Low</span>
      </div>
      <div className="relative min-h-[340px] md:min-h-[380px] border-l border-b border-black/50">
        <div className="absolute left-1/2 top-0 bottom-0 border-l border-dashed border-black/15" />
        <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-black/15" />
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d="M 14 80 C 55 80, 88 70, 93 14" fill="none" stroke={RED} strokeWidth="1.4" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        </svg>
        {points.map((p) => (
          <div key={p.label} className="absolute flex items-center gap-2 w-[46%]" style={{ left: `${p.x}%`, bottom: `${p.y}%`, transform: 'translateY(50%)' }}>
            <span className="w-2 h-2 shrink-0 bg-black/40" />
            {p.thumb && <img src={p.thumb} alt="" className="hidden sm:block w-10 h-10 rounded object-cover shrink-0" />}
            <span className="min-w-0 bg-white/80">
              <span className="block text-[0.75rem] md:text-[0.85rem] font-semibold leading-tight">{p.label}</span>
              <span className="block text-[0.7rem] md:text-[0.78rem] italic text-[var(--color-text-muted)] leading-tight">{p.sub}</span>
            </span>
          </div>
        ))}
        <div className="absolute right-[3%] top-[4%] w-[44%] flex flex-col items-end text-right">
          <span className="flex items-center gap-2 text-[0.8rem] md:text-[0.9rem] font-semibold">
            This project <span className="w-2.5 h-2.5" style={{ background: RED }} />
          </span>
          <span className="text-[0.7rem] md:text-[0.8rem] italic text-[var(--color-text-muted)] leading-tight">Speaks first, after both people agree</span>
        </div>
        <span className="absolute right-[3%] top-[30%] text-[0.65rem] md:text-[0.72rem] font-semibold bg-white px-1" style={{ color: RED, ...mono }}>
          Same hardware
        </span>
      </div>
      <span />
      <div className="flex justify-between text-[0.68rem] text-[var(--color-text-muted)]" style={mono}>
        <span>Person initiates</span>
        <span>Device initiates</span>
      </div>
    </div>
  );
}

/* ---------- score + hysteresis trace ---------- */

function useTrace() {
  return useMemo(() => {
    const dt = 0.25;
    const n = 241; // 60 s
    const s: number[] = [];
    for (let i = 0; i < n; i++) {
      const t = i * dt;
      // A score that flickers around 80, then holds high once around 40 s.
      const g = Math.exp(-((t - 40) ** 2) / 20);
      const v = 64 + 12 * Math.sin(t / 4.2) + 8 * Math.sin(t * 1.7) * (1 - g) + 22 * g;
      s.push(Math.max(0, Math.min(100, v)));
    }
    // naive: fire every time S crosses 80 upward
    const naive: number[] = [];
    for (let i = 1; i < n; i++) if (s[i - 1] < 80 && s[i] >= 80) naive.push(i);
    // designed: enter at 80, hold 3 s, reset only below 65
    const fired: number[] = [];
    let armed = true;
    let held = 0;
    for (let i = 0; i < n; i++) {
      if (!armed) {
        if (s[i] < 65) armed = true;
        continue;
      }
      held = s[i] >= 80 ? held + dt : 0;
      if (held >= 3) {
        fired.push(i);
        armed = false;
        held = 0;
      }
    }
    return { s, dt, naive, fired };
  }, []);
}

function ScoreTrace() {
  const { s, naive, fired } = useTrace();
  const W = 600;
  const H = 200;
  const x = (i: number) => (i / (s.length - 1)) * W;
  const y = (v: number) => H - (v / 100) * H;
  const path = s.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return (
    <figure className="m-0">
      <svg viewBox={`-28 -10 ${W + 40} ${H + 34}`} className="w-full h-auto" role="img" aria-label="Illustrative score trace with an 80 entry line, a 65 reset line, and one greeting fired after a 3 second hold">
        <rect x={0} y={y(100)} width={W} height={y(80) - y(100)} fill={RED} opacity={0.08} />
        <line x1={0} x2={W} y1={y(80)} y2={y(80)} stroke={DEEP} strokeDasharray="4 4" />
        <line x1={0} x2={W} y1={y(65)} y2={y(65)} stroke="#999" strokeDasharray="4 4" />
        <text x={-6} y={y(80) + 4} textAnchor="end" fontSize="11" fill={DEEP} fontFamily="var(--font-mono)">80</text>
        <text x={-6} y={y(65) + 4} textAnchor="end" fontSize="11" fill="#777" fontFamily="var(--font-mono)">65</text>
        <text x={-6} y={y(0) + 4} textAnchor="end" fontSize="11" fill="#777" fontFamily="var(--font-mono)">0</text>
        <line x1={0} x2={W} y1={H} y2={H} stroke="#0003" />
        <path d={path} fill="none" stroke="#1C1C1C" strokeWidth={1.6} strokeLinejoin="round" />
        {naive.map((i) => (
          <circle key={`n${i}`} cx={x(i)} cy={y(80)} r={3.5} fill="#fff" stroke="#999" strokeWidth={1.2} />
        ))}
        {fired.map((i) => (
          <g key={`f${i}`}>
            <line x1={x(i)} x2={x(i)} y1={y(100)} y2={H} stroke={RED} strokeWidth={1.5} />
            <circle cx={x(i)} cy={y(s[i])} r={5} fill={RED} />
            <text x={x(i) + 8} y={y(100) + 12} fontSize="11" fill={RED} fontFamily="var(--font-mono)">DIALOGUE_REQUEST</text>
          </g>
        ))}
        <text x={0} y={H + 20} fontSize="11" fill="#777" fontFamily="var(--font-mono)">0 s</text>
        <text x={W} y={H + 20} fontSize="11" fill="#777" textAnchor="end" fontFamily="var(--font-mono)">60 s</text>
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[0.8rem] text-[var(--color-text-muted)]" style={{ fontFamily: 'var(--font-mono)' }}>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full border border-[#999] bg-white" /> single threshold at 80: {naive.length} triggers
        </span>
        <span className="flex items-center gap-2" style={{ color: RED }}>
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: RED }} /> 80 / 65 + 3 s hold: {fired.length} {fired.length === 1 ? 'trigger' : 'triggers'}
        </span>
        <span>Simulated example.</span>
      </figcaption>
    </figure>
  );
}

/* ---------- pinned frame sequence (same mechanic as ProjectStudy's slide timeline) ---------- */

const assembly = [
  { src: 'assembly-01', step: 'Sort parts', alt: 'Printed parts laid out and sorted' },
  { src: 'assembly-02', step: 'Fit servos and board', alt: 'Servos and board fitted into the parts' },
  { src: 'assembly-03', step: 'Wire, close shell', alt: 'Wiring on the workbench before closing the shell' },
];

const frames = [
  { src: 'expr-01', group: 'Expression', t: '2.2 s', label: 'front pose', tall: true },
  { src: 'expr-02', group: 'Expression', t: '11.1 s', label: 'light change', tall: true },
  { src: 'expr-03', group: 'Expression', t: '33.4 s', label: 'turns aside', tall: true },
  { src: 'pair-01', group: 'Two wearers', t: '2.2 s', label: 'front pose' },
  { src: 'pair-02', group: 'Two wearers', t: '11.1 s', label: 'light change' },
  { src: 'pair-03', group: 'Two wearers', t: '33.4 s', label: 'turns aside' },
  { src: 'pair-04', group: 'Two wearers', t: '33.4 s', label: 'turns aside' },
];

function FrameSequence() {
  const isPhone = useIsPhone();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setStep(Math.min(frames.length - 1, Math.floor(v * frames.length)));
    setProgress(v * 100);
  });
  if (isPhone) {
    return (
      <SwipeDeck
        dark
        label="Expression frames"
        slideClass="w-[78%]"
        items={frames.map((fr) => ({
          key: fr.src,
          content: (
            <img
              src={img(fr.src)}
              alt={`${fr.group}: robot on the shoulder at ${fr.t}, ${fr.label}`}
              loading="lazy"
              decoding="async"
              className="object-cover"
              style={{ aspectRatio: fr.tall ? '3 / 4' : '4 / 3' }}
            />
          ),
          caption: (
            <span className="font-mono text-[0.72rem] tracking-[0.08em] uppercase">
              <span style={{ color: RED }}>{fr.group}</span> · {fr.t} · {fr.label}
            </span>
          ),
        }))}
      />
    );
  }
  return (
    <div ref={ref} className="relative mt-[var(--space-xl)] mb-[var(--space-xxxl)]" style={{ height: `${frames.length * 90}vh` }}>
      <div className="sticky top-4 h-[calc(100svh-5rem)] md:top-[4.5rem] md:h-[calc(100svh-6rem)] rounded-3xl overflow-hidden bg-[#0C0C0C] text-white">
        <div className="h-full w-full flex flex-col items-center justify-center px-[var(--space-lg)] pt-[var(--space-lg)] pb-[5.5rem]">
          <div className="relative w-full h-full">
            {frames.map((fr, i) => (
              <motion.figure
                key={fr.src}
                className="absolute inset-0 m-0 flex flex-col items-center justify-center"
                initial={false}
                animate={{ opacity: i === step ? 1 : 0, y: i === step ? 0 : i < step ? -40 : 40 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                aria-hidden={i !== step}
              >
                <img
                  src={img(fr.src)}
                  alt={`${fr.group}: robot on the shoulder at ${fr.t}, ${fr.label}`}
                  loading="lazy"
                  className="rounded-2xl object-contain min-h-0 shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
                  style={{ maxHeight: 'calc(100svh - 17rem)', maxWidth: fr.tall ? 'min(80vw, 400px)' : '92%' }}
                />
                <figcaption className="mt-[var(--space-md)] flex gap-[var(--space-md)] type-caption">
                  <span style={{ color: RED }}>{fr.group}</span>
                  <span className="text-white/60">{fr.t} · {fr.label}</span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute left-0 right-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] px-[var(--space-lg)]" aria-hidden>
          <div className="mx-auto max-w-[64rem] flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-4">
              <span className="type-caption tracking-[0.12em] !text-white/55">FRAME {step + 1} / {frames.length}</span>
              <span className="type-caption !text-white/55 tabular-nums">{Math.round(progress)}%</span>
            </div>
            <div className="h-[3px] w-full rounded-full overflow-hidden bg-white/15">
              <div className="h-full rounded-full" style={{ width: `${progress}%`, background: RED }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function ElectronbotStudy() {
  const isPhone = useIsPhone();
  return (
    <>
      {/* hero — same layout as Housing / Mirror / NoteBlock */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mb-[var(--space-xxxl)] items-start">
        <div className="flex-1 min-w-0 pt-[var(--space-md)]">
          <h1 className="type-h1">Electronbot</h1>
          <div className="flex gap-[var(--space-md)] mt-[var(--space-lg)] flex-wrap">
            <span className="type-caption">Social robotics</span>
            <span className="type-caption">Tangible interaction + Fabrication</span>
          </div>
          <div className="flex gap-[var(--space-sm)] flex-wrap mt-[var(--space-lg)]">
            {['Physiological signals', 'Consent design', 'Wearable'].map((tag) => (
              <span key={tag} className="font-mono text-[0.65rem] tracking-widest uppercase px-3 py-1 rounded-full border border-black/18 text-[var(--color-text-muted)]">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="w-full md:w-[55%] shrink-0">
          <img src={img('hero')} alt="Two wireframe renders of ElectronBot on its base, one saying Hello world" className="w-full rounded-xl object-contain bg-black" style={{ aspectRatio: '4 / 3' }} />
        </div>
      </div>

      {/* overview row */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mt-[var(--space-xxxl)] mb-[var(--space-xxxl)] items-start py-[var(--space-xxl)] px-[var(--space-md)] border-t border-b border-black/8">
        <h3 className="shrink-0 pt-[3px] text-[var(--color-text-muted)]" style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.25rem)', letterSpacing: '0.04em' }}>
          Overview
        </h3>
        <p className="leading-relaxed max-w-2xl ml-auto" style={{ fontSize: 'clamp(1rem, 1.3vw, 1.15rem)' }}>
          A shoulder-worn version of ElectronBot, an open-source desk robot. Two people each wear the robot on a 3D-printed mount and an EEG sensor on the head. When both have agreed and their signals stay similar for 3 seconds, the robot speaks first, using a line its wearer chose in advance.
        </p>
      </div>

      {/* big statement */}
      <motion.div
        className="mb-[var(--space-xxxl)]"
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-15% 0px' }}
        transition={{ duration: 0.8, ease }}
      >
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>Start a conversation</p>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)', color: RED }}>without saying</p>
        <p className="font-bold leading-[1.1] tracking-tight text-right" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>the first word.</p>
        <img src={img('pair-02')} alt="Two people facing each other, each with the robot on their shoulder" className="w-full rounded-xl object-cover mt-[var(--space-lg)]" style={{ maxHeight: 'clamp(220px, 38vw, 460px)', objectPosition: 'center 62%' }} />
      </motion.div>

      {/* problem */}
      <Block title="Problem">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-[var(--space-lg)] items-center mb-[var(--space-xxl)]">
          <Photo src={img('problem')} alt="Two strangers sitting apart on a bench, each looking down at a phone" ratio="aspect-[3/2]" />
          <div>
            <p className="type-caption mb-[var(--space-sm)]">Design question</p>
            <p className="text-[1.25rem] leading-relaxed m-0">Starting a conversation with a stranger is hard for some people. Can a robot on the shoulder say the first line, while each person still decides whether to talk?</p>
          </div>
        </div>
        {/* each drawing sits directly above its own step, widths follow the drawings */}
        <div className="grid grid-cols-1 sm:grid-cols-[553fr_413fr_634fr] rounded-2xl bg-white border border-black/8 overflow-hidden">
          {journey.map((j, i) => (
            <div key={j.n} className={`flex flex-col ${i > 0 ? 'border-t sm:border-t-0 sm:border-l border-black/8' : ''}`}>
              <div className="px-[var(--space-md)] pt-[var(--space-lg)] flex items-end justify-center h-[220px] md:h-[260px]">
                <img src={img(`journey-${i + 1}`)} alt={j.title} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="px-[var(--space-md)] pt-[var(--space-md)] pb-[var(--space-lg)] border-t border-black/8">
                <span className="type-caption text-[0.8rem] block mb-[var(--space-xs)]" style={{ color: RED }}>{j.n}</span>
                <p className="text-[1.1rem] font-medium leading-snug mb-[2px]">{j.title}</p>
                <p className="text-[0.95rem] text-[var(--color-text-muted)] leading-snug m-0">{j.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Block>


      {/* gap */}
      <Block title="Related work">
        <GapChart />
        <p className="text-[0.78rem] tracking-wide [font-family:var(--font-mono)] text-[var(--color-text-muted)] mt-[var(--space-sm)] mb-[var(--space-xl)]">
          [1] <a href="https://github.com/peng-zhihui/ElectronBot" target="_blank" rel="noreferrer" className="underline">peng-zhihui / ElectronBot</a> · [2] Yukai Engineering / Qoobo · [3] Alhanai &amp; Ghassemi, MIT CSAIL, 2017
        </p>
        <Label>This project adds</Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[var(--space-md)]">
          {adds.map((a, i) => (
            <NumberCard key={a.title} index={i} title={a.title}>{a.sub}</NumberCard>
          ))}
        </div>
      </Block>

      {/* core concept */}
      <Block title="Who decides what">
        <div className="overflow-x-auto mb-[var(--space-sm)]">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead>
              <tr className="border-b border-black/20">
                <th className="type-caption py-2 font-normal w-[22%]">Decision</th>
                <th className="type-caption py-2 font-normal w-[22%]">Who decides</th>
                <th className="type-caption py-2 font-normal">Based on</th>
              </tr>
            </thead>
            <tbody>
              {decisions.map((d) => (
                <tr key={d.what} className="border-b border-black/8">
                  <td className="py-4">
                    <span className="block text-[1.15rem] font-medium">{d.what}</span>
                    <span className="block text-[0.85rem] text-[var(--color-text-muted)]">{d.sub}</span>
                  </td>
                  <td className="py-4 font-medium" style={{ color: d.person ? RED : undefined }}>{d.who}</td>
                  <td className="py-4 text-[0.95rem]">{d.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mb-[var(--space-xxl)]" />

        <Label>Design moves</Label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--space-md)]">
          {moves.map((m, i) => (
            <NumberCard key={m.n} index={i} title={m.title}>
              <p className="m-0 text-[0.95rem]">
                {m.observe}
              </p>
            </NumberCard>
          ))}
        </div>
      </Block>

      {/* blueprint — a real service blueprint grid on wide screens, stage cards on narrow ones */}
      <Block title="Experience blueprint">
        <div className="hidden lg:grid grid-cols-[8.5rem_repeat(5,minmax(0,1fr))] text-[0.9rem] leading-snug">
          {/* stage header with a timeline rule */}
          <div />
          {stages.map((st, i) => (
            <div key={st.name} className="relative pb-[var(--space-md)] pr-[var(--space-md)]" style={{ background: st.active ? `${RED}0D` : undefined }}>
              <div className="flex items-center gap-2 mb-2 pl-[var(--space-sm)] pt-[var(--space-sm)]">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: st.active ? RED : 'var(--color-text)' }} />
                <span className="flex-1 h-px bg-black/25" />
              </div>
              <p className="type-caption text-[0.7rem] m-0 pl-[var(--space-sm)]" style={{ color: st.active ? RED : undefined }}>Stage {i + 1}</p>
              <p className="m-0 pl-[var(--space-sm)] text-[1.1rem] font-medium leading-tight">{st.name}</p>
            </div>
          ))}
          {/* storyboard */}
          <p className="type-caption text-[0.68rem] m-0 pt-[var(--space-md)] border-t border-black/10">Storyboard</p>
          {stages.map((st) => (
            <div key={st.img} className="border-t border-black/10 p-[var(--space-sm)]" style={{ background: st.active ? `${RED}0D` : undefined }}>
              <div className="aspect-[5/4] rounded-xl bg-white flex items-center justify-center p-2">
                <img src={img(st.img)} alt={`Storyboard: ${st.name}`} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
            </div>
          ))}
          {([
            ['People A / B', 'people'],
            ['Robot · front stage', 'robot'],
            ['Host · back stage', 'host'],
          ] as const).map(([label, key]) => (
            <div key={key} className="contents">
              <p className="type-caption text-[0.68rem] m-0 py-[var(--space-md)] pr-2 border-t border-black/10">{label}</p>
              {stages.map((st) => {
                const c = st[key];
                return (
                  <div key={st.name} className="border-t border-black/10 py-[var(--space-md)] px-[var(--space-sm)] flex flex-col gap-2" style={{ background: st.active ? `${RED}0D` : undefined }}>
                    {c.move && <Tag>{c.move}</Tag>}
                    <span>{c.text}</span>
                  </div>
                );
              })}
            </div>
          ))}
          <p className="type-caption text-[0.68rem] m-0 py-[var(--space-md)] border-t-2" style={{ color: RED, borderColor: RED }}>What to evaluate</p>
          {stages.map((st) => (
            <p key={st.name} className="m-0 py-[var(--space-md)] px-[var(--space-sm)] border-t-2 text-[1.05rem] font-medium leading-snug" style={{ color: DEEP, borderColor: RED, background: st.active ? `${RED}0D` : undefined }}>
              {st.evaluate}
            </p>
          ))}
        </div>

        <div className="lg:hidden flex gap-[var(--space-md)] overflow-x-auto snap-x snap-mandatory pb-2">
          {stages.map((st, i) => (
            <article
              key={st.name}
              className="snap-start shrink-0 w-[78%] sm:w-[46%] rounded-2xl border overflow-hidden flex flex-col"
              style={{ borderColor: st.active ? `${RED}59` : 'rgb(0 0 0 / 0.12)', background: st.active ? `${RED}0F` : 'rgb(0 0 0 / 0.03)' }}
            >
              <div className="px-[var(--space-md)] pt-[var(--space-md)]">
                <span className="type-caption text-[0.75rem]" style={{ color: RED }}>Stage {i + 1}</span>
                <p className="m-0 mt-1 text-[1.1rem] font-medium leading-tight">{st.name}</p>
              </div>
              <div className="aspect-[5/4] flex items-center justify-center p-3 m-3 rounded-xl bg-white">
                <img src={img(st.img)} alt={`Storyboard: ${st.name}`} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
              <dl className="m-0 px-[var(--space-md)] pb-[var(--space-md)] flex flex-col text-[0.9rem] leading-snug">
                {([
                  ['People A / B', st.people],
                  ['Robot · front', st.robot],
                  ['Host · back', st.host],
                ] as const).map(([k, c]) => (
                  <div key={k} className="py-2 border-t border-black/8">
                    <dt className="type-caption text-[0.65rem] mb-1 flex items-center gap-2">{k} {c.move && <Tag>{c.move}</Tag>}</dt>
                    <dd className="m-0">{c.text}</dd>
                  </div>
                ))}
                <div className="pt-2 border-t border-black/8">
                  <dt className="type-caption text-[0.65rem] mb-1" style={{ color: RED }}>What to evaluate</dt>
                  <dd className="m-0 text-[1rem] font-medium" style={{ color: DEEP }}>{st.evaluate}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
        <p className="lg:hidden type-caption mt-[var(--space-sm)]">Swipe for all 5 stages →</p>
      </Block>

      {/* system — node style from ProjectStudy */}
      <Block title="System">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-sm)] mb-[var(--space-sm)]">
          {[
            { who: 'A', label: 'Headset', photo: 'input-headset', lines: ['0x02 · signal quality', '0x83 · eight-band power'] },
            { who: 'B', label: 'Module', photo: 'input-module', lines: ['Same protocol fields', 'One stream per person'] },
          ].map((src) => (
            <div key={src.who} className="flex gap-[var(--space-sm)] rounded-2xl border border-black/12 bg-black/[0.03] p-[var(--space-sm)]">
              <img src={img(src.photo)} alt={`Input ${src.who}: ThinkGear ${src.label.toLowerCase()}`} loading="lazy" className="w-24 shrink-0 rounded-xl object-cover" />
              <div className="py-1">
                <p className="text-[1.05rem] font-semibold m-0 mb-[var(--space-xs)]">Input {src.who} · {src.label}</p>
                {src.lines.map((l) => <p key={l} className="text-[0.78rem] tracking-wide [font-family:var(--font-mono)] text-[var(--color-text-muted)] m-0">{l}</p>)}
                <p className="text-[0.78rem] tracking-wide [font-family:var(--font-mono)] m-0 mt-2" style={{ color: RED }}>Quality gate {src.who} · quality = 0 · valid only</p>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] gap-[var(--space-sm)] items-stretch mb-[var(--space-sm)]">
          {[...pipeline, { n: '06', title: 'Gate + consent', lines: ['≥ 80 for 3 s · reset < 65', 'both consent → DIALOGUE_REQUEST', 'withdrawn → hold clears'], accent: true }].map((node, i, all) => (
            <div key={node.n} className="contents">
              <div
                className="rounded-2xl px-[var(--space-md)] py-[var(--space-lg)] border text-center"
                style={{
                  borderColor: 'accent' in node ? `${RED}59` : 'rgb(0 0 0 / 0.12)',
                  background: 'accent' in node ? `${RED}14` : 'rgb(0 0 0 / 0.03)',
                }}
              >
                <p className="text-[1.05rem] font-semibold mb-[var(--space-xs)]">{node.title}</p>
                {node.lines.map((line) => <p key={line} className="text-[0.78rem] tracking-wide [font-family:var(--font-mono)] text-[var(--color-text-muted)]">{line}</p>)}
              </div>
              {i < all.length - 1 && <div className="hidden md:flex items-center type-caption text-[var(--color-text-muted)] px-1">→</div>}
            </div>
          ))}
        </div>
        <p className="text-[0.78rem] tracking-wide [font-family:var(--font-mono)] text-[var(--color-text-muted)] mb-[var(--space-xxl)]">
          <span style={{ color: RED }}>No trigger when:</span> bad or dropped signal, streams out of sync, too little data, no change, or missing consent
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-[var(--space-xl)]">
          <div>
            <Label>The score</Label>
            <p className="m-0 mb-[var(--space-md)] font-medium" style={{ fontSize: 'clamp(1.2rem, 2.2vw, 1.7rem)' }}>
              S = 100 × max(0, (r₁+r₂+r₃+r₄+r₅) / 5)
            </p>
            <ScoreTrace />
            <div className="mt-[var(--space-md)]">
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[0.95rem]">
                <dt className="type-caption pt-[3px]">No consent</dt><dd className="m-0">NEEDS_CONSENT</dd>
                <dt className="type-caption pt-[3px]">Measures</dt><dd className="m-0">Timing only. Not emotion or “brain sync.”</dd>
              </dl>
            </div>
          </div>
          <div className="flex flex-col gap-[var(--space-md)]">
            <div className="border border-black/10 rounded-2xl px-[var(--space-lg)] py-[var(--space-md)] bg-black/[0.03]">
              <p className="type-caption text-[0.9rem] mb-[var(--space-xs)]" style={{ color: RED }}>Thresholds</p>
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[0.95rem]">
                <dt className="type-caption pt-[3px]">Trigger</dt><dd className="m-0">≥ 80, held 3 s</dd>
                <dt className="type-caption pt-[3px]">Reset</dt><dd className="m-0">&lt; 65</dd>
                <dt className="type-caption pt-[3px]">Why</dt><dd className="m-0">Keeps a score near 80 from firing again and again</dd>
                <dt className="type-caption pt-[3px]">Calibrated</dt><dd className="m-0">Not yet. Values to be tuned with real pairs</dd>
              </dl>
            </div>
            <div className="border border-black/10 rounded-2xl px-[var(--space-lg)] py-[var(--space-md)] bg-black/[0.03]">
              <p className="type-caption text-[0.9rem] mb-[var(--space-xs)]" style={{ color: RED }}>Status</p>
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[0.95rem]">
                <dt className="type-caption pt-[3px]">Tests</dt><dd className="m-0">14 automated tests, all passing</dd>
                <dt className="type-caption pt-[3px]">Sim run</dt><dd className="m-0">100 s, one trigger at 53.05 s</dd>
                <dt className="type-caption pt-[3px]">Real pairs</dt><dd className="m-0">Not tested yet</dd>
              </dl>
            </div>
          </div>
        </div>
      </Block>

      {/* build */}
      <Block title="Build">
        <Label>Form</Label>
        <div className="grid grid-cols-3 gap-[var(--space-sm)] md:gap-[var(--space-md)] mb-[var(--space-md)]">
          {forms.map((f) => (
            <figure key={f.key} className="m-0">
              <div className="rounded-xl overflow-hidden" style={{ outline: f.chosen ? `2px solid ${RED}` : 'none', outlineOffset: 3 }}>
                <img src={img(f.base)} alt={`Option ${f.key} base: ${f.name}`} loading="lazy" className="block w-full aspect-[10/7] object-cover" />
                <img src={img(f.robot)} alt={`Option ${f.key} with the robot mounted`} loading="lazy" className="block w-full aspect-[10/7] object-cover" />
              </div>
              <figcaption className="type-caption mt-2" style={{ color: f.chosen ? RED : undefined }}>
                {f.key} · {f.name} {f.chosen && '✓'}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="text-[1rem] leading-relaxed max-w-3xl mb-[var(--space-md)]">
          Option C: the robot comes off without removing the strap, and the cables exit at the back. Comfort is not tested yet.
        </p>
        <div className="overflow-x-auto mb-[var(--space-xxl)]">
          <table className="w-full min-w-[560px] border-collapse text-left text-[0.92rem]">
            <thead>
              <tr>
                <th className="py-2 w-[16%]" />
                <th className="type-caption py-2 font-normal">A</th>
                <th className="type-caption py-2 font-normal">B</th>
                <th className="type-caption py-2 font-normal" style={{ color: RED }}>C ✓</th>
              </tr>
            </thead>
            <tbody>
              {formRows.map((r) => (
                <tr key={r.label} className="border-t border-black/10">
                  <td className="type-caption py-3 text-[var(--color-text-muted)]">{r.label}</td>
                  <td className="py-3 pr-3">{r.a}</td>
                  <td className="py-3 pr-3">{r.b}</td>
                  <td className="py-3 font-medium" style={{ color: DEEP }}>{r.c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Label>Structure</Label>
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-[var(--space-md)] mb-[var(--space-xxl)]">
          <div className="relative">
            <Photo src={img('structure')} alt="Exploded render: original base on top, adapter plate in the middle, shoulder rest at the bottom" ratio="aspect-[10/7]" />
            {[['01', '50%', '14%'], ['02', '56%', '38%'], ['03', '20%', '50%']].map(([n, l, t]) => (
              <span key={n} className="absolute w-7 h-7 rounded-full bg-white text-[0.7rem] font-semibold flex items-center justify-center shadow" style={{ left: l, top: t, color: RED, fontFamily: 'var(--font-mono)' }}>{n}</span>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-[var(--space-md)]">
            {parts.map((p) => (
              <figure key={p.n} className="m-0">
                <img src={img(p.src)} alt={p.name} loading="lazy" className="w-full aspect-[4/3] rounded-xl object-cover" />
                <p className="m-0 mt-2 text-[0.95rem] font-medium"><span style={{ color: RED }}>{p.n}</span> {p.name}</p>
                <p className="m-0 text-[0.8rem] text-[var(--color-text-muted)] leading-snug">{p.spec}</p>
              </figure>
            ))}
          </div>
        </div>

        <Label>Fabrication</Label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--space-md)] mb-[var(--space-md)]">
          <Photo src={img('fab-shell')} alt="Slicer plate: shell parts" caption="Shell · 4 h 44 min · 108 g · 11 parts" ratio="aspect-[10/7]" />
          <Photo src={img('fab-shell-2')} alt="Slicer plate: shell parts with supports" ratio="aspect-[10/7]" className="hidden md:block" />
          <Photo src={img('fab-rest')} alt="Slicer plate: rest and adapter" caption="Rest + adapter · 1 h 53 min · 79 g · PETG" ratio="aspect-[10/7]" />
          <Photo src={img('fab-rest-2')} alt="Slicer plate: rest and adapter, another view" ratio="aspect-[10/7]" className="hidden md:block" />
        </div>
        {isPhone ? (
          <SwipeDeck
            label="Assembly steps"
            items={assembly.map((a, i) => ({
              key: a.src,
              content: <img src={img(a.src)} alt={a.alt} loading="lazy" decoding="async" className="aspect-[4/3] object-cover" />,
              caption: (
                <span>
                  <span className="font-mono text-[0.75rem] mr-2" style={{ color: RED }}>0{i + 1}</span>
                  <span className="text-[var(--color-text)] font-medium">{a.step}</span>
                </span>
              ),
            }))}
          />
        ) : (
        <>
        <div className="flex flex-col sm:flex-row border-t border-black/10 mb-[var(--space-md)]">
          {['Sort parts', 'Fit servos and board', 'Wire, close shell'].map((s, i) => (
            <div key={s} className={`flex-1 pl-[14px] py-[var(--space-md)] pr-[var(--space-lg)] ${i < 2 ? 'sm:border-r border-black/10' : ''}`}>
              <span className="type-caption text-[0.8rem] block mb-[var(--space-xs)]" style={{ color: RED }}>0{i + 1}</span>
              <p className="text-[1.1rem] font-medium leading-snug m-0">{s}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[var(--space-md)] mb-[var(--space-xxl)]">
          <Photo src={img('assembly-01')} alt="Printed parts laid out and sorted" />
          <Photo src={img('assembly-02')} alt="Servos and board fitted into the parts" />
          <Photo src={img('assembly-03')} alt="Wiring on the workbench before closing the shell" />
        </div>
        </>
        )}

        <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-[var(--space-lg)] items-end">
          <div className="md:pb-[var(--space-xl)]">
            <Label>Worn</Label>
            <p className="text-[1rem] text-[var(--color-text-muted)] leading-relaxed m-0">
              A white and a black print. So far worn only for short sessions.
            </p>
          </div>
        <div className="grid grid-cols-2 gap-[var(--space-md)]">
          <Photo src={img('worn-white')} alt="White prototype on a shoulder" caption="White prototype" ratio="aspect-[3/4]" />
          <Photo src={img('worn-black')} alt="Black prototype on a shoulder, wearer with an EEG headband" caption="Black prototype" ratio="aspect-[3/4]" />
        </div>
        </div>
      </Block>

      {/* expression — pinned scroll, as on Mirror / NoteBlock */}
      <Block title="Expression" className="!mb-0">
        <p className="text-[1.05rem] text-[var(--color-text-muted)] leading-relaxed max-w-3xl">
          Faces and movements, recorded while worn. These clips were recorded separately, not triggered by live EEG.
        </p>
      </Block>
      <FrameSequence />

      {/* limits — Aims cards */}
      <Block title="Status">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-lg)]">
          {[
            { label: 'Done', items: shown, tone: RED, mark: '✓' },
            { label: 'Not done', items: notYet, tone: 'var(--color-text-muted)', mark: '○' },
          ].map((col) => (
            <div key={col.label} className="border border-black/10 rounded-2xl px-[var(--space-lg)] py-[var(--space-md)] bg-black/[0.03]">
              <p className="type-caption text-[0.9rem] mb-[var(--space-sm)]" style={{ color: col.tone }}>{col.label}</p>
              <ul className="m-0 pl-0 list-none flex flex-col gap-2">
                {col.items.map((s) => (
                  <li key={s} className="flex gap-2 text-[1.05rem]">
                    <span style={{ color: col.tone }}>{col.mark}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Block>

      {/* questions — "Inside the work" two-column list */}
      <Block title="Research questions">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-lg)]">
          {questions.map((q) => (
            <div key={q.id}>
              <p className="text-[1.05rem] font-medium mb-[var(--space-xs)]">
                {q.id} · {q.name} <span className="type-caption text-[var(--color-text-muted)] ml-2">{q.stage}</span>
              </p>
              <p className="type-body text-[var(--color-text-muted)] leading-relaxed">{q.q}</p>
            </div>
          ))}
        </div>
      </Block>

      {/* reflection / next */}
      <Block title="Next" className="!mb-[var(--space-xxl)]">
        <p className="text-[1.2rem] max-w-4xl leading-relaxed">
          A pilot with pairs of people, running the full loop live. It will log false triggers and ask participants whether they felt in control and how easy it was to stop.
        </p>
      </Block>

      <div className="border-t border-black/8 my-[var(--space-xxl)]" />

      {/* credits */}
      <section className="mb-[var(--space-xxl)]">
        <h3 className="type-caption mb-[var(--space-sm)]">Credits</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--space-md)] mb-[var(--space-lg)]">
          {([
            ['Team', 'Ryan Yu'],
            ['Role', 'Design, shoulder mount, signal code'],
            ['Platform', 'ElectronBot (open source)'],
            ['Tools', 'Fusion 360, Python, TGAM · ThinkGear, Bambu Studio, 3D print'],
          ] as const).map(([label, value]) => (
            <div key={label}>
              <p className="type-caption mb-[var(--space-xs)]">{label}</p>
              <p className="type-body">{value}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-[var(--space-sm)]">
          <a className="spine-open" href="https://github.com/peng-zhihui/ElectronBot" target="_blank" rel="noreferrer">
            ElectronBot on GitHub
          </a>
        </div>
      </section>
    </>
  );
}
