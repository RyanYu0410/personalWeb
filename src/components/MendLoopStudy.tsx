import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';

import { useIsPhone } from '../lib/device';
import { useTx, type Tx } from '../i18n/useTx';
import SwipeDeck from './SwipeDeck';

const ease = [0.25, 0.1, 0.25, 1] as const;
// Project colors, taken from the boards.
const GREEN = '#2D6A5C';
const DEEP = '#1F4D43';
const RUST = '#B8653A';
const MIST = '#E6EEEB';
const img = (name: string) => `./mendloop/${name}.webp`;
const DEMO = 'https://drive.google.com/file/d/1SmMexx1pLZerJH3xa50RMURwV5aeld0V/view?usp=sharing';

/* Same section shell as the Electronbot page. */
function Block({ title, headline, className = '', children }: { title: string; headline?: ReactNode; className?: string; children: ReactNode }) {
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

function Mono({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`text-[0.78rem] tracking-wide [font-family:var(--font-mono)] ${className}`}>{children}</span>;
}

function Photo({ src, alt, caption, className = '', fit = 'cover', ratio = 'aspect-[16/9]' }: { src: string; alt: string; caption?: ReactNode; className?: string; fit?: 'cover' | 'contain'; ratio?: string }) {
  return (
    <figure className={`m-0 ${className}`}>
      <img src={src} alt={alt} loading="lazy" className={`w-full ${ratio} rounded-xl bg-black/[0.04] ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} />
      {caption && <figcaption className="text-[0.78rem] tracking-wide [font-family:var(--font-mono)] mt-2 text-[var(--color-text-muted)]">{caption}</figcaption>}
    </figure>
  );
}

function NumberCard({ index, title, children }: { index: number; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="relative rounded-2xl p-[var(--space-md)] overflow-hidden border border-black/12 flex flex-col" style={{ minHeight: '9rem' }}>
      <span className="absolute top-3 right-4 font-bold leading-none pointer-events-none" style={{ fontSize: '3.8rem', color: GREEN, opacity: 0.12 }}>
        {String(index + 1).padStart(2, '0')}
      </span>
      <p className="text-[1.1rem] font-medium leading-snug relative z-10 pt-[3.2rem] m-0">{title}</p>
      {children && <div className="text-[0.95rem] text-[var(--color-text-muted)] leading-relaxed relative z-10 mt-[var(--space-xs)]">{children}</div>}
    </div>
  );
}

function Code({ file, children }: { file: string; children: string }) {
  return (
    <div className="rounded-xl overflow-hidden bg-[#111a1f] text-[#d7e2df]">
      <p className="m-0 px-4 pt-3 pb-2 text-[0.7rem] tracking-wide [font-family:var(--font-mono)] text-[#8fb3a9] border-b border-white/10">{file}</p>
      <pre className="m-0 px-4 py-3 overflow-x-auto text-[0.78rem] leading-[1.55] [font-family:var(--font-mono)]">{children}</pre>
    </div>
  );
}

/* ---------- content (English / Chinese) ---------- */

type Step = { n: string; title: string; text: string; src?: string; lane: 'vr' | 'station' };

function content(t: Tx) {
  return {
    failures: [
      { label: t('Item could not be repaired', '物品无法修复'), n: 1640 },
      { label: t('Spare parts unavailable at the session', '现场缺少备用零件'), n: 1314 },
      { label: t('Fault could not be identified', '无法找出故障'), n: 954 },
    ],
    questions: [
      { key: t('Visible', '可见'), src: 'q-visible', q: t('What broke? Who can see it on site?', '哪里坏了？现场谁能看到？'), bg: '#111' },
      { key: t('Stock', '库存'), src: 'q-stock', q: t('What can we use when standard parts are missing?', '缺少标准零件时，可以用什么代替？'), bg: '#E9DDC8' },
      { key: t('Fit', '适配'), src: 'q-fit', q: t('How can we tell if the object fits?', '怎样判断这个物件是否合适？'), bg: '#EDE6D6' },
      { key: t('Care', '维护'), src: 'q-care', q: t('Who checks access? How will it stay open?', '谁来确认通行？怎样保持畅通？'), bg: '#3b2a20' },
    ],
    service: [
      { title: t('Survey', '勘察'), text: t('Survey damage and show the other side what is needed.', '勘察损坏，并让另一方看到需要什么。') },
      { title: t('Supply', '供给'), text: t('Offer an object and check if its properties fit the need.', '提供一个物件，检查它的属性是否符合需求。') },
      { title: t('Repair', '修复'), text: t('Align and fit the part on site. Check that the route is open.', '在现场对准并装上零件，确认道路已经打通。') },
      { title: t('Accumulate', '累积'), text: t('Save the repair so the next visit can build on it.', '保存修复结果，下一次到访可以在此基础上继续。') },
    ],
    investigate: [
      { n: '1', title: t('Approach', '接近'), q: t('What is blocked? Can the other side see it?', '什么被阻断了？另一方能看到吗？'), text: t('Mark the gap, affected route, and who can explain the need on site.', '标出缺口、受影响的路线，以及现场谁能说明需求。'), tags: t('Location / blocked route / visible need', '位置 / 受阻路线 / 可见需求'), tone: GREEN },
      { n: '2', title: t('Inspect', '检查'), q: t('What size and properties are needed?', '需要什么尺寸和属性？'), text: t('Compare available materials by size, support and mounting position.', '按尺寸、支撑和安装位置比较现有材料。'), tags: t('Missing function / available material / fit conditions', '缺失功能 / 可用材料 / 适配条件'), tone: RUST },
      { n: '3', title: t('Return', '回访'), q: t('Who verifies the repair and records it?', '谁来验证修复并记录下来？'), text: t('Walk the route to confirm access, then reload to check that it remains open.', '走一遍路线确认可以通行，再重新载入，检查是否依然畅通。'), tags: t('Recheck / restore access / save state', '复查 / 恢复通行 / 保存状态'), tone: GREEN },
    ],
    principles: [
      { key: t('Legibility', '可读性'), head: t('Visible needs', '可见的需求'), text: t('Show the other side what is broken. A site marker carries the repair request.', '让另一方看到哪里坏了。现场标记承载修复请求。'), obj: ['obj-bracket', 'obj-ruler'], tone: GREEN },
      { key: t('Sightline', '视线'), head: t('Different viewpoints', '不同的视角'), text: t('One sees the site. The other has materials. One request connects the site and supply point.', '一方看得到现场，另一方手里有材料。一个请求把现场和供给点连起来。'), obj: [], tone: GREEN },
      { key: t('Material fit', '材料适配'), head: t('Match what the gap needs', '匹配缺口的需要'), text: t('Give immediate feedback so the supplier can retry.', '即时反馈，让供给方可以重试。'), obj: ['obj-plate'], tone: RUST },
      { key: t('Responsibility', '责任'), head: t('Verification', '验证'), text: t('Cross the repaired route, then save the result. On the next visit, the repaired route can be used again.', '走过修好的路线，然后保存结果。下次到访时，这条路仍然可以通行。'), obj: ['obj-glove'], tone: GREEN },
    ],
    roles: [
      { name: t('Field Surveyor', '现场勘察者'), text: t('Find and report the break.', '找到并报告断口。'), src: 'out-survey' },
      { name: t('Material Supplier', '材料供给者'), text: t('Offer a suitable material.', '提供合适的材料。'), src: 'out-supply' },
      { name: t('Repairer', '修复者'), text: t('Rotate and fit the part.', '旋转并装上零件。'), src: 'out-repair' },
      { name: t('Verifier', '验证者'), text: t('Cross to verify access.', '走过去验证通行。'), src: 'out-return' },
    ],
    slots: [
      { name: t('Old key', '旧钥匙'), props: t('Rigid / long', '坚硬 / 细长'), use: t('Bridge span', '桥面'), built: true },
      { name: t('Checkered cloth', '格子布'), props: t('Flexible', '柔软'), use: t('Cover or sail', '遮盖或船帆'), built: false },
      { name: t('Ceramic cup', '陶瓷杯'), props: t('Hollow', '中空'), use: t('Channel or hold', '导流或盛放'), built: false },
      { name: t('Small stone', '小石头'), props: t('Heavy', '沉重'), use: t('Ballast or anchor', '压重或锚固'), built: false },
    ],
    blueprint: [
      { stage: t('Need', '需求'), front: t('Spot gap', '发现缺口'), touch: t('Marker', '标记'), back: t('Log need', '记录需求') },
      { stage: t('Contribution', '贡献'), front: t('Submit', '提交'), touch: t('Station', '扫描台'), back: t('Check fit', '检查适配') },
      { stage: t('Assembly', '装配'), front: t('Align part', '对准零件'), touch: t('Slot', '插槽'), back: t('Check pose', '检查姿态') },
      { stage: t('Continuity', '延续'), front: t('Cross', '通过'), touch: t('Arrival light', '到达灯'), back: t('Save', '保存') },
    ],
    flow: [
      { n: '01', title: t('Enter', '进入'), text: t('Explore the ruins. Find the broken bridge.', '探索废墟，找到断桥。'), src: 'flow-enter', lane: 'vr' },
      { n: '02', title: t('Survey', '勘察'), text: t('Read the marker. Request a repair.', '读取标记，发出修复请求。'), src: 'flow-survey', lane: 'vr' },
      { n: '03', title: t('Offer', '提供'), text: t('Choose a key, cloth, cup or stone.', '选择钥匙、布、杯子或石头。'), src: 'flow-offer', lane: 'station' },
      { n: '04', title: t('Align', '对准'), text: t('Grab and rotate the key. Bring it to the slot.', '抓住并旋转钥匙，把它放到槽口。'), src: 'flow-align', lane: 'vr' },
      { n: '05', title: t('Mend', '修补'), text: t('Fit the part to reopen the route and save it.', '装上零件，重新打通道路并保存。'), src: 'flow-mend', lane: 'vr' },
      { n: '06', title: t('Cross & return', '通过与回访'), text: t('Cross to verify. Reload to restore the repair.', '走过去验证，重新载入后修复依然保留。'), lane: 'vr' },
    ] as Step[],
    gates: {
      '03': { q: t('Material match?', '材料匹配？'), no: t('No: a red light, offer another object', '否：亮红灯，换一个物件') },
      '04': { q: t('Position + angle match?', '位置和角度匹配？'), no: t('No: adjust. The part stays in hand', '否：调整，零件留在手中') },
    } as Record<string, { q: string; no: string }>,
    states: [t('Survey', '勘察'), t('Requested', '已请求'), t('Delivered', '已送达'), t('Carrying', '携带中'), t('Repaired', '已修复'), t('Complete', '完成')],
    outcome: [
      { src: 'out-survey', name: t('Survey', '勘察'), text: t('Before repair. Find the break that blocks the route.', '修复前：找到阻断道路的断口。') },
      { src: 'out-supply', name: t('Supply', '供给'), text: t('Offer one of four objects. A red light prompts a retry.', '从四个物件中选一个提供。亮红灯表示需要重试。') },
      { src: 'out-repair', name: t('Repair', '修复'), text: t('After repair. The fitted key makes the bridge walkable.', '修复后：装好的钥匙让桥可以通行。') },
      { src: 'out-return', name: t('Return', '回访'), text: t('Cross to verify the repair. Return to find the route open.', '走过去验证修复，回来时道路依然畅通。') },
    ],
  };
}

/* Loose collage of the inspiration cut-outs, the way the cover board uses them. */
function Collage({ t }: { t: Tx }) {
  const pieces: { src: string; alt: string; style: CSSProperties; label?: string }[] = [
    { src: 'insp-wall', alt: t('Broken blue wall', '破损的蓝色墙体'), style: { left: '1%', top: '34%', width: '23%' }, label: t('Visible damage', '可见的损坏') },
    { src: 'insp-rubble', alt: t('Pile of rubble', '一堆碎石'), style: { left: '4%', top: '10%', width: '19%' } },
    { src: 'insp-towers', alt: t('Skyscrapers in black and white', '黑白的摩天楼'), style: { left: '23%', top: '16%', width: '16%' }, label: t('Unused material', '闲置的材料') },
    { src: 'insp-hands', alt: t('Two hands holding a small garden', '双手捧着一座小花园'), style: { left: '38%', top: '14%', width: '21%' }, label: t('Shared care', '共同照料') },
    { src: 'obj-nut', alt: t('Rusty hex nut', '生锈的六角螺母'), style: { left: '60%', top: '12%', width: '10%' } },
    { src: 'obj-plank', alt: t('Weathered wooden plank', '风化的木板'), style: { left: '63%', top: '50%', width: '15%' } },
    { src: 'obj-plate', alt: t('Metal mending plate', '金属连接片'), style: { left: '58%', top: '72%', width: '13%' } },
    { src: 'obj-washer', alt: t('Galvanized washer', '镀锌垫圈'), style: { left: '79%', top: '16%', width: '10%' } },
    { src: 'obj-arrow', alt: t('Painted wooden arrow sign', '手绘木质箭头牌'), style: { left: '81%', top: '56%', width: '16%' }, label: t('Material fit', '材料适配') },
  ];
  return (
    <div className="relative w-full rounded-2xl overflow-hidden mt-[var(--space-lg)]" style={{ background: MIST, aspectRatio: '16 / 7' }}>
      {pieces.map((p) => (
        <figure key={p.src} className="absolute m-0" style={p.style}>
          <img src={img(p.src)} alt={p.alt} loading="lazy" className="w-full h-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.18)]" />
          {p.label && (
            <figcaption className="absolute left-2 bottom-2 px-2 py-0.5 rounded bg-white/90 text-[0.62rem] font-bold tracking-widest uppercase" style={{ color: DEEP }}>
              {p.label}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

function StepCard({ step, t }: { step: Step; t: Tx }) {
  const station = step.lane === 'station';
  return (
    <div className="flex gap-[var(--space-sm)] rounded-2xl border p-[var(--space-sm)] bg-white" style={{ borderColor: station ? `${RUST}55` : 'rgb(0 0 0 / 0.1)' }}>
      {step.src ? (
        <img src={img(step.src)} alt={t(`${step.title} in the headset`, `头显中的画面：${step.title}`)} loading="lazy" className="w-28 sm:w-36 shrink-0 aspect-[16/10] object-cover rounded-lg" />
      ) : (
        <div className="w-28 sm:w-36 shrink-0 aspect-[16/10] rounded-lg flex items-center justify-center text-white text-[0.8rem] font-semibold" style={{ background: DEEP }}>
          {t('Route open', '道路畅通')}
        </div>
      )}
      <div className="py-1 min-w-0">
        <p className="m-0 text-[1.05rem] font-semibold">
          <span style={{ color: station ? RUST : GREEN }}>{step.n}</span> {step.title}
        </p>
        <p className="m-0 text-[0.92rem] text-[var(--color-text-muted)] leading-snug">{step.text}</p>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function MendLoopStudy() {
  const isPhone = useIsPhone();
  const t = useTx();
  const c = content(t);
  const maxFail = Math.max(...c.failures.map((f) => f.n));

  return (
    <>
      {/* hero */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mb-[var(--space-xxxl)] items-start">
        <div className="flex-1 min-w-0 pt-[var(--space-md)]">
          <h1 className="type-h1">Mend Loop</h1>
          <div className="flex gap-[var(--space-md)] mt-[var(--space-lg)] flex-wrap">
            <span className="type-caption">2026</span>
            <span className="type-caption">{t('Co-op VR game · Physical interaction', '合作式 VR 游戏 · 实体交互')}</span>
          </div>
          <div className="flex gap-[var(--space-sm)] flex-wrap mt-[var(--space-lg)]">
            {['Unity', 'OpenXR', t('Service design', '服务设计')].map((tag) => (
              <span key={tag} className="font-mono text-[0.65rem] tracking-widest uppercase px-3 py-1 rounded-full border border-black/18 text-[var(--color-text-muted)]">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="w-full md:w-[55%] shrink-0 relative">
          <img src={img('hero')} alt={t('In the headset: an oversized rusty key held over the gap in a bridge', '头显画面：一把巨大的生锈钥匙悬在桥的缺口上方')} className="w-full rounded-xl object-cover" style={{ aspectRatio: '4 / 3' }} />
          <img src={img('player')} alt="" aria-hidden className="absolute bottom-0 -left-[5%] w-[34%] h-auto pointer-events-none drop-shadow-[0_18px_30px_rgba(0,0,0,0.3)]" />
        </div>
      </div>

      {/* overview */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mt-[var(--space-xxxl)] mb-[var(--space-xxxl)] items-start py-[var(--space-xxl)] px-[var(--space-md)] border-t border-b border-black/8">
        <h3 className="shrink-0 pt-[3px] text-[var(--color-text-muted)]" style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.25rem)', letterSpacing: '0.04em' }}>
          {t('Overview', '概述')}
        </h3>
        <p className="leading-relaxed max-w-2xl ml-auto" style={{ fontSize: 'clamp(1rem, 1.3vw, 1.15rem)' }}>
          {t(
            'In this co-op VR game, players in headsets find damage and request repairs. Others scan everyday objects at a physical station to make in-game parts. Each repair lasts as strangers rebuild a shared world. Mend Loop is a service for shared repair with reused, nonstandard materials.',
            '在这款合作式 VR 游戏里，戴头显的玩家寻找损坏之处并发出修复请求；其他人在实体扫描台扫描日常物件，把它们变成游戏中的零件。每一次修复都会保留下来，陌生人一起重建一个共享的世界。Mend Loop 是一项用回收的、非标准材料进行共同修复的服务。',
          )}
        </p>
      </div>

      {/* statement + inspiration */}
      <motion.div className="mb-[var(--space-xxxl)]" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.8, ease }}>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>{t('Everyday repair,', '日常修复，')}</p>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)', color: GREEN }}>{t('shared responsibility', '共同的责任')}</p>
        <p className="font-bold leading-[1.1] tracking-tight text-right" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>{t('and collective care.', '与集体的照料。')}</p>
        {isPhone ? <Photo src={img('insp-arch')} alt={t('Reclaimed timber stacked under a brick arch', '砖拱下堆放的回收木材')} ratio="aspect-[4/3]" className="mt-[var(--space-lg)]" /> : <Collage t={t} />}
        <p className="text-[1rem] text-[var(--color-text-muted)] leading-relaxed max-w-3xl mt-[var(--space-md)]">
          {t(
            'Local damage can block public guidance or access and stall daily use. Reclaimed wood and everyday objects offer shapes and properties that can replace standard parts. Fit depends on size, condition and load capacity.',
            '局部损坏会阻断公共指引或通行，让日常使用停滞。回收木材和日常物件的形状与属性，可以替代标准零件。是否合适取决于尺寸、状况和承重能力。',
          )}
        </p>
      </motion.div>

      {/* case + data */}
      <Block title={t('Repair as a collective practice', '修复是一种集体实践')}>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-[var(--space-xl)] items-center mb-[var(--space-xxl)]">
          <div className="relative">
            <Photo src={img('case-stop-sign')} alt={t('A stop sign on a timber post and makeshift base at a New Orleans street corner', '新奥尔良街角，一块立在木桩和临时底座上的停车标志')} ratio="aspect-square" caption={t('Volunteer-made sign / New Orleans, 2006', '志愿者自制的标志 / 新奥尔良，2006')} />
            <img src={img('obj-arrow')} alt="" aria-hidden className="absolute right-0 md:-right-[6%] bottom-[12%] w-[34%] drop-shadow-[0_10px_18px_rgba(0,0,0,0.25)]" />
          </div>
          <div>
            <Label tone={GREEN}>{t('Case / everyday repair · New Orleans, 2006', '案例 / 日常修复 · 新奥尔良，2006')}</Label>
            <p className="text-[1.2rem] leading-relaxed m-0 mb-[var(--space-md)]">
              {t('After Hurricane Katrina, volunteers restored a corner stop sign with a timber post and makeshift base.', '卡特里娜飓风之后，志愿者用一根木桩和临时底座，把街角的停车标志重新立了起来。')}
            </p>
            <p className="text-[1.2rem] leading-relaxed m-0 mb-[var(--space-md)]">
              {t('I began to ask how strangers could understand repair needs and turn everyday objects into shared resources.', '我开始思考：陌生人如何理解修复的需求，并把日常物件变成共享的资源？')}
            </p>
            <p className="text-[1rem] leading-relaxed m-0 text-[var(--color-text-muted)]">
              {t('Everyday materials can restore public functions. Shared repair means seeing the need, matching materials, and checking that the fix holds.', '日常材料可以恢复公共功能。共同修复意味着看见需求、匹配材料，并确认修复经得住使用。')}
            </p>
          </div>
        </div>

        <div className="rounded-2xl p-[var(--space-lg)]" style={{ background: MIST }}>
          <div className="flex items-baseline justify-between flex-wrap gap-2 mb-[var(--space-md)]">
            <Label tone={DEEP}>{t('Data', '数据')}</Label>
            <Mono className="text-[var(--color-text-muted)]">{t('RepairMonitor 2024 · logged repairs', 'RepairMonitor 2024 · 修复记录')}</Mono>
          </div>
          <div className="grid grid-cols-3 gap-[var(--space-md)] mb-[var(--space-md)]">
            {[
              ['62%', t('Successful repairs', '修复成功')],
              ['37,000+', t('Repair records', '条修复记录')],
              ['215', t('Participating repair cafés', '家参与的修理咖啡馆')],
            ].map(([v, l]) => (
              <div key={v}>
                <p className="m-0 font-bold leading-none tracking-tight" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.8rem)', color: DEEP }}>{v}</p>
                <p className="m-0 mt-1 text-[0.9rem]">{l}</p>
              </div>
            ))}
          </div>
          <div className="flex h-3 rounded-full overflow-hidden mb-2" role="img" aria-label={t('62% successful, 13% advice given, 25% unsuccessful', '62% 成功，13% 提供建议，25% 未成功')}>
            <span style={{ width: '62%', background: GREEN }} />
            <span style={{ width: '13%', background: '#9CC3B7' }} />
            <span style={{ width: '25%', background: RUST }} />
          </div>
          <p className="m-0 mb-[var(--space-lg)] text-[0.85rem] font-semibold" style={{ color: DEEP }}>{t('62% successful / 13% advice given / 25% unsuccessful', '62% 成功 / 13% 提供建议 / 25% 未成功')}</p>
          <Label tone={DEEP}>{t('Reported reasons for failure', '报告的失败原因')}</Label>
          <div className="flex flex-col gap-2">
            {c.failures.map((f) => (
              <div key={f.n} className="grid grid-cols-[1fr_1.1fr_auto] sm:grid-cols-[1.4fr_1fr_auto] gap-3 items-center text-[0.92rem]">
                <span>{f.label}</span>
                <span className="h-2.5 rounded-sm" style={{ width: `${(f.n / maxFail) * 100}%`, background: GREEN }} />
                <span className="font-semibold tabular-nums" style={{ color: DEEP }}>{f.n.toLocaleString()}×</span>
              </div>
            ))}
          </div>
        </div>
      </Block>

      {/* questions + service */}
      <Block title={t('Questions', '问题')}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--space-md)] mb-[var(--space-xxl)]">
          {c.questions.map((q) => (
            <figure key={q.src} className="m-0">
              <div className="aspect-square rounded-full overflow-hidden flex items-center justify-center" style={{ background: q.bg }}>
                <img src={img(q.src)} alt={q.key} loading="lazy" className="w-full aspect-square object-cover" />
              </div>
              <figcaption className="mt-[var(--space-sm)]">
                <span className="inline-block px-2 py-0.5 rounded text-white text-[0.8rem] font-bold mb-1" style={{ background: GREEN }}>{q.key}</span>
                <p className="m-0 text-[0.95rem] leading-snug">{q.q}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <Label>{t('The service', '服务流程')}</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--space-md)]">
          {c.service.map((s, i) => (
            <NumberCard key={i} index={i} title={s.title}>{s.text}</NumberCard>
          ))}
        </div>
      </Block>

      {/* investigate */}
      <Block
        title={t('Investigate', '调研')}
        headline={t('Damaged signs interrupt wayfinding. Missing parts interrupt use. Can a substitute restore the lost function?', '损坏的标志打断寻路，缺失的零件打断使用。替代品能否恢复失去的功能？')}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.6fr] gap-[var(--space-xl)] items-start">
          <Photo src={img('signs')} alt={t('A cluster of damaged road signs leaning on each other', '一堆互相倚靠的损坏路牌')} ratio="aspect-[3/4]" />
          <div className="flex flex-col">
            {c.investigate.map((s, i) => (
              <div key={s.n} className={`grid grid-cols-[3rem_1fr] gap-[var(--space-md)] py-[var(--space-md)] ${i > 0 ? 'border-t border-black/10' : ''}`}>
                <span className="w-12 h-12 rounded-md text-white text-[1.4rem] font-bold flex items-center justify-center" style={{ background: s.tone }}>{s.n}</span>
                <div>
                  <p className="m-0 text-[1.15rem] font-semibold tracking-wide uppercase" style={{ color: DEEP }}>{s.title}</p>
                  <p className="m-0 italic font-medium" style={{ color: RUST }}>“{s.q}”</p>
                  <p className="m-0 mt-1 text-[1rem]">{s.text}</p>
                  <p className="m-0 mt-2 inline-block px-3 py-1 rounded text-[0.85rem]" style={{ background: MIST }}>{s.tags}</p>
                </div>
              </div>
            ))}
            <div className="mt-[var(--space-md)] rounded-2xl p-[var(--space-md)] grid grid-cols-[1fr_auto] gap-[var(--space-md)] items-center" style={{ background: MIST }}>
              <div>
                <Label tone={DEEP}>{t('Role scenarios', '角色场景')}</Label>
                <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.95rem]">
                  <dt className="type-caption pt-[3px]">{t('Surveyor', '勘察者')}</dt><dd className="m-0">{t('Spot the gap. Report and recheck.', '发现缺口，报告并复查。')}</dd>
                  <dt className="type-caption pt-[3px]">{t('Supplier', '供给者')}</dt><dd className="m-0">{t('See available items. Offer and check fit.', '查看可用物件，提供并检查是否合适。')}</dd>
                </dl>
              </div>
              <img src={img('roles')} alt={t('Hands from both sides placing pieces into a shared map', '两边的手把碎片放进一张共享地图')} loading="lazy" className="w-28 sm:w-36" />
            </div>
          </div>
        </div>
      </Block>

      {/* synthesize */}
      <Block title={t('Synthesize', '归纳')} headline={<>{t('Different abilities.', '能力各不相同，')} <span style={{ color: GREEN }}>{t('One shared repair.', '修复共同完成。')}</span></>}>
        <div className="flex flex-col mb-[var(--space-xxl)]">
          {c.principles.map((p) => (
            <div key={p.key} className="grid grid-cols-[1fr_auto] gap-[var(--space-md)] items-center py-[var(--space-md)] border-t border-black/10 pl-[var(--space-md)]" style={{ borderLeft: `4px solid ${p.tone}` }}>
              <div>
                <p className="m-0 text-[0.85rem] font-bold tracking-widest uppercase" style={{ color: p.tone }}>{p.key}</p>
                <p className="m-0 text-[1.1rem] font-medium">{p.head}</p>
                <p className="m-0 text-[0.95rem] text-[var(--color-text-muted)]">{p.text}</p>
              </div>
              <div className="flex gap-2">
                {p.obj.map((o) => <img key={o} src={img(o)} alt="" aria-hidden loading="lazy" className="w-16 sm:w-24" />)}
              </div>
            </div>
          ))}
        </div>
        <Label>{t('Role handoff', '角色交接')}</Label>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-[var(--space-md)] mb-[var(--space-md)]">
          {c.roles.map((r) => (
            <figure key={r.src} className="m-0">
              <img src={img(r.src)} alt={t(`${r.name} view`, `${r.name}视角`)} loading="lazy" className="w-full aspect-[16/10] object-cover rounded-xl" />
              <p className="m-0 mt-2 text-[1.05rem] font-semibold" style={{ color: DEEP }}>{r.name}</p>
              <p className="m-0 text-[0.9rem] text-[var(--color-text-muted)]">{r.text}</p>
            </figure>
          ))}
        </div>
        <p className="m-0 rounded-2xl px-[var(--space-lg)] py-[var(--space-md)] text-center text-[1.05rem]" style={{ background: MIST }}>
          {t('In VR, the gap feels large and a small key becomes a bridge span.', '在 VR 里，缺口显得巨大，一把小钥匙就能变成一段桥面。')}
          <br className="hidden sm:block" /> {t('At the physical station, anyone can offer an object without a headset.', '在实体扫描台前，任何人不戴头显也能提供物件。')}
        </p>
      </Block>

      {/* physical input */}
      <Block title={t('Physical input / digital repair', '实体输入 / 数字修复')}>
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-[var(--space-xl)] items-center mb-[var(--space-xl)]">
          <div className="rounded-2xl p-[var(--space-md)] flex items-center justify-center" style={{ background: MIST }}>
            <img src={img('station')} alt={t('Scan station render: a long table with four slots and a live match light', '扫描台渲染图：带四个槽位和实时匹配灯的长桌')} loading="lazy" className="w-full max-w-[560px]" />
          </div>
          <div>
            <p className="text-[1.1rem] leading-relaxed mb-[var(--space-md)]">
              {t(
                'The scan station connects physical contributions to virtual repair. Four slots, fit by context. In the desktop prototype, preset objects test the match rule. A red light keeps the request open for another offer.',
                '扫描台把实体的贡献连接到虚拟的修复。四个槽位，按情境适配。在桌面原型中，用预设物件测试匹配规则；亮起红灯时，请求保持开放，等待下一次提供。',
              )}
            </p>
            <div className="grid grid-cols-2 gap-[var(--space-sm)]">
              {c.slots.map((s) => (
                <div key={s.name} className="rounded-xl border px-3 py-2" style={{ borderColor: s.built ? `${GREEN}66` : 'rgb(0 0 0 / 0.1)', background: s.built ? `${GREEN}0F` : undefined }}>
                  <p className="m-0 text-[0.95rem] font-semibold">{s.name}</p>
                  <p className="m-0 text-[0.82rem] text-[var(--color-text-muted)]">{s.props} → {s.use}</p>
                  <Mono className={s.built ? '' : 'text-[var(--color-text-muted)]'}>{s.built ? t('built', '已实现') : t('concept', '概念')}</Mono>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto mb-[var(--space-xl)]">
          <table className="w-full min-w-[560px] border-collapse text-left text-[0.92rem]">
            <thead>
              <tr className="border-b border-black/20">
                <th className="type-caption py-2 font-normal w-[22%]">{t('Stage', '阶段')}</th>
                <th className="type-caption py-2 font-normal">{t('Frontstage', '前台')}</th>
                <th className="type-caption py-2 font-normal">{t('Touchpoint', '触点')}</th>
                <th className="type-caption py-2 font-normal">{t('Backstage', '后台')}</th>
              </tr>
            </thead>
            <tbody>
              {c.blueprint.map((b) => (
                <tr key={b.stage} className="border-b border-black/8">
                  <td className="py-3 font-semibold uppercase tracking-wide text-[0.85rem]" style={{ color: DEEP }}>{b.stage}</td>
                  <td className="py-3">{b.front}</td>
                  <td className="py-3">{b.touch}</td>
                  <td className="py-3">{b.back}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)]">
          <div className="rounded-2xl border border-black/10 p-[var(--space-lg)] bg-black/[0.03] relative overflow-hidden">
            <Label tone={GREEN}>{t('Cooperative handoff', '合作交接')}</Label>
            <p className="m-0 text-[1rem] leading-relaxed max-w-[28rem]">
              {t(
                'The surveyor reports the break and verifies the route. The supplier chooses an object and adjusts the offer when the station signals a mismatch. One repair request connects both roles.',
                '勘察者报告断口并验证路线；供给者挑选物件，在扫描台提示不匹配时调整。一个修复请求把两个角色连在一起。',
              )}
            </p>
            <img src={img('handoff')} alt={t('Two hands passing a small part', '两只手传递一个小零件')} loading="lazy" className="w-48 mt-[var(--space-md)] ml-auto block" />
          </div>
          <div className="rounded-2xl border border-black/10 p-[var(--space-lg)] bg-black/[0.03]">
            <Label tone={GREEN}>{t('Proposed VR controls', '设想的 VR 操作')}</Label>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-[1rem]">
              <dt className="font-semibold" style={{ color: RUST }}>{t('Trigger', '扳机键')}</dt><dd className="m-0">{t('Select / grab / place', '选择 / 抓取 / 放置')}</dd>
              <dt className="font-semibold" style={{ color: GREEN }}>{t('Joystick left / right', '摇杆左 / 右')}</dt><dd className="m-0">{t('Turn in 15° steps', '每次转动 15°')}</dd>
            </dl>
            <img src={img('quest3')} alt={t('Meta Quest 3 headset', 'Meta Quest 3 头显')} loading="lazy" className="w-40 mt-[var(--space-md)] ml-auto block" />
          </div>
        </div>
      </Block>

      {/* user flow */}
      <Block title={t('User flow', '用户流程')} headline={t('Visible needs, timely matching, verified repair.', '可见的需求，及时的匹配，经过验证的修复。')}>
        <div className="flex gap-[var(--space-md)] mb-[var(--space-md)] flex-wrap">
          <span className="px-3 py-1 rounded text-white text-[0.85rem] font-semibold" style={{ background: GREEN }}>{t('Field surveyor / VR role', '现场勘察者 / VR 角色')}</span>
          <span className="px-3 py-1 rounded text-white text-[0.85rem] font-semibold" style={{ background: RUST }}>{t('Material supplier / physical station', '材料供给者 / 实体扫描台')}</span>
        </div>
        <ol className="m-0 p-0 list-none flex flex-col gap-[var(--space-sm)] max-w-3xl">
          {c.flow.map((s) => (
            <li key={s.n} className={s.lane === 'station' ? 'sm:ml-[18%]' : ''}>
              <StepCard step={s} t={t} />
              {c.gates[s.n] && (
                <div className="flex items-center gap-3 py-2 pl-6 text-[0.88rem]">
                  <span className="px-2 py-0.5 rounded border font-semibold" style={{ borderColor: GREEN, color: DEEP }}>◇ {c.gates[s.n].q}</span>
                  <span style={{ color: GREEN }}>{t('Yes ↓', '是 ↓')}</span>
                  <span style={{ color: RUST }}>{c.gates[s.n].no}</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      </Block>

      {/* build */}
      <Block title={t('Making repair tangible', '让修复变得可触摸')}>
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-[var(--space-xl)] items-center mb-[var(--space-xxl)]">
          <div className="rounded-2xl p-[var(--space-md)]" style={{ background: MIST }}>
            <img src={img('bridge')} alt={t('Footbridge render: approach, darker repair span, far landing', '人行桥渲染图：引桥、颜色较深的修复桥段、对岸平台')} loading="lazy" className="w-full" />
          </div>
          <div>
            <Label tone={GREEN}>{t('Blender / modular environment', 'Blender / 模块化场景')}</Label>
            <div className="flex gap-2 mb-[var(--space-md)] flex-wrap">
              {[[t('Approach', '引桥'), MIST, DEEP], [t('Repair span', '修复桥段'), '#F2D8CB', RUST], [t('Far landing', '对岸平台'), MIST, DEEP]].map(([label, bg, fg]) => (
                <span key={label} className="px-3 py-1 rounded text-[0.8rem] font-bold uppercase tracking-wide" style={{ background: bg, color: fg }}>{label}</span>
              ))}
            </div>
            <p className="m-0 text-[1.05rem] leading-relaxed mb-[var(--space-sm)]">
              {t(
                'The two landings stay in place. Only the damaged span needs a replacement. Fitting the new span restores the deck and reopens the crossing.',
                '两端的平台保持不动，只有损坏的桥段需要替换。装上新桥段后，桥面恢复，通道重新打开。',
              )}
            </p>
            <Mono className="text-[var(--color-text-muted)]">{t('MendFootbridge.blend / 3 editable modules', 'MendFootbridge.blend / 3 个可编辑模块')}</Mono>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-[var(--space-xl)] items-center mb-[var(--space-xxl)]">
          <Photo src={img('sketch')} alt={t('Pencil sketch: a person puts a key on the table, a person in a headset receives it', '铅笔草图：一个人把钥匙放在桌上，戴头显的人接收到它')} ratio="aspect-[14/5]" fit="contain" />
          <div className="flex flex-col gap-[var(--space-md)]">
            <div>
              <Label tone={RUST}>{t('Supplier / at the table', '供给者 / 在桌前')}</Label>
              <p className="m-0 -mt-2">{t('The supplier places a key in the tray. A light at the station signals whether it fits the request.', '供给者把钥匙放进托盘，扫描台上的灯提示它是否符合请求。')}</p>
            </div>
            <div>
              <Label tone={GREEN}>{t('Surveyor / in the headset', '勘察者 / 在头显中')}</Label>
              <p className="m-0 -mt-2">{t('A match delivers the repair part. The surveyor aligns it with the missing span and tests the crossing.', '匹配成功后，修复零件被送达。勘察者把它对准缺失的桥段，并试走一遍。')}</p>
            </div>
          </div>
        </div>

        <Label>{t('Modeling', '建模')}</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-md)]">
          <Photo src={img('blender-bridge')} alt={t('Blender: bridge build with the repair span highlighted', 'Blender：桥梁搭建，修复桥段高亮')} caption={t('Bridge build', '桥梁搭建')} />
          <Photo src={img('blender-station')} alt={t('Blender: scan station table and slots', 'Blender：扫描台桌面与槽位')} caption={t('Scan station', '扫描台')} />
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-[var(--space-md)]">
          <Photo src={img('parts')} alt={t('Deck, rail and bolt parts', '桥面、栏杆与螺栓零件')} caption={t('Deck, rails, bolts', '桥面、栏杆、螺栓')} ratio="aspect-square" />
          <Photo src={img('key-tex')} alt={t('Two rusty key models', '两把生锈钥匙的模型')} caption={t('Metal', '金属')} ratio="aspect-square" />
          <Photo src={img('ceramic-tex')} alt={t('Ceramic texture', '陶瓷贴图')} caption={t('Ceramic', '陶瓷')} ratio="aspect-square" />
          <Photo src={img('rock-tex')} alt={t('Rock texture', '岩石贴图')} caption={t('Rock', '岩石')} ratio="aspect-square" />
          <Photo src={img('socket')} alt={t('Repair socket model with clamp rails', '带夹轨的修复槽模型')} caption={t('Repair socket', '修复槽')} ratio="aspect-square" />
          <Photo src={img('marker')} alt={t('Survey marker model with a beacon housing', '带信标外壳的勘察标记模型')} caption={t('Survey marker', '勘察标记')} ratio="aspect-square" />
        </div>
        <p className="m-0 mt-[var(--space-md)] text-[0.95rem] text-[var(--color-text-muted)]">
          {t(
            'Material → prefab: mesh → material → scale → collider → prefab. Cloth, slot and marker modeled in Blender.',
            '材料 → 预制体：网格 → 材质 → 缩放 → 碰撞体 → 预制体。布、槽位和标记均在 Blender 中建模。',
          )}
        </p>
      </Block>

      {/* programming */}
      <Block title={t('From fit to persistence', '从适配到持久保存')}>
        <div className="flex flex-wrap items-center gap-2 mb-[var(--space-xl)]">
          {c.states.map((s, i) => (
            <span key={s} className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[0.9rem] font-medium" style={{ background: i === c.states.length - 1 ? GREEN : MIST, color: i === c.states.length - 1 ? 'white' : DEEP }}>{s}</span>
              {i < c.states.length - 1 && <span className="text-[var(--color-text-muted)]">→</span>}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--space-xl)] mb-[var(--space-xxl)]">
          <div>
            <Label tone={GREEN}>{t('Placement gates', '放置判定')}</Label>
            <Code file={t('MendRepairSession.cs · distance and angle checks', 'MendRepairSession.cs · 距离与角度检查')}>{`float distance = Vector3.Distance(
    part.transform.position, socket.position);
if (distance > maximumDistance)
{
    SetFeedback("Move the part closer to the socket before placing it.");
}
float angle = Quaternion.Angle(
    part.transform.rotation, socket.rotation);
if (angle > maximumAngle)
{
    SetFeedback("The part angle is not aligned with the socket.");
}`}</Code>
            <p className="m-0 mt-2 text-[0.95rem]">{t('Both checks must pass. A failed fit keeps the part in hand.', '两项检查都必须通过。没装上时，零件会留在手中。')}</p>
          </div>
          <div>
            <Label tone={GREEN}>{t('A repair survives the return', '修复在回访后依然保留')}</Label>
            <Code file={t('MendRepairSession.cs · versioned JSON save', 'MendRepairSession.cs · 带版本号的 JSON 存档')}>{`SavePayload payload = new SavePayload
{
    schema = SaveSchemaVersion,
    stage = Stage == MendRepairStage.Complete
        ? CompleteStageName : RepairedStageName,
    materialId = selectedMaterial == null
        ? string.Empty : selectedMaterial.id ?? string.Empty
};
// …
Stage = MendRepairStage.Repaired;
ApplyRepairedPresentation();
bool saved = PersistProgress(out saveError);`}</Code>
            <p className="m-0 mt-2 text-[0.95rem]">{t('Commit only after a successful placement. Only Repaired or Complete is saved.', '只有放置成功后才写入存档，且只保存“已修复”或“完成”两种状态。')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-[var(--space-xl)] items-start mb-[var(--space-xxl)]">
          <div>
            <Label>{t('Scene parameters', '场景参数')}</Label>
            <div className="grid grid-cols-3 gap-[var(--space-sm)]">
              {[[t('Survey', '勘察'), '8 m'], [t('Pickup', '拾取'), '2.5 m'], [t('Place', '放置'), '1.4 m'], [t('Angle', '角度'), '20°'], [t('Exit', '离开'), '3 m'], [t('Facing', '朝向'), '0.55']].map(([k, v]) => (
                <div key={v} className="rounded-xl border border-black/10 bg-black/[0.03] px-3 py-2">
                  <p className="m-0 type-caption text-[0.7rem]">{k}</p>
                  <p className="m-0 text-[1.2rem] font-semibold" style={{ color: DEEP }}>{v}</p>
                </div>
              ))}
            </div>
            <p className="m-0 mt-2 text-[0.9rem] text-[var(--color-text-muted)]">{t('Q / R rotates the held part 15° around local Y. Values from MendLoopRuins.unity.', '按 Q / R 让手中的零件绕自身 Y 轴转动 15°。数值来自 MendLoopRuins.unity。')}</p>
          </div>
          <div>
            <Label>{t('VR / technical architecture', 'VR / 技术架构')}</Label>
            <div className="rounded-xl text-white text-center py-3 font-semibold" style={{ background: GREEN }}>OpenXR Loader / XR Management</div>
            <div className="grid grid-cols-3 gap-[var(--space-sm)] my-[var(--space-sm)]">
              {[[t('Head pose', '头部姿态'), 'XRNode.Head'], [t('Left input', '左手输入'), 'LeftHand'], [t('Right input', '右手输入'), 'RightHand']].map(([label, s]) => (
                <div key={s} className="rounded-xl border border-black/10 bg-white text-center py-2">
                  <p className="m-0 text-[0.85rem] font-bold uppercase tracking-wide" style={{ color: DEEP }}>{label}</p>
                  <Mono className="text-[var(--color-text-muted)]">{s}</Mono>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-black/10 bg-white text-center py-3">
              <p className="m-0 font-semibold" style={{ color: DEEP }}>{t('InputDevice → Pose and trigger → Camera and ray', 'InputDevice → 姿态与扳机 → 相机与射线')}</p>
              <Mono className="text-[var(--color-text-muted)]">PatchworkSurveyor.cs · Meta Quest 3</Mono>
            </div>
          </div>
        </div>

        <Label>{t('Unity build', 'Unity 搭建')}</Label>
        {isPhone ? (
          <SwipeDeck
            label={t('Unity build', 'Unity 搭建')}
            items={[
              { key: 'b', content: <img src={img('unity-build')} alt={t('Unity editor with the ruined street scene', 'Unity 编辑器中的废墟街道场景')} loading="lazy" />, caption: t('Scene build', '场景搭建') },
              { key: 'l', content: <img src={img('unity-light')} alt={t('Unity editor with lighting and color grading', 'Unity 编辑器中的灯光与调色')} loading="lazy" />, caption: t('Lighting', '灯光') },
              { key: 's', content: <img src={img('unity-scripts')} alt={t('MendLoop editor scripts', 'MendLoop 编辑器脚本')} loading="lazy" />, caption: t('Scripts', '脚本') },
            ]}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-[var(--space-md)]">
            <Photo src={img('unity-build')} alt={t('Unity editor with the ruined street scene', 'Unity 编辑器中的废墟街道场景')} caption={t('Scene build', '场景搭建')} />
            <div className="grid grid-cols-1 gap-[var(--space-md)]">
              <Photo src={img('unity-light')} alt={t('Unity editor with lighting and color grading', 'Unity 编辑器中的灯光与调色')} caption={t('Lighting', '灯光')} ratio="aspect-[16/8]" />
              <Photo src={img('unity-scripts')} alt={t('MendLoop editor scripts', 'MendLoop 编辑器脚本')} caption="Assets / Patchwork / Editor" ratio="aspect-[16/8]" />
            </div>
          </div>
        )}
      </Block>

      {/* outcome */}
      <Block title={t('Outcome', '成果')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-lg)]">
          {c.outcome.map((o) => (
            <figure key={o.src} className="m-0">
              <img src={img(o.src)} alt={t(`${o.name} in the headset`, `头显中的画面：${o.name}`)} loading="lazy" className="w-full aspect-[16/9] object-cover rounded-xl" />
              <figcaption className="mt-2">
                <span className="text-[0.95rem] font-bold uppercase tracking-wide" style={{ color: DEEP }}>{o.name}</span>
                <p className="m-0 text-[0.92rem] text-[var(--color-text-muted)]">{o.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <a className="spine-open" href={DEMO} target="_blank" rel="noreferrer">{t('Watch the demo', '观看演示')}</a>
      </Block>

      <Block title={t('Reflection', '反思')} className="!mb-[var(--space-xxl)]">
        <p className="text-[1.2rem] max-w-4xl leading-relaxed">
          {t(
            'Mend Loop starts from the New Orleans stop sign: repair as something strangers do together with whatever is at hand. The prototype tests the match rule with preset objects at the station. A real object scanner, and the cloth, cup and stone repairs, are the next steps.',
            'Mend Loop 始于新奥尔良那块停车标志：修复是陌生人用手边的东西一起完成的事。目前的原型在扫描台用预设物件测试匹配规则。下一步是接入真正的物件扫描，并实现布、杯子和石头的修复。',
          )}
        </p>
      </Block>

      <div className="border-t border-black/8 my-[var(--space-xxl)]" />

      <section className="mb-[var(--space-xxl)]">
        <h3 className="type-caption mb-[var(--space-sm)]">{t('Credits', '署名')}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--space-md)] mb-[var(--space-lg)]">
          {[
            [t('Team', '团队'), 'Ryan Yu'],
            [t('Role', '角色'), t('Game design, modeling, Unity development', '游戏设计、建模、Unity 开发')],
            [t('Year', '年份'), '2026'],
            [t('Tools', '工具'), 'Unity, OpenXR, Meta Quest 3, Blender, C#'],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="type-caption mb-[var(--space-xs)]">{label}</p>
              <p className="type-body">{value}</p>
            </div>
          ))}
        </div>
        <a className="spine-open" href={DEMO} target="_blank" rel="noreferrer">{t('Watch the demo', '观看演示')}</a>
      </section>
    </>
  );
}
