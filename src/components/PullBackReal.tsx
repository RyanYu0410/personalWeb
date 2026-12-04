import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';

import { useTx } from '../i18n/useTx';

/* Sections of the PullBack page built from the real board material (cut from the Figma export). */

const GREEN = '#24633E';
const CREAM = '#FFF8F1';
const real = (name: string) => `./pullback/real/${name}.webp`;

function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap rounded-full p-1 bg-white border border-black/10 shadow-sm">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className="relative px-4 py-1.5 rounded-full text-[0.85rem] border-0 bg-transparent cursor-pointer"
          style={{ color: value === o.id ? '#fff' : '#5A5244' }}
        >
          {value === o.id && <motion.span layoutId={`tab-${label}`} className="absolute inset-0 rounded-full" style={{ background: GREEN }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Home vs school: the photos from the board, toggled.                 */
/* ------------------------------------------------------------------ */

export function HomeOrSchool() {
  const t = useTx();
  const [where, setWhere] = useState<'home' | 'school'>('home');
  const sets = {
    home: { time: '19:00', note: t('The room goes quiet. Alone with the phone.', '房间安静下来，只剩自己和手机。'), photos: ['home-tiktok', 'home-instagram', 'home-games'], tone: '#F5D9A6' },
    school: { time: '08:00–16:30', note: t('A full room: structure, company and motion.', '满满一屋子人：有结构、有陪伴、有活动。'), photos: ['school-class', 'school-friends', 'school-exercise'], tone: '#D9E8C4' },
  } as const;
  const s = sets[where];
  return (
    <div className="rounded-3xl p-[var(--space-lg)] transition-colors duration-500" style={{ background: s.tone + '55' }}>
      <div className="flex items-center justify-between flex-wrap gap-[var(--space-md)] mb-[var(--space-md)]">
        <Tabs
          label={t('Where', '场景')}
          value={where}
          onChange={setWhere}
          options={[
            { id: 'home', label: t('At home', '在家') },
            { id: 'school', label: t('At school', '在学校') },
          ]}
        />
        <p className="m-0 text-[0.95rem]">
          <span className="[font-family:var(--font-mono)] mr-2" style={{ color: GREEN }}>{s.time}</span>
          {s.note}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-[var(--space-sm)]">
        {s.photos.map((p, i) => (
          <AnimatePresence key={i} mode="wait">
            <motion.img
              key={p}
              src={real(p)}
              alt=""
              className="w-full aspect-[330/200] object-cover rounded-xl"
              initial={{ opacity: 0, rotateY: -70, scale: 0.94 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: 70, scale: 0.94 }}
              transition={{ duration: 0.45, delay: i * 0.07 }}
              style={{ transformPerspective: 900 }}
            />
          </AnimatePresence>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Interviewees: real portraits; tap to flip between voice and needs.  */
/* ------------------------------------------------------------------ */

export function Interviewees() {
  const t = useTx();
  const people = [
    {
      img: 'person-nicole',
      name: 'Nicole',
      meta: t('13 · Student', '13 岁 · 学生'),
      said: t('Easily distracted by notifications and short videos. Starts homework with intention, but quickly shifts attention. Uses the phone as a “break tool” while studying.', '容易被通知和短视频分心。开始写作业时是认真的，但注意力很快就转移了。学习时把手机当作“休息工具”。'),
      needs: [t('Clear starting structure', '清晰的开始方式'), t('Gentle reminders instead of strict control', '温和的提醒，而不是严格管控'), t('Emotional relief during breaks', '休息时能放松情绪')],
      tone: '#B0DB60',
    },
    {
      img: 'person-parent',
      name: t('Parent', '家长'),
      meta: t('42 · Parent', '42 岁 · 家长'),
      said: t('Concerned about phone addiction and loss of focus. Uses monitoring and restriction tools. Struggles to balance control with independence.', '担心手机成瘾和注意力下降。会用监控和限制工具，但很难在管控与独立之间取得平衡。'),
      needs: [t('Trust-based guidance', '基于信任的引导'), t('Less conflict at homework time', '写作业时少些冲突'), t('Support for self-regulation', '支持孩子学会自律')],
      tone: '#F5B56B',
    },
    {
      img: 'person-emily',
      name: 'Emily',
      meta: t('13 · Student', '13 岁 · 学生'),
      said: t('Prefers studying with peers or in a semi-social room. Feels lonely studying alone. More engaged when tasks feel interactive or shared.', '更喜欢和同伴一起或在半社交的环境里学习。一个人学习会觉得孤单，任务有互动或一起完成时更投入。'),
      needs: [t('Social presence while learning', '学习时有人陪伴'), t('Less isolation', '不那么孤单'), t('Light interaction during focus', '专注时也有轻度互动')],
      tone: '#B0DB60',
    },
  ];
  const [flipped, setFlipped] = useState<number[]>([]);
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--space-md)]">
      {people.map((p, i) => {
        const open = flipped.includes(i);
        return (
          <button
            key={p.img}
            type="button"
            onClick={() => setFlipped((f) => (open ? f.filter((x) => x !== i) : [...f, i]))}
            aria-pressed={open}
            className="group text-left rounded-3xl overflow-hidden border-0 p-0 cursor-pointer bg-[#FFF8F1] flex flex-col"
          >
            <div className="relative h-[240px] flex items-end justify-center overflow-hidden" style={{ background: `radial-gradient(circle at 50% 62%, ${p.tone} 0%, ${p.tone}66 38%, #FFF3DC 70%)` }}>
              <motion.img
                src={real(p.img)}
                alt={p.name}
                className="w-auto object-contain object-bottom"
                style={{ height: 220, maxWidth: '96%' }}
                animate={{ scale: open ? 0.92 : 1, y: open ? 6 : 0 }}
                whileHover={{ scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              />
              <span className="absolute left-4 top-4 text-left">
                <span className="block text-[1.3rem] font-bold" style={{ color: GREEN }}>{p.name}</span>
                <span className="block text-[0.8rem] [font-family:var(--font-mono)] text-[#5A5244]">{p.meta}</span>
              </span>
              <span className="absolute right-4 top-4 text-[0.7rem] rounded-full px-2 py-1 bg-white/80 text-[#5A5244]">{open ? t('Key needs', '关键需求') : t('Tap to flip', '点击翻面')}</span>
            </div>
            <div className="relative p-[var(--space-md)] min-h-[150px]">
              <AnimatePresence mode="wait">
                {open ? (
                  <motion.ul key="needs" className="m-0 pl-0 list-none flex flex-col gap-2" initial={{ opacity: 0, rotateX: -40 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, rotateX: 40 }} transition={{ duration: 0.3 }}>
                    {p.needs.map((n) => (
                      <li key={n} className="flex gap-2 text-[0.98rem]">
                        <span style={{ color: GREEN }}>✓</span>
                        {n}
                      </li>
                    ))}
                  </motion.ul>
                ) : (
                  <motion.p key="said" className="m-0 text-[0.98rem] leading-relaxed rounded-2xl p-3 border border-[#F2A54A] bg-[#FDDCA8]/60" initial={{ opacity: 0, rotateX: 40 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, rotateX: -40 }} transition={{ duration: 0.3 }}>
                    {p.said}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Affinity board: the interview notes, scattered, then sorted.        */
/* ------------------------------------------------------------------ */

export function AffinityBoard() {
  const t = useTx();
  const clusters = [
    {
      title: t('Lack of autonomy in learning', '学习中缺乏自主'),
      color: '#E2EE6F',
      ink: '#4D5B12',
      notes: [
        t('I don’t feel like I choose when I start homework.', '我不觉得什么时候写作业是我自己决定的。'),
        t('Parents often tell me exactly what to do, step by step.', '父母经常一步一步告诉我该做什么。'),
        t('I only study because I’m being reminded or forced.', '我学习只是因为被提醒或被逼。'),
        t('When I control my own pace, I feel more willing to continue.', '能自己掌握节奏时，我更愿意坚持下去。'),
        t('Strict rules make me want to avoid studying.', '规矩太严，反而让我想逃避学习。'),
      ],
    },
    {
      title: t('Homework feels slow vs digital stimulation', '作业比起数字刺激显得太慢'),
      color: '#FFC98A',
      ink: '#8A4B12',
      notes: [
        t('Homework feels slow and boring compared to my phone.', '和手机比起来，作业又慢又无聊。'),
        t('Apps give instant responses; homework gives nothing.', 'App 马上有回应，作业什么都没有。'),
        t('I lose focus when I don’t get feedback quickly.', '得不到及时反馈，我就没法专注。'),
        t('Short videos feel more rewarding than studying.', '刷短视频比学习更有满足感。'),
        t('I check my phone when I get stuck.', '一卡住我就去看手机。'),
      ],
    },
    {
      title: t('Emotional regulation during study', '学习时的情绪调节'),
      color: '#C9EBA8',
      ink: '#2F5E22',
      notes: [
        t('I use my phone when I feel bored.', '无聊的时候我就用手机。'),
        t('It helps me relax when homework is stressful.', '作业压力大时，手机能让我放松。'),
        t('I switch to my phone when I feel stuck.', '卡住的时候我会切到手机上。'),
        t('Studying makes me feel tired quickly.', '学习很快就让我觉得累。'),
        t('The phone is like a short break tool.', '手机就像一个短暂休息的工具。'),
      ],
    },
    {
      title: t('Social presence influences engagement', '有人陪伴影响投入程度'),
      color: '#D9CCF2',
      ink: '#4B3A86',
      notes: [
        t('I prefer studying when friends are also online.', '朋友也在线的时候，我更愿意学习。'),
        t('Studying alone feels isolating.', '一个人学习很孤单。'),
        t('I feel more motivated when others are around.', '身边有人时，我更有动力。'),
        t('Group study is easier than studying alone.', '一起学习比一个人学容易。'),
        t('I check messages to feel less alone.', '我看消息是为了不那么孤单。'),
      ],
    },
  ];
  const notes = useMemo(
    () => clusters.flatMap((c, ci) => c.notes.map((n, ni) => ({ id: `${ci}-${ni}`, text: n, ci }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t],
  );
  // A fixed scatter so the unsorted board looks the same each visit.
  const scatter = useMemo(() => {
    const order = notes.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % 11) - ((b * 7 + 3) % 11));
    return order.map((i, k) => ({ note: notes[i], rot: ((k * 37) % 13) - 6 }));
  }, [notes]);
  const [sorted, setSorted] = useState(false);
  const board = useRef<HTMLDivElement>(null);

  const Note = ({ text, color, ink, rot }: { text: string; color: string; ink: string; rot: number }) => (
    <motion.div
      layout
      drag
      dragConstraints={board}
      dragElastic={0.2}
      whileDrag={{ scale: 1.08, zIndex: 20, rotate: 0, boxShadow: '0 18px 30px rgba(0,0,0,0.2)' }}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="w-[150px] min-h-[110px] p-3 text-[0.82rem] leading-snug shadow-[0_6px_14px_rgba(0,0,0,0.12)] cursor-grab active:cursor-grabbing select-none"
      style={{ background: color, color: ink, rotate: rot, fontFamily: '"Comic Sans MS", "Chalkboard SE", "Kaiti SC", var(--font-ui)' }}
    >
      {text}
    </motion.div>
  );

  return (
    <div className="rounded-3xl p-[var(--space-lg)]" style={{ background: CREAM }}>
      <div className="flex items-center justify-between flex-wrap gap-[var(--space-md)] mb-[var(--space-lg)]">
        <div>
          <p className="m-0 type-caption" style={{ color: GREEN }}>{t('Affinity diagram', '亲和图')}</p>
          <p className="m-0 mt-1 text-[0.95rem] text-[var(--color-text-muted)]">{t('Twenty notes from the interviews. Drag them around, then sort them the way I did.', '二十条访谈笔记。可以随意拖动，再按我的方式归类。')}</p>
        </div>
        <button type="button" onClick={() => setSorted((s) => !s)} className="rounded-full px-5 py-2 text-white border-0 cursor-pointer text-[0.9rem] font-semibold" style={{ background: GREEN }}>
          {sorted ? t('Scatter the notes', '打散笔记') : t('Sort into clusters', '归类成组')}
        </button>
      </div>
      <div ref={board} className="relative min-h-[420px]">
        <LayoutGroup>
          {!sorted ? (
            <div className="flex flex-wrap gap-3 justify-center">
              {scatter.map(({ note, rot }) => (
                <Note key={note.id} text={note.text} color={clusters[note.ci].color} ink={clusters[note.ci].ink} rot={rot} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[var(--space-lg)]">
              {clusters.map((c, ci) => (
                <div key={ci}>
                  <motion.p layout className="m-0 mb-3 font-semibold text-[1rem] leading-tight" style={{ color: c.ink }}>
                    {t('Cluster', '组')} {ci + 1}: {c.title}
                  </motion.p>
                  <div className="flex flex-wrap gap-2">
                    {notes
                      .filter((n) => n.ci === ci)
                      .map((n, k) => (
                        <Note key={n.id} text={n.text} color={c.color} ink={c.ink} rot={(k % 2 ? 1 : -1) * 2} />
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </LayoutGroup>
      </div>
      <AnimatePresence>
        {sorted && (
          <motion.div
            className="mt-[var(--space-lg)] rounded-2xl p-[var(--space-md)] text-white"
            style={{ background: GREEN }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.4 }}
          >
            <p className="m-0 font-semibold mb-2">{t('Learning systems should:', '学习系统应该：')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[0.95rem]">
              {[t('Increase autonomy (self-driven control)', '增加自主（自己掌控）'), t('Add immediate feedback loops', '加入即时反馈'), t('Introduce game-like reward structures', '引入类似游戏的奖励机制'), t('Embed light social presence in learning', '在学习中加入轻度陪伴')].map((s) => (
                <span key={s} className="rounded-xl bg-white/12 px-3 py-2">{s}</span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Wireframe → final: drag the divider across the phone.               */
/* ------------------------------------------------------------------ */

export function WireframeCompare() {
  const t = useTx();
  const pairs = [
    { id: 'welcome', label: t('Welcome', '欢迎'), wf: 'wf-welcome', final: 'screen-onboard' },
    { id: 'name', label: t('Pick a name', '取名字'), wf: 'wf-name', final: 'screen-login' },
    { id: 'seat', label: t('Pick a seat', '选座位'), wf: 'wf-seat', final: 'screen-seat' },
    { id: 'break', label: t('Break', '休息'), wf: 'wf-break', final: 'screen-break' },
    { id: 'garden', label: t('Garden', '花园'), wf: 'wf-garden', final: 'screen-garden' },
    { id: 'settings', label: t('Settings', '设置'), wf: 'wf-settings', final: 'screen-settings' },
  ] as const;
  const [id, setId] = useState<(typeof pairs)[number]['id']>('welcome');
  const [split, setSplit] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const pair = pairs.find((p) => p.id === id) ?? pairs[0];

  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setSplit(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div className="rounded-3xl p-[var(--space-lg)] grid grid-cols-1 md:grid-cols-[1fr_auto] gap-[var(--space-xl)] items-center" style={{ background: '#F1ECE2' }}>
      <div>
        <p className="m-0 type-caption" style={{ color: GREEN }}>{t('From wireframe to final', '从线框到成品')}</p>
        <p className="m-0 mt-1 mb-[var(--space-md)] text-[1.2rem] font-semibold leading-snug max-w-md">
          {t('The lo-fi structure held. Colour, warmth and the pull handle arrived in the final pass.', '低保真的结构保留了下来，色彩、温度和拉环在最后一轮加入。')}
        </p>
        <div className="flex flex-wrap gap-2">
          {pairs.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setId(p.id);
                setSplit(50);
              }}
              className="rounded-full px-3 py-1.5 text-[0.85rem] cursor-pointer border"
              style={{ background: id === p.id ? GREEN : '#fff', color: id === p.id ? '#fff' : '#3A3C38', borderColor: id === p.id ? GREEN : 'rgba(0,0,0,0.1)' }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="m-0 mt-[var(--space-md)] type-caption text-[var(--color-text-muted)]">{t('Drag across the phone to compare.', '在手机上左右拖动进行对比。')}</p>
      </div>

      <div className="mx-auto w-[260px] rounded-[40px] p-[9px] bg-[#1C1C22] shadow-[0_24px_50px_rgba(0,0,0,0.25)]">
        <div
          ref={box}
          className="relative w-full aspect-[262/570] rounded-[32px] overflow-hidden select-none touch-none cursor-ew-resize bg-white"
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
            move(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons) move(e.clientX);
          }}
          role="slider"
          aria-label={t('Wireframe and final comparison', '线框与成品对比')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(split)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setSplit((s) => Math.max(0, s - 5));
            if (e.key === 'ArrowRight') setSplit((s) => Math.min(100, s + 5));
          }}
        >
          <AnimatePresence mode="popLayout">
            <motion.div key={pair.id} className="absolute inset-0" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <img src={real(pair.final)} alt={t('Final screen', '成品界面')} className="absolute inset-0 w-full aspect-[262/570] object-cover" draggable={false} />
              <img
                src={real(pair.wf)}
                alt={t('Wireframe', '线框')}
                className="absolute inset-0 w-full aspect-[262/570] object-cover"
                style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
                draggable={false}
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-y-0 w-[2px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.15)] pointer-events-none" style={{ left: `${split}%` }}>
            <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 left-1/2 w-9 h-9 rounded-full bg-white shadow-lg flex items-center justify-center text-[0.8rem]" style={{ color: GREEN }}>
              ⟷
            </span>
          </div>
          <span className="absolute left-3 bottom-3 text-[0.6rem] tracking-[0.18em] uppercase rounded-full px-2 py-1 bg-black/70 text-white pointer-events-none">{t('Wireframe', '线框')}</span>
          <span className="absolute right-3 bottom-3 text-[0.6rem] tracking-[0.18em] uppercase rounded-full px-2 py-1 pointer-events-none text-white" style={{ background: GREEN }}>{t('Final', '成品')}</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Every screen from the board, by flow.                               */
/* ------------------------------------------------------------------ */

export function AppGallery() {
  const t = useTx();
  const flows = [
    { id: 'onboard', label: t('1 · Onboarding', '1 · 引导'), note: t('Pull the bell to enter, then choose an animal and a name.', '拉一下铃进入，然后选一个动物头像和名字。'), screens: [['app-onboard', t('Onboarding', '引导')], ['app-login', t('Login', '登录')]] },
    {
      id: 'setup',
      label: t('2 · Setup', '2 · 设置'),
      note: t('Five questions, one per screen: start time, subjects, focus length, break length, solo or with friends.', '五个问题，一屏一个：开始时间、科目、专注时长、休息时长、一个人还是和朋友。'),
      screens: [['app-setup-1', t('Start time', '开始时间')], ['app-setup-2', t('Subjects', '科目')], ['app-setup-3', t('Focus length', '专注时长')], ['app-setup-4', t('Break length', '休息时长')], ['app-setup-5', t('Solo or friends', '独自或结伴')]],
    },
    {
      id: 'room',
      label: t('3 · Study rooms', '3 · 自习室'),
      note: t('The group room for company; the personal room for the timer, the break and the end of the night.', '小组房间提供陪伴；个人房间里是计时、休息和当晚的收尾。'),
      screens: [['app-plan', t('My plan', '我的计划')], ['app-seat', t('Pick a seat', '选座位')], ['app-bell', t('Pull to focus', '下拉专注')], ['app-focus', t('Focus', '专注')], ['app-break', t('Break', '休息')], ['app-done', t('All done', '全部完成')]],
    },
    {
      id: 'garden',
      label: t('4 · Garden', '4 · 花园'),
      note: t('Daily logs, streaks and subject history, all growing in one garden.', '每日记录、连续天数和科目历史，都长在同一座花园里。'),
      screens: [['app-garden', t('Your garden', '你的花园')], ['app-history', t('What I did', '我做了什么')], ['app-settings', t('Settings', '设置')], ['app-garden-2', t('Rewards', '奖励')]],
    },
  ];
  const [flow, setFlow] = useState(flows[0].id);
  const f = flows.find((x) => x.id === flow) ?? flows[0];
  return (
    <div className="rounded-3xl p-[var(--space-lg)] overflow-hidden" style={{ background: 'linear-gradient(135deg, #FBF1D6 0%, #EEF0C8 60%, #DDE8B8 100%)' }}>
      <div className="flex flex-wrap items-center gap-[var(--space-md)] mb-[var(--space-md)]">
        <Tabs label={t('Flow', '流程')} value={flow} onChange={setFlow} options={flows.map((x) => ({ id: x.id, label: x.label }))} />
      </div>
      <p className="m-0 mb-[var(--space-lg)] text-[1rem] max-w-2xl">{f.note}</p>
      <div className="flex gap-[var(--space-md)] overflow-x-auto pb-3 snap-x">
        <AnimatePresence mode="popLayout">
          {f.screens.map(([src, label], i) => (
            <motion.figure
              key={src}
              className="m-0 shrink-0 snap-start w-[170px] sm:w-[190px]"
              initial={{ opacity: 0, y: 40, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22, delay: i * 0.06 }}
              whileHover={{ y: -10, scale: 1.03 }}
            >
              <img src={real(src)} alt={label} className="w-full aspect-[362/782] object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,0.18)]" draggable={false} />
              <figcaption className="mt-2 text-center text-[0.85rem]" style={{ color: GREEN }}>{label}</figcaption>
            </motion.figure>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

