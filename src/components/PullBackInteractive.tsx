import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';

import { useTx } from '../i18n/useTx';

/* Pull It's own palette: the board's forest green on cream, and the app's black and lime. */
const GREEN = '#24633E';
const LEAF = '#5FA35A';
const CREAM = '#FFF8F1';
const PAPER = '#F7F3EA';
const INK = '#0B0B0F';
const LIME = '#8BE28B';

/* ------------------------------------------------------------------ */
/* Pull handle: drag it down past the line (or press it) to pull back. */
/* ------------------------------------------------------------------ */

export function PullHandle({ onPull, label, dark = false }: { onPull: () => void; label: string; dark?: boolean }) {
  const y = useMotionValue(0);
  const reach = 70;
  const start = useRef<number | null>(null);
  const fired = useRef(false);
  const stringEnd = useTransform(y, (v) => 26 + v);

  const release = () => {
    start.current = null;
    animate(y, 0, { type: 'spring', stiffness: 520, damping: 14 });
  };

  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => {
        // Keyboard and plain clicks pull too; a drag already fired on its own.
        if (e.detail === 0 || !fired.current) onPull();
        fired.current = false;
      }}
      onPointerDown={(e: ReactPointerEvent<HTMLButtonElement>) => {
        // Keep the drag from selecting text on the page around the handle.
        e.preventDefault();
        start.current = e.clientY;
        fired.current = false;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic pointers have nothing to capture */
        }
      }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        const travel = Math.max(0, e.clientY - start.current);
        const v = reach * (1 - Math.exp(-travel / reach));
        y.set(v);
        if (v > reach * 0.62 && !fired.current) {
          fired.current = true;
          onPull();
        }
      }}
      onPointerUp={release}
      onPointerCancel={release}
      className="relative flex flex-col items-center touch-none select-none cursor-grab active:cursor-grabbing bg-transparent border-0 p-0"
    >
      <svg width="44" height="120" viewBox="0 0 44 120" overflow="visible" aria-hidden>
        <motion.line x1="22" y1="0" x2="22" y2={stringEnd} stroke={dark ? '#6B6B78' : '#7a8078'} strokeWidth="1.6" strokeLinecap="round" />
        <motion.g style={{ y }}>
          <g transform="translate(22 26)">
            <ellipse cx="0" cy="33" rx="12" ry="2.4" fill="#000" opacity="0.1" />
            <path d="M 0 0 C -10 0 -14 7 -14 14 C -14 23 -8 28 0 28 C 8 28 14 23 14 14 C 14 7 10 0 0 0 Z" fill={dark ? LIME : '#3a4a38'} />
            <circle cx="0" cy="15" r="3.5" fill={dark ? INK : '#eae8e3'} opacity="0.85" />
          </g>
        </motion.g>
      </svg>
      <span className="mt-1 text-[0.7rem] tracking-[0.18em] uppercase [font-family:var(--font-mono)]" style={{ color: dark ? LIME : GREEN }}>
        {label}
      </span>
    </button>
  );
}

function Sprout({ size = 34, stage = 2, color = LEAF }: { size?: number; stage?: number; color?: string }) {
  // stage 0 seed · 1 sprout · 2 two leaves · 3 bud · 4 flower
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d="M8 30h24l-3 8H11z" fill="#C98B5B" />
      <rect x="6" y="27" width="28" height="4" rx="2" fill="#B5764A" />
      {stage === 0 && <ellipse cx="20" cy="26" rx="3" ry="2" fill="#7B5B3A" />}
      {stage >= 1 && <path d="M20 27V17" stroke={color} strokeWidth="2" strokeLinecap="round" />}
      {stage >= 1 && <path d="M20 20c-5 0-8-3-8-7 5 0 8 3 8 7z" fill={color} />}
      {stage >= 2 && <path d="M20 18c0-5 3-8 8-8 0 4-3 8-8 8z" fill={color} />}
      {stage >= 3 && <path d="M20 17V9" stroke={color} strokeWidth="2" strokeLinecap="round" />}
      {stage === 3 && <ellipse cx="20" cy="8" rx="3" ry="4" fill="#F2B935" />}
      {stage >= 4 &&
        [0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="20" cy="4" rx="2.6" ry="4" fill="#F7A6B6" transform={`rotate(${a} 20 8)`} />
        ))}
      {stage >= 4 && <circle cx="20" cy="8" r="2.6" fill="#F2B935" />}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Drift: notifications pull attention off the page; pull back.     */
/* ------------------------------------------------------------------ */

type Note = { id: number; k: number };

export function DriftDemo() {
  const t = useTx();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-20% 0px' });
  const [drift, setDrift] = useState(0);
  const [notes, setNotes] = useState<Note[]>([]);
  const [returns, setReturns] = useState(0);
  const [flash, setFlash] = useState(false);
  const counter = useRef(0);

  const pool = [
    { app: t('Group chat', '班级群'), text: t('lol did you see this 😂', '哈哈哈你看到这个没 😂'), color: '#4D7FCB' },
    { app: t('Short video', '短视频'), text: t('A new video from someone you follow', '你关注的人发布了新视频'), color: '#E4572E' },
    { app: t('Game', '游戏'), text: t('Your energy is full. Come back!', '体力已满，快回来！'), color: '#7A5AE0' },
    { app: t('Social', '社交'), text: t('3 people liked your post', '3 人赞了你的动态'), color: '#F2B935' },
    { app: t('Messages', '消息'), text: t('are you online?', '在吗？'), color: '#3E9A6B' },
  ];

  useEffect(() => {
    if (!inView || drift >= 100) return;
    const id = window.setTimeout(() => {
      const k = counter.current % pool.length;
      counter.current += 1;
      setNotes((n) => [{ id: counter.current, k }, ...n].slice(0, 4));
      setDrift((d) => Math.min(100, d + 14));
    }, 1900);
    return () => window.clearTimeout(id);
    // pool is rebuilt each render only for its strings; the timer follows drift and visibility.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, drift]);

  const pullBack = useCallback(() => {
    setDrift(0);
    setNotes([]);
    setReturns((r) => r + 1);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 900);
  }, []);

  const lost = drift >= 100;
  const focus = 100 - drift;

  return (
    <div ref={ref} className="rounded-3xl p-[var(--space-lg)] md:p-[var(--space-xl)] relative overflow-hidden select-none" style={{ background: CREAM }}>
      <div className="flex items-start justify-between flex-wrap gap-[var(--space-md)] mb-[var(--space-lg)]">
        <div>
          <p className="m-0 type-caption" style={{ color: GREEN }}>{t('Try it', '试一试')}</p>
          <p className="m-0 mt-1 text-[1.3rem] font-semibold leading-tight">{t('Stay on the homework.', '留在作业上。')}</p>
          <p className="m-0 mt-1 text-[0.95rem] text-[var(--color-text-muted)] max-w-md">
            {t('The phone keeps calling. Tap a notification and you drift further. Pull the handle to come back.', '手机一直在召唤。点开通知会漂得更远，拉一下把手就能回来。')}
          </p>
        </div>
        <div className="min-w-[200px]">
          <div className="flex justify-between text-[0.75rem] [font-family:var(--font-mono)] mb-1">
            <span>{t('Attention on the page', '注意力在作业上')}</span>
            <span style={{ color: focus < 40 ? '#C2410C' : GREEN }}>{focus}%</span>
          </div>
          <div className="h-2 rounded-full bg-black/10 overflow-hidden">
            <motion.div className="h-full rounded-full" animate={{ width: `${focus}%`, background: focus < 40 ? '#E46A3A' : LEAF }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1.3fr_auto_0.9fr] gap-[var(--space-lg)] items-center">
        {/* homework sheet */}
        <motion.div
          className="rounded-2xl bg-white p-[var(--space-lg)] shadow-[0_12px_30px_rgba(0,0,0,0.08)] origin-left"
          animate={{ rotate: drift * -0.08, x: drift * -0.6, opacity: 1 - drift * 0.0055, filter: `blur(${(drift * 0.045).toFixed(2)}px)` }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        >
          <p className="m-0 type-caption mb-[var(--space-sm)]" style={{ color: GREEN }}>{t('Math review · tonight', '数学复习 · 今晚')}</p>
          {['3x + 7 = 22', '2(x − 4) = 10', 'x² − 9 = 0', '½x + 3 = 8'].map((q, i) => (
            <div key={q} className="flex items-center gap-3 py-2 border-b border-dashed border-black/10 last:border-0 [font-family:var(--font-mono)]">
              <span className="text-[0.8rem] text-[var(--color-text-muted)]">{i + 1}.</span>
              <span className="text-[1.05rem]">{q}</span>
              <span className="ml-auto text-[0.85rem]" style={{ color: i < returns ? GREEN : 'transparent' }}>✓</span>
            </div>
          ))}
        </motion.div>

        {/* the handle */}
        <div className="flex md:flex-col items-center justify-center gap-[var(--space-md)]">
          <PullHandle onPull={pullBack} label={t('Pull back', '拉回来')} />
        </div>

        {/* the phone */}
        <div className="mx-auto w-[220px] rounded-[30px] p-2 bg-[#1C1C22] shadow-[0_20px_40px_rgba(0,0,0,0.25)]">
          <div className="relative h-[300px] rounded-[24px] overflow-hidden bg-gradient-to-b from-[#2D2B3A] to-[#141319] px-2 pt-8">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-4 rounded-full bg-black" />
            <p className="m-0 text-center text-white/80 text-[1.6rem] font-light tracking-tight">19:{String(12 + Math.round(drift / 4)).padStart(2, '0')}</p>
            <div className="mt-3 flex flex-col gap-1.5">
              <AnimatePresence initial={false}>
                {notes.map(({ id, k }) => ({ id, ...pool[k] })).map((n) => (
                  <motion.button
                    type="button"
                    key={n.id}
                    layout
                    initial={{ opacity: 0, y: -18, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 60 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    onClick={() => setDrift((d) => Math.min(100, d + 20))}
                    className="text-left rounded-xl bg-white/90 backdrop-blur px-2.5 py-2 border-0 cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 text-[0.62rem] font-semibold uppercase tracking-wide" style={{ color: n.color }}>
                      <span className="w-2 h-2 rounded-full" style={{ background: n.color }} />
                      {n.app}
                    </span>
                    <span className="block text-[0.78rem] leading-snug text-[#1C1C22]">{n.text}</span>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* the garden of returns */}
      <div className="mt-[var(--space-lg)] flex items-center gap-[var(--space-md)] flex-wrap">
        <span className="type-caption" style={{ color: GREEN }}>
          {t('Times you came back', '回来的次数')}: {returns}
        </span>
        <div className="flex gap-1">
          <AnimatePresence>
            {Array.from({ length: Math.min(returns, 12) }, (_, i) => (
              <motion.span key={i} initial={{ scale: 0, y: 10 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
                <Sprout size={30} stage={Math.min(4, 1 + Math.floor(i / 2))} />
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {lost && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center text-center bg-[#1C1917]/80 backdrop-blur-sm text-white px-[var(--space-lg)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="m-0 text-[clamp(1.6rem,4vw,2.6rem)] font-semibold">{t('The hour disappears.', '一小时消失了。')}</p>
            <p className="m-0 mt-2 text-white/70 max-w-md">{t('This is the loop Pull It interrupts. One pull, and the page comes back.', '这就是 Pull It 要打断的循环。轻轻一拉，作业回来了。')}</p>
            <div className="mt-[var(--space-lg)]">
              <PullHandle onPull={pullBack} label={t('Pull back', '拉回来')} dark />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {flash && (
          <motion.p
            className="absolute left-1/2 top-[var(--space-lg)] -translate-x-1/2 m-0 rounded-full px-4 py-1.5 text-white text-[0.9rem] font-semibold"
            style={{ background: GREEN }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {t('Back to the page.', '回到作业上了。')}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. One evening: scrub 19:00–22:30 along the emotion curve.          */
/* ------------------------------------------------------------------ */

export function EveningScrubber({ art }: { art: string[] }) {
  const t = useTx();
  const stages = [
    { time: '19:00', stage: t('Get ready', '准备'), mood: t('Reluctant', '不情愿'), y: 0.62, support: t('Smart reminder', '智能提醒'), thought: t('Let me put the phone away first…', '先把手机放一边吧……') },
    { time: '19:05', stage: t('Plan learning', '规划学习'), mood: t('Uncertain', '不确定'), y: 0.78, support: t('Learning plan', '学习计划'), thought: t('What should I study, and where do I start?', '该学什么？从哪儿开始？') },
    { time: '19:10', stage: t('Enter the room', '进入房间'), mood: t('Calm', '平静'), y: 0.5, support: t('Virtual study room', '虚拟自习室'), thought: t('This room is quiet. Time to start.', '这个房间很安静，该开始了。') },
    { time: '19:15', stage: t('Study with others', '和别人一起学'), mood: t('Focused', '专注'), y: 0.32, support: t('Study group', '学习小组'), thought: t('Everyone is studying. I can stay with it.', '大家都在学，我也能坚持。') },
    { time: '21:00', stage: t('Complete the task', '完成任务'), mood: t('Accomplished', '有成就感'), y: 0.16, support: t('Focus timer', '专注计时'), thought: t('Pomodoro done. That felt good.', '番茄钟完成，感觉不错。') },
    { time: '21:30', stage: t('Review and grow', '回顾与成长'), mood: t('Proud', '自豪'), y: 0.06, support: t('Garden', '花园'), thought: t('I stayed with it. The tree is taller.', '我坚持下来了，树又长高了。') },
  ];
  const [pos, setPos] = useState(0);
  const idx = Math.min(stages.length - 1, Math.round(pos));
  const s = stages[idx];

  const W = 600;
  const H = 150;
  const px = (i: number) => 30 + (i * (W - 60)) / (stages.length - 1);
  const py = (y: number) => 20 + y * (H - 40);
  const path = stages.map((st, i) => `${i ? 'L' : 'M'}${px(i)},${py(st.y)}`).join(' ');
  // Smooth position of the knob between stages.
  const lo = Math.floor(pos);
  const hi = Math.min(stages.length - 1, lo + 1);
  const f = pos - lo;
  const kx = px(lo) + (px(hi) - px(lo)) * f;
  const ky = py(stages[lo].y) + (py(stages[hi].y) - py(stages[lo].y)) * f;
  const happy = 1 - (stages[lo].y + (stages[hi].y - stages[lo].y) * f);

  return (
    <div className="rounded-3xl p-[var(--space-lg)] md:p-[var(--space-xl)]" style={{ background: CREAM }}>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" aria-hidden>
          <defs>
            <linearGradient id="eve-sky" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FBE3B6" />
              <stop offset="0.5" stopColor="#E9EFC9" />
              <stop offset="1" stopColor="#CFE3C0" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width={W} height={H} rx="18" fill="url(#eve-sky)" opacity="0.7" />
          <path d={path} fill="none" stroke={GREEN} strokeWidth="2.5" strokeDasharray="5 5" opacity="0.5" />
          <path d={path} fill="none" stroke={GREEN} strokeWidth="3" pathLength={1} strokeDasharray={`${pos / (stages.length - 1)} 1`} />
          {stages.map((st, i) => (
            <circle key={i} cx={px(i)} cy={py(st.y)} r={i === idx ? 6 : 4} fill={i <= pos + 0.01 ? GREEN : '#fff'} stroke={GREEN} strokeWidth="2" />
          ))}
          {/* the face rides the curve */}
          <g transform={`translate(${kx} ${ky})`}>
            <circle r="16" fill="#FFE59C" stroke="#E0A93A" strokeWidth="2" />
            <circle cx="-5" cy="-3" r="1.8" fill="#3A2E1E" />
            <circle cx="5" cy="-3" r="1.8" fill="#3A2E1E" />
            <path d={`M -6 6 Q 0 ${6 + (happy - 0.5) * 12} 6 6`} fill="none" stroke="#3A2E1E" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
        <input
          type="range"
          min={0}
          max={stages.length - 1}
          step={0.01}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          onPointerUp={() => setPos(Math.round(pos))}
          aria-label={t('Time of the evening', '晚上的时间')}
          aria-valuetext={`${s.time} ${s.stage}`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
      <div className="flex justify-between mt-2 [font-family:var(--font-mono)] text-[0.75rem] text-[var(--color-text-muted)]">
        {stages.map((st, i) => (
          <button key={i} type="button" onClick={() => setPos(i)} className="bg-transparent border-0 p-0 cursor-pointer" style={{ color: i === idx ? GREEN : undefined, fontWeight: i === idx ? 700 : 400 }}>
            {st.time}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          className="mt-[var(--space-lg)] grid grid-cols-1 md:grid-cols-[1fr_1.4fr_1fr] gap-[var(--space-md)] items-stretch"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          <div className="rounded-2xl bg-white p-[var(--space-md)]">
            <p className="m-0 type-caption" style={{ color: GREEN }}>{s.time}</p>
            <p className="m-0 mt-1 text-[1.3rem] font-semibold">{s.stage}</p>
            <p className="m-0 mt-1 text-[0.95rem] text-[var(--color-text-muted)]">{t('Feeling', '感受')}: {s.mood}</p>
          </div>
          <div className="rounded-2xl p-[var(--space-md)] flex items-center" style={{ background: PAPER }}>
            <p className="m-0 text-[1.15rem] italic leading-snug">“{s.thought}”</p>
          </div>
          <div className="rounded-2xl p-[var(--space-md)] flex items-center gap-[var(--space-md)] text-white" style={{ background: GREEN }}>
            <img src={art[idx]} alt="" className="w-12 shrink-0 rounded-xl bg-white/90 p-1.5" />
            <div>
              <p className="m-0 text-[0.7rem] tracking-[0.18em] uppercase opacity-75 [font-family:var(--font-mono)]">{t('Pull It gives', 'Pull It 提供')}</p>
              <p className="m-0 font-semibold text-[1.05rem]">{s.support}</p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      <p className="m-0 mt-[var(--space-sm)] type-caption text-[var(--color-text-muted)]">{t('Drag along the curve, or tap a time.', '沿着曲线拖动，或点按一个时间。')}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Focus garden: a real (short) session in the app's style.         */
/* ------------------------------------------------------------------ */

const GARDEN_KEY = 'pullback-garden';
type Phase = 'idle' | 'focus' | 'break' | 'done';

export function FocusGarden() {
  const t = useTx();
  const lengths = [10, 25, 60];
  const [len, setLen] = useState(25);
  const [phase, setPhase] = useState<Phase>('idle');
  const [left, setLeft] = useState(25);
  const [garden, setGarden] = useState<number[]>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(GARDEN_KEY) ?? '[]');
      if (Array.isArray(saved) && saved.length === 7) return saved.map(Number);
    } catch {
      /* start a fresh week */
    }
    return [2, 1, 3, 0, 0, 0, 0];
  });
  const today = 3;

  useEffect(() => {
    window.localStorage.setItem(GARDEN_KEY, JSON.stringify(garden));
  }, [garden]);

  // One tick a second; when the ring closes, focus turns into a break and the break into done.
  useEffect(() => {
    if (phase !== 'focus' && phase !== 'break') return;
    const id = window.setTimeout(() => {
      if (left > 1) {
        setLeft(left - 1);
        return;
      }
      if (phase === 'focus') {
        setGarden((g) => g.map((v, i) => (i === today ? Math.min(4, v + 1) : v)));
        setPhase('break');
        setLeft(8);
      } else {
        setLeft(0);
        setPhase('done');
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, left]);

  const total = phase === 'break' ? 8 : len;
  const frac = phase === 'idle' ? 1 : Math.max(0, left / total);
  const R = 70;
  const C = 2 * Math.PI * R;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const days = [t('Mon', '一'), t('Tue', '二'), t('Wed', '三'), t('Thu', '四'), t('Fri', '五'), t('Sat', '六'), t('Sun', '日')];

  return (
    <div className="rounded-3xl p-[var(--space-lg)] md:p-[var(--space-xl)] text-white grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-[var(--space-xl)] items-center" style={{ background: `radial-gradient(ellipse at 30% 20%, #1D1D27 0%, ${INK} 70%)` }}>
      {/* timer */}
      <div className="flex flex-col items-center">
        <div className="relative w-[200px] h-[200px]">
          <svg viewBox="0 0 200 200" className="w-full h-auto block" aria-hidden>
            {Array.from({ length: 60 }, (_, i) => {
              const a = (i / 60) * Math.PI * 2;
              const r1 = i % 5 === 0 ? 86 : 89;
              return <line key={i} x1={100 + Math.sin(a) * r1} y1={100 - Math.cos(a) * r1} x2={100 + Math.sin(a) * 93} y2={100 - Math.cos(a) * 93} stroke="#33333F" strokeWidth={i % 5 === 0 ? 1.6 : 0.8} />;
            })}
            <circle cx="100" cy="100" r={R} fill="none" stroke="#24242E" strokeWidth="8" />
            <motion.circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={phase === 'break' ? '#FFD166' : LIME}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={C}
              animate={{ strokeDashoffset: C * (1 - frac) }}
              transition={{ duration: 0.95, ease: 'linear' }}
              transform="rotate(-90 100 100)"
              style={{ filter: `drop-shadow(0 0 6px ${phase === 'break' ? '#FFD16688' : '#8BE28B88'})` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[2rem] font-bold tabular-nums [font-family:var(--font-mono)]">{phase === 'idle' ? `00:${String(len).padStart(2, '0')}` : `${mm}:${ss}`}</span>
            <span className="text-[0.75rem] mt-1" style={{ color: phase === 'break' ? '#FFD166' : LIME }}>
              {phase === 'break' ? t('Take it easy', '放松一下') : phase === 'done' ? t('Session done', '本次完成') : t('Focus mode', '专注模式')}
            </span>
          </div>
        </div>

        <div className="mt-[var(--space-md)] min-h-[150px] flex flex-col items-center">
          {phase === 'idle' && (
            <>
              <div className="flex gap-1 rounded-full p-1 bg-white/5 mb-[var(--space-md)]" role="radiogroup" aria-label={t('Session length', '时长')}>
                {lengths.map((l) => (
                  <button
                    key={l}
                    type="button"
                    role="radio"
                    aria-checked={len === l}
                    onClick={() => {
                      setLen(l);
                      setLeft(l);
                    }}
                    className="px-3 py-1 rounded-full text-[0.8rem] border-0 cursor-pointer [font-family:var(--font-mono)]"
                    style={{ background: len === l ? LIME : 'transparent', color: len === l ? INK : '#A7A7B3' }}
                  >
                    {l}s
                  </button>
                ))}
              </div>
              <PullHandle
                dark
                label={t('Pull to begin', '下拉开始')}
                onPull={() => {
                  setLeft(len);
                  setPhase('focus');
                }}
              />
            </>
          )}
          {phase === 'focus' && (
            <button type="button" onClick={() => setPhase('idle')} className="mt-[var(--space-md)] rounded-full px-4 py-2 text-[0.85rem] border border-white/15 bg-transparent text-white/70 cursor-pointer">
              {t('Stop', '停止')}
            </button>
          )}
          {(phase === 'break' || phase === 'done') && (
            <PullHandle
              dark
              label={t('Pull back', '拉回来')}
              onPull={() => {
                setPhase('idle');
                setLeft(len);
              }}
            />
          )}
        </div>
      </div>

      {/* garden */}
      <div>
        <p className="m-0 text-[0.7rem] tracking-[0.2em] uppercase [font-family:var(--font-mono)]" style={{ color: LIME }}>{t('This week’s garden', '本周的花园')}</p>
        <p className="m-0 mt-1 text-[1.4rem] font-semibold">{t('Every finished session grows a plant.', '每完成一次专注，就长出一株植物。')}</p>
        <p className="m-0 mt-1 text-white/60 text-[0.95rem] max-w-md">
          {t('Pull to begin, stay until the ring closes, take the short break, then pull back. Your garden is saved in this browser.', '下拉开始，坚持到圆环合上，短暂休息，然后拉回来。你的花园会保存在这个浏览器里。')}
        </p>
        <div className="mt-[var(--space-lg)] grid grid-cols-7 gap-2">
          {garden.map((v, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <motion.div
                className="w-full aspect-square rounded-2xl flex items-end justify-center pb-1"
                style={{ background: i === today ? '#1F2A1F' : '#15151C', outline: i === today ? `1px solid ${LIME}55` : 'none' }}
                animate={v > 0 ? { scale: [1, 1.06, 1] } : undefined}
                key={`${i}-${v}`}
                transition={{ duration: 0.5 }}
              >
                <Sprout size={64} stage={v} color={v >= 3 ? '#6FCF73' : LEAF} />
              </motion.div>
              <span className="text-[0.7rem] [font-family:var(--font-mono)]" style={{ color: i === today ? LIME : '#6B6B78' }}>{days[i]}</span>
            </div>
          ))}
        </div>
        <div className="mt-[var(--space-md)] flex items-center gap-[var(--space-md)] text-[0.85rem] text-white/60">
          <span>
            {t('Streak', '连续')}: <b className="text-white">{garden.filter((v) => v > 0).length}</b> {t('days', '天')}
          </span>
          <button type="button" onClick={() => setGarden([0, 0, 0, 0, 0, 0, 0])} className="ml-auto rounded-full px-3 py-1 text-[0.75rem] border border-white/15 bg-transparent text-white/60 cursor-pointer">
            {t('Clear the week', '清空本周')}
          </button>
        </div>
      </div>
    </div>
  );
}
