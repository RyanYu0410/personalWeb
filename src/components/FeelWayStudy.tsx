import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

import { useIsPhone } from '../lib/device';
import { useTx, type Tx } from '../i18n/useTx';
import SwipeDeck from './SwipeDeck';

const ease = [0.25, 0.1, 0.25, 1] as const;
// Project colors, taken from the boards.
const PURPLE = '#5B4BD6';
const DEEP = '#2E2380';
const LILAC = '#EFEBFB';
const CORAL = '#E46A6A';
const img = (name: string) => `./feelway/${name}.webp`;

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

function Photo({ src, alt, caption, className = '', fit = 'cover', ratio = 'aspect-[16/9]', bg }: { src: string; alt: string; caption?: ReactNode; className?: string; fit?: 'cover' | 'contain'; ratio?: string; bg?: string }) {
  return (
    <figure className={`m-0 ${className}`}>
      <img src={src} alt={alt} loading="lazy" className={`w-full ${ratio} rounded-xl ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} style={{ background: bg ?? 'rgb(0 0 0 / 0.04)' }} />
      {caption && <figcaption className="text-[0.78rem] tracking-wide [font-family:var(--font-mono)] mt-2 text-[var(--color-text-muted)]">{caption}</figcaption>}
    </figure>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="px-4 py-1.5 rounded-full bg-white text-[0.9rem] font-semibold shadow-sm" style={{ color: DEEP }}>{children}</span>;
}

function Chain({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((s, i) => (
        <span key={s} className="flex items-center gap-2">
          <Chip>{s}</Chip>
          {i < items.length - 1 && <span style={{ color: PURPLE }}>→</span>}
        </span>
      ))}
    </div>
  );
}

/* ---------- content (English / Chinese) ---------- */

type Barrier = { n: string; title: string; text: string; src: string; stats?: { v: number; l: string }[]; points?: string[] };
type TechItem = { n: string; title: string; sub: string; src: string; lines: string[]; principle: string };
type LayerItem = { name: string; color: string; items: string[] };

function content(t: Tx) {
  const journey = [
    { name: t('Enter store', '进入商店'), action: t('Enter and orient to the environment', '进入并熟悉环境'), pain: t('Unfamiliar store layout', '不熟悉的店内布局'), feel: t('Hopeful', '期待'), y: 0.1, opp: t('Accessible orientation', '无障碍定向') },
    { name: t('Find aisle', '寻找货架通道'), action: t('Find the appropriate product category', '找到对应的商品类别'), pain: t('Limited directional cues', '方向提示有限'), feel: t('Uncertain', '不确定'), y: 0.35, opp: t('Haptic aisle navigation', '触觉通道导航') },
    { name: t('Locate product', '定位商品'), action: t('Explore shelves in the aisle', '在通道里摸索货架'), pain: t('Exact shelf position is unclear', '不清楚商品的具体位置'), feel: t('Frustrated', '沮丧'), y: 0.8, opp: t('Shelf-level guidance', '货架级引导') },
    { name: t('Identify item', '辨认商品'), action: t('Compare packaging and read labels', '比较包装、阅读标签'), pain: t('Similar packaging and small labels', '包装相似、标签字小'), feel: t('Most difficult', '最困难'), y: 0.92, opp: t('Product identity support', '商品识别辅助') },
    { name: t('Pick product', '拿取商品'), action: t('Select the target item', '选择目标商品'), pain: t('Uncertain whether item is correct', '不确定拿的是否正确'), feel: t('Improving', '好转'), y: 0.45, opp: t('Confirmation feedback', '确认反馈') },
    { name: t('Checkout', '结账'), action: t('Complete purchase and exit', '完成购买并离开'), pain: t('Need to recheck selection', '需要再次核对所选商品'), feel: t('Relieved', '如释重负'), y: 0.05, opp: t('Accessible checkout', '无障碍结账') },
  ];
  const layers: LayerItem[] = [
    { name: t('User interface', '用户界面层'), color: PURPLE, items: [t('Smart cart', '智能购物车'), t('Tactile shelf', '触觉货架')] },
    { name: t('Sensing', '感知层'), color: '#3B82C4', items: [t('Cart position', '购物车位置'), t('Pickup detection', '拿取检测'), t('Shelf interaction', '货架交互')] },
    { name: t('Service logic', '服务逻辑层'), color: '#7A5AE0', items: [t('Navigation engine', '导航引擎'), t('Product matching', '商品匹配'), t('Confirmation logic', '确认逻辑'), t('Task progress', '任务进度')] },
    { name: t('Retail data', '零售数据层'), color: '#E08A3C', items: [t('Product database', '商品数据库'), t('Store layout', '门店布局'), t('Shelf mapping', '货架映射'), t('Inventory status', '库存状态')] },
    { name: t('Operations', '运营层'), color: '#1F9E7A', items: [t('System monitoring', '系统监控'), t('Exception handling', '异常处理'), t('Maintenance & update', '维护与更新')] },
  ];
  return {
    journey,
    layers,
    barriers: [
      { n: '01', title: t('Visual dependency', '视觉依赖'), text: t('Critical shelf information is delivered mainly through small, visual labels.', '货架上的关键信息主要靠细小的视觉标签传达。'), src: 'barrier-visual', stats: [{ v: 78, l: t('of visually impaired shoppers find it difficult to locate products independently', '的视障购物者难以独立找到商品') }] },
      { n: '02', title: t('Product identification', '商品识别'), text: t('Similar packs complicate in-store product checks. Labels can be hard to read.', '相似的包装让店内核对商品变得困难，标签也不易阅读。'), src: 'barrier-product', points: [t('Smaller packaging', '包装更小'), t('Small text and complex labels', '字小、标签复杂'), t('Hard to distinguish', '难以区分')] },
      { n: '03', title: t('Spatial navigation', '空间导航'), text: t('Store reconfiguration and unfamiliar aisles complicate product-level wayfinding.', '门店调整和陌生的通道，让找到具体商品变得更难。'), src: 'barrier-spatial', stats: [{ v: 62, l: t('have experienced disorientation in large stores', '曾在大型商店里迷失方向') }, { v: 45, l: t('find it challenging to locate specific sections', '觉得很难找到特定区域') }] },
      { n: '04', title: t('Haptic interaction', '触觉交互'), text: t('Vibration can express directional signals and item confirmation.', '振动可以表达方向信号和商品确认。'), src: 'barrier-haptic', points: [t('Limited tactile information', '触觉信息有限'), t('Smooth or complex surfaces', '表面光滑或复杂'), t('Inconsistent tactile cues', '触觉提示不统一')] },
    ] as Barrier[],
    coverage: [
      { cap: t('In-store navigation', '店内导航'), online: false, vo: false },
      { cap: t('Product location', '商品定位'), online: false, vo: false },
      { cap: t('Non-visual feedback', '非视觉反馈'), online: false, vo: true },
      { cap: t('Physical confirmation', '实体确认'), online: false, vo: false },
    ],
    persona: [
      { k: t('Goals', '目标'), items: [t('Find products efficiently', '高效找到商品'), t('Confirm the correct item', '确认拿对了商品'), t('Navigate unfamiliar stores', '在陌生商店里找路')] },
      { k: t('Pain points', '痛点'), items: [t('Unclear shelf locations', '货架位置不明确'), t('Similar product packaging', '商品包装相似'), t('Changing product positions', '商品位置经常变动')] },
      { k: t('Behaviors', '行为'), items: [t('Uses accessible phone tools', '使用手机无障碍工具'), t('Relies on familiar store layouts', '依赖熟悉的门店布局'), t('Requests help when needed', '需要时向人求助')] },
      { k: t('Needs', '需求'), items: [t('Directional guidance', '方向引导'), t('Precise product location', '精确的商品定位'), t('Non-visual confirmation', '非视觉的确认')] },
    ],
    interventions: [
      { n: '01', title: t('Smart Cart Retrofit', '智能购物车改装'), sub: t('Navigation + directional guidance', '导航 + 方向引导'), items: [[t('Tactile handle', '触觉把手'), t('Vibration-based directional cues', '基于振动的方向提示')], [t('Navigation support', '导航支持'), t('Guides users to the right aisle', '引导用户到正确的通道')], [t('Task interface', '任务界面'), t('Select and track shopping items', '选择并跟踪购物清单')]] },
      { n: '02', title: t('Tactile Shelf System', '触觉货架系统'), sub: t('Shelf-level location + feedback', '货架级定位 + 反馈'), items: [[t('Tactile markers', '触觉标记'), t('Identify the correct shelf position', '找到正确的货架位置')], [t('Product zone cues', '商品分区提示'), t('Narrow down the target product area', '缩小目标商品的范围')], [t('Pickup feedback', '拿取反馈'), t('Support selection confirmation', '辅助确认所选商品')]] },
    ],
    patterns: [
      { name: t('Left', '左转'), cells: [1, 0, 1, 0, 0, 0, 0, 0] },
      { name: t('Arrive', '到达'), cells: [1, 1, 1, 1, 0, 0, 0, 0] },
      { name: t('Confirm', '确认'), cells: [1, 0, 1, 0, 1, 0, 0, 0] },
    ],
    tech: [
      { n: '01', title: t('UWB indoor positioning', 'UWB 室内定位'), sub: t('Cart-level navigation', '购物车级导航'), src: 'uwb-map', lines: [t('Indoor ranging supports aisle-level route guidance.', '室内测距支持通道级的路线引导。'), t('Cart position informs route updates and target proximity.', '购物车位置用于更新路线和判断与目标的距离。'), t('Accuracy depends on anchor geometry and obstructions.', '精度取决于基站布局和遮挡情况。')], principle: t('UWB anchors + tags + localization engine', 'UWB 基站 + 标签 + 定位引擎') },
      { n: '02', title: t('Sensor fusion for smart shelves', '智能货架的传感器融合'), sub: t('Weight + product identity mapping', '重量 + 商品身份映射'), src: 'smart-shelf', lines: [t('Weight sensing detects pickup and replacement events.', '重量感应检测拿取和放回。'), t('Identity mapping links sensor events to shelf positions.', '身份映射把传感器事件对应到货架位置。'), t('RFID can supplement SKU identification where deployed.', '在部署了 RFID 的地方，可辅助识别 SKU。')], principle: t('sensor fusion supports item-event inference', '传感器融合支持商品事件推断') },
      { n: '04', title: t('Digital twin & service logic', '数字孪生与服务逻辑'), sub: t('Context-aware navigation and feedback', '情境感知的导航与反馈'), src: 'rtls', lines: [t('Product data → shelf mapping → sensor events → feedback logic.', '商品数据 → 货架映射 → 传感器事件 → 反馈逻辑。')], principle: t('data model + event processing + feedback logic', '数据模型 + 事件处理 + 反馈逻辑') },
    ] as TechItem[],
    userFlow: [
      { n: '01', title: t('Select task', '选择任务'), text: t('Choose a product from the list.', '从清单中选择商品。'), src: 'flow-1' },
      { n: '02', title: t('Navigate', '导航'), text: t('Receive directional haptic cues.', '接收方向性的触觉提示。'), src: 'flow-2' },
      { n: '03', title: t('Locate', '定位'), text: t('Follow tactile shelf markers.', '沿着货架上的触觉标记找。'), src: 'flow-3' },
      { n: '04', title: t('Confirm', '确认'), text: t('Pick the item and receive feedback.', '拿起商品并收到反馈。'), src: 'flow-4' },
      { n: '05', title: t('Next task', '下一个任务'), text: t('Continue to the next item.', '继续找下一件商品。') },
    ],
    components: [
      { src: 'comp-motor', name: t('Vibration motor', '振动马达'), role: t('Haptic feedback', '触觉反馈') },
      { src: 'comp-ir', name: t('Infrared sensor', '红外传感器'), role: t('Distance sensing', '距离感应') },
      { src: 'comp-mcu', name: t('Microcontroller', '微控制器'), role: t('System control', '系统控制') },
      { src: 'comp-speaker', name: t('Speaker', '扬声器'), role: t('Audio cue', '声音提示') },
      { src: 'comp-gps', name: 'GPS', role: t('Locate cart', '定位购物车') },
    ],
  };
}

type Journey = ReturnType<typeof content>['journey'];

function EmotionCurve({ journey, label }: { journey: Journey; label: string }) {
  const W = 600, H = 90;
  const xs = journey.map((_, i) => ((i + 0.5) * W) / journey.length);
  const ys = journey.map((j) => 14 + j.y * (H - 28));
  const d = xs.map((x, i) => `${i ? 'L' : 'M'}${x},${ys[i]}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label={label}>
      <path d={d} fill="none" stroke={PURPLE} strokeWidth="2" />
      {journey.map((j, i) => (
        <circle key={i} cx={xs[i]} cy={ys[i]} r="5" fill={j.y > 0.7 ? CORAL : PURPLE} />
      ))}
    </svg>
  );
}

function TechHead({ n, title, sub }: { n: string; title: string; sub: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="px-2 py-0.5 rounded text-[0.95rem] font-semibold" style={{ background: LILAC, color: PURPLE }}>{n}</span>
      <div>
        <p className="m-0 text-[1.15rem] font-semibold leading-tight">{title}</p>
        <p className="m-0 text-[0.88rem] text-[var(--color-text-muted)]">{sub}</p>
      </div>
    </div>
  );
}

function TechCard({ item, principleLabel }: { item: TechItem; principleLabel: string }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-[var(--space-lg)] flex flex-col">
      <TechHead n={item.n} title={item.title} sub={item.sub} />
      <img src={img(item.src)} alt={item.title} loading="lazy" className="w-full aspect-[16/9] object-contain my-[var(--space-md)] rounded-lg" />
      <div className="flex-1">
        {item.lines.map((l) => <p key={l} className="m-0 text-[0.95rem] leading-relaxed">{l}</p>)}
      </div>
      <p className="m-0 mt-[var(--space-md)] rounded-lg px-3 py-2 text-[0.85rem]" style={{ background: '#FAF9FE' }}>{principleLabel}{item.principle}</p>
    </div>
  );
}

function Layer({ layer }: { layer: LayerItem }) {
  return (
    <div className="rounded-2xl p-[var(--space-md)] h-full" style={{ background: `${layer.color}12`, border: `1px solid ${layer.color}40` }}>
      <p className="m-0 mb-[var(--space-sm)] inline-block px-3 py-0.5 rounded-full text-white text-[0.8rem] font-semibold" style={{ background: layer.color }}>{layer.name}</p>
      <ul className="m-0 p-0 list-none flex flex-wrap gap-x-4 gap-y-1 text-[0.92rem]">
        {layer.items.map((i) => <li key={i}>{i}</li>)}
      </ul>
    </div>
  );
}

/* ---------- page ---------- */

export default function FeelWayStudy() {
  const isPhone = useIsPhone();
  const t = useTx();
  const c = content(t);
  const principleLabel = t('Industrial principle: ', '工业原理：');

  return (
    <>
      {/* hero */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mb-[var(--space-xxxl)] items-start">
        <div className="flex-1 min-w-0 pt-[var(--space-md)]">
          <h1 className="type-h1">FeelWay</h1>
          <div className="flex gap-[var(--space-md)] mt-[var(--space-lg)] flex-wrap">
            <span className="type-caption">2026.10 – 2026.11</span>
            <span className="type-caption">{t('A haptic-guided accessible shopping system', '触觉引导的无障碍购物系统')}</span>
          </div>
          <div className="flex gap-[var(--space-sm)] flex-wrap mt-[var(--space-lg)]">
            {[t('Inclusive design', '包容性设计'), t('Industrial design', '工业设计'), t('Service design', '服务设计')].map((tag) => (
              <span key={tag} className="font-mono text-[0.65rem] tracking-widest uppercase px-3 py-1 rounded-full border border-black/18 text-[var(--color-text-muted)]">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="w-full md:w-[55%] shrink-0">
          <img src={img('hero')} alt={t('A shopper in dark glasses takes a carton from a supermarket shelf fitted with tactile markers', '一位戴墨镜的购物者从装有触觉标记的超市货架上拿起一盒饮料')} className="w-full rounded-xl object-cover" style={{ aspectRatio: '4 / 3', objectPosition: '72% center' }} />
        </div>
      </div>

      {/* overview */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mt-[var(--space-xxxl)] mb-[var(--space-xxxl)] items-start py-[var(--space-xxl)] px-[var(--space-md)] border-t border-b border-black/8">
        <h3 className="shrink-0 pt-[3px] text-[var(--color-text-muted)]" style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.25rem)', letterSpacing: '0.04em' }}>
          {t('Overview', '概述')}
        </h3>
        <p className="leading-relaxed max-w-2xl ml-auto" style={{ fontSize: 'clamp(1rem, 1.3vw, 1.15rem)' }}>
          {t(
            'Supermarkets designed primarily for sight make independent shopping hard for people with visual impairments: unclear labels, similar packaging and changing shelf layouts. FeelWay is a haptic-based retail system that combines tactile shelf guidance, a wearable-style cart attachment and indoor navigation. Through touch and vibration, it helps shoppers locate, identify and select products with more confidence and independence.',
            '超市主要是为视觉设计的：标签不清、包装相似、货架布局经常变动，这让视障人士很难独立购物。FeelWay 是一套基于触觉的零售系统，结合了触觉货架引导、类似可穿戴设备的购物车附件和室内导航。通过触摸和振动，它帮助购物者更有信心、更独立地找到、辨认并选择商品。',
          )}
        </p>
      </div>

      {/* statement */}
      <motion.div className="mb-[var(--space-xxxl)]" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.8, ease }}>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>{t('Find the aisle.', '找到通道，')}</p>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)', color: PURPLE }}>{t('Feel the shelf.', '摸到货架，')}</p>
        <p className="font-bold leading-[1.1] tracking-tight text-right" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>{t('Confirm the choice.', '确认选择。')}</p>
        <div className="mt-[var(--space-lg)] rounded-2xl overflow-hidden flex items-center justify-center py-[var(--space-lg)]" style={{ background: `radial-gradient(ellipse at 30% 40%, #fff 0%, ${LILAC} 60%, #DCD4F7 100%)` }}>
          <img src={img('final-cart')} alt={t('Smart cart attachment clamped to a cart handle: left, center and right buttons', '夹在购物车把手上的智能附件：左、中、右三个按键')} className="w-[88%] max-w-[900px]" />
        </div>
      </motion.div>

      {/* background */}
      <Block title={t('Background', '背景')} headline={t('A more inclusive shopping experience.', '更具包容性的购物体验。')}>
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-[var(--space-xl)] items-start mb-[var(--space-xl)]">
          <div className="grid grid-cols-[2fr_1fr] gap-[var(--space-sm)]">
            <Photo src={img('context')} alt={t('A woman with a white cane walking down a supermarket aisle', '一位拿着白手杖的女士走在超市通道里')} ratio="aspect-[3/4]" className="row-span-3" caption={t('In-store context', '店内情境')} />
            <Photo src={img('context-cereal')} alt={t('Cereal aisle sign', '麦片区的指示牌')} ratio="aspect-[4/3]" />
            <Photo src={img('context-shelf')} alt={t('A hand reaching for a box on a shelf', '一只手伸向货架上的盒子')} ratio="aspect-[4/3]" />
            <Photo src={img('context-signs')} alt={t('Aisle signs: condiments, beverages, snacks, personal care', '通道指示牌：调味品、饮料、零食、个人护理')} ratio="aspect-[4/3]" />
          </div>
          <div>
            <p className="text-[1.15rem] leading-relaxed mt-0 mb-[var(--space-lg)]">
              {t(
                'Supermarkets communicate through labels, packaging, shelf layouts and visual signs. For visually impaired shoppers, this can disrupt product search and choice.',
                '超市通过标签、包装、货架布局和视觉标识传达信息。对视障购物者来说，这会妨碍他们寻找和挑选商品。',
              )}
            </p>
            <Label>{t('Key challenges', '主要挑战')}</Label>
            <div className="flex flex-col gap-[var(--space-sm)]">
              {[[t('Finding products', '找到商品'), t('Unclear shelf position', '货架位置不明确')], [t('Identifying items', '辨认商品'), t('Similar packaging', '包装相似')], [t('Navigating aisles', '穿行通道'), t('Changing store layouts', '门店布局变化')]].map(([title, s], i) => (
                <div key={i} className="flex items-center gap-[var(--space-md)] rounded-xl bg-black/[0.03] border border-black/8 px-[var(--space-md)] py-[var(--space-sm)]">
                  <span className="w-8 h-8 rounded-full text-[0.8rem] font-semibold flex items-center justify-center" style={{ background: LILAC, color: DEEP }}>0{i + 1}</span>
                  <div>
                    <p className="m-0 font-semibold">{title}</p>
                    <p className="m-0 text-[0.9rem] text-[var(--color-text-muted)]">{s}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="m-0 text-[0.78rem] text-[var(--color-text-muted)] italic">{t('Some images generated with ChatGPT.', '部分图片由 ChatGPT 生成。')}</p>
      </Block>

      {/* secondary research */}
      <Block title={t('Secondary research', '二手研究')} headline={t('Four interrelated barriers in the in-store journey.', '店内购物旅程中四个相互关联的障碍。')}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-xl)]">
          {c.barriers.map((b) => (
            <div key={b.n} className="rounded-2xl border border-black/10 overflow-hidden bg-white flex flex-col">
              <img src={img(b.src)} alt="" aria-hidden loading="lazy" className="w-full aspect-[16/7] object-cover grayscale" />
              <div className="p-[var(--space-md)] flex-1">
                <p className="m-0 italic font-bold text-[1.2rem]" style={{ color: PURPLE }}>{b.n}</p>
                <p className="m-0 text-[1.05rem] font-bold uppercase tracking-wide">{b.title}</p>
                <p className="m-0 mt-1 text-[0.95rem] text-[var(--color-text-muted)]">{b.text}</p>
                {b.stats && (
                  <div className={`grid gap-[var(--space-md)] mt-[var(--space-md)] ${b.stats.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {b.stats.map((s) => (
                      <div key={s.v}>
                        <p className="m-0 text-[1.6rem] font-bold leading-none" style={{ color: PURPLE }}>{s.v}%</p>
                        <div className="h-2 rounded-full mt-2 mb-1" style={{ background: LILAC }}>
                          <div className="h-full rounded-full" style={{ width: `${s.v}%`, background: PURPLE }} />
                        </div>
                        <p className="m-0 text-[0.82rem] text-[var(--color-text-muted)] leading-snug">{s.l}</p>
                      </div>
                    ))}
                  </div>
                )}
                {b.points && (
                  <div className="flex flex-wrap gap-2 mt-[var(--space-md)]">
                    {b.points.map((p) => <span key={p} className="px-3 py-1 rounded-full text-[0.82rem]" style={{ background: LILAC, color: DEEP }}>{p}</span>)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-2xl p-[var(--space-lg)]" style={{ background: LILAC }}>
          <Label tone={DEEP}>{t('Research insight', '研究洞察')}</Label>
          <p className="m-0 mb-[var(--space-md)] text-[1.1rem]">{t('Access is a connected journey, not a single recognition task.', '无障碍是一段连贯的旅程，而不是一次单独的识别任务。')}</p>
          <Chain items={[t('Find aisle', '找到通道'), t('Locate item', '定位商品'), t('Verify choice', '确认选择')]} />
        </div>
      </Block>

      {/* competitors */}
      <Block title={t('Competitor analysis', '竞品分析')} headline={t('Existing solutions, different access gaps.', '现有方案，各有不同的无障碍缺口。')}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-xl)]">
          {[
            { src: 'comp-online', name: t('Online grocery', '线上生鲜'), sub: t('Remote shopping services', '远程购物服务'), good: t('Remote access to products', '可以远程买到商品'), bad: t('No direct in-store guidance', '没有店内的直接引导') },
            { src: 'comp-voiceover', name: 'iPhone VoiceOver', sub: t('Built-in screen accessibility', '系统内置的读屏功能'), good: t('Speech and accessible controls', '语音朗读与无障碍操作'), bad: t('No shelf-level localization', '无法定位到货架') },
          ].map((item) => (
            <div key={item.src}>
              <Photo src={img(item.src)} alt={item.name} ratio="aspect-[16/9]" />
              <p className="m-0 mt-2 text-[1.05rem] font-bold uppercase tracking-wide">{item.name}</p>
              <p className="m-0 text-[0.9rem] text-[var(--color-text-muted)] mb-2">{item.sub}</p>
              <p className="m-0 text-[0.95rem]"><span className="inline-block w-2.5 h-2.5 rounded-full mr-2 bg-[#3E9A6B]" />{item.good}</p>
              <p className="m-0 text-[0.95rem]"><span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ background: CORAL }} />{item.bad}</p>
            </div>
          ))}
        </div>
        <Label>{t('Comparative coverage', '功能覆盖对比')}</Label>
        <div className="overflow-x-auto mb-[var(--space-md)]">
          <table className="w-full min-w-[480px] border-collapse text-left text-[0.95rem]">
            <thead>
              <tr className="border-b border-black/20">
                <th className="type-caption py-2 font-normal w-[40%]">{t('Capability', '能力')}</th>
                <th className="type-caption py-2 font-normal text-center">{t('Online', '线上')}</th>
                <th className="type-caption py-2 font-normal text-center">VoiceOver</th>
                <th className="type-caption py-2 font-normal text-center" style={{ color: PURPLE, background: LILAC }}>FeelWay</th>
              </tr>
            </thead>
            <tbody>
              {c.coverage.map((r) => (
                <tr key={r.cap} className="border-b border-black/8">
                  <td className="py-3">{r.cap}</td>
                  <td className="py-3 text-center text-[var(--color-text-muted)]">{r.online ? '●' : '—'}</td>
                  <td className="py-3 text-center" style={{ color: r.vo ? PURPLE : undefined }}>{r.vo ? '●' : <span className="text-[var(--color-text-muted)]">—</span>}</td>
                  <td className="py-3 text-center" style={{ color: PURPLE, background: LILAC }}>●</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 rounded-xl px-[var(--space-md)] py-[var(--space-sm)]" style={{ background: LILAC }}>
          <span className="type-caption mr-2" style={{ color: PURPLE }}>{t('Design gap', '设计缺口')}</span>
          {t('Create a system that connects navigation, shelf location and tactile confirmation.', '打造一个把导航、货架定位和触觉确认串联起来的系统。')}
        </p>
      </Block>

      {/* persona */}
      <Block title={t('Persona', '用户画像')}>
        <div className="grid grid-cols-1 md:grid-cols-[0.7fr_1.3fr] gap-[var(--space-xl)] items-start">
          <Photo src={img('persona')} alt={t('Lily, 32, in dark glasses with a white cane, in a supermarket', 'Lily，32 岁，戴着墨镜、拿着白手杖，在超市里')} ratio="aspect-[2/3]" caption={t('Profile image generated with ChatGPT', '头像由 ChatGPT 生成')} />
          <div>
            <p className="m-0 text-[2rem] font-bold leading-tight">{t('Lily, 32', 'Lily，32 岁')}</p>
            <p className="m-0 text-[var(--color-text-muted)] mb-[var(--space-lg)]">{t('Partially sighted · Independent shopper', '部分视力 · 独立购物者')}</p>
            <blockquote className="m-0 mb-[var(--space-xl)] pl-[var(--space-md)]" style={{ borderLeft: `4px solid ${PURPLE}` }}>
              <p className="m-0 text-[1.35rem] italic font-semibold leading-snug">{t('“I want to shop independently, without constantly asking for help.”', '“我想独立购物，不用一直开口求助。”')}</p>
            </blockquote>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-lg)]">
              {c.persona.map((p) => (
                <div key={p.k}>
                  <p className="type-caption text-[0.85rem] mb-[var(--space-xs)]" style={{ color: PURPLE }}>{p.k}</p>
                  <ul className="m-0 pl-4 text-[0.98rem] leading-relaxed">
                    {p.items.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Block>

      {/* journey */}
      <Block title={t('Customer journey map', '用户旅程图')} headline={t('High uncertainty during product location and identification.', '定位和辨认商品时，不确定性最高。')}>
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-[6.5rem_repeat(6,minmax(8.5rem,1fr))] gap-x-2 gap-y-2 min-w-[880px] text-[0.9rem] leading-snug">
            <div />
            {c.journey.map((j, i) => (
              <div key={i} className="rounded-lg px-2 py-1.5 font-semibold flex items-center gap-2" style={{ background: LILAC, color: DEEP }}>
                <span className="w-6 h-6 shrink-0 rounded-full text-white text-[0.7rem] flex items-center justify-center" style={{ background: PURPLE }}>0{i + 1}</span>
                {j.name}
              </div>
            ))}
            <div />
            {c.journey.map((j, i) => (
              <img key={i} src={img(`j${i + 1}`)} alt={j.name} loading="lazy" className="w-full aspect-[174/143] object-cover rounded-lg" />
            ))}
            <p className="m-0 font-semibold self-center" style={{ color: DEEP }}>{t('Actions', '行为')}</p>
            {c.journey.map((j, i) => <p key={i} className="m-0 rounded-lg border border-black/8 bg-white p-2">{j.action}</p>)}
            <p className="m-0 font-semibold self-center" style={{ color: DEEP }}>{t('Pain points', '痛点')}</p>
            {c.journey.map((j, i) => (
              <p key={i} className="m-0 rounded-lg border border-black/8 bg-white p-2"><span className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle" style={{ background: CORAL }} />{j.pain}</p>
            ))}
            <p className="m-0 font-semibold self-center" style={{ color: DEEP }}>{t('Emotions', '情绪')}</p>
            <div className="col-span-6 rounded-lg py-2" style={{ background: '#FAF9FE' }}>
              <div className="grid grid-cols-6 text-center text-[0.75rem] mb-1">
                {c.journey.map((j, i) => <span key={i} style={{ color: j.y > 0.7 ? CORAL : PURPLE }}>{j.feel}</span>)}
              </div>
              <EmotionCurve journey={c.journey} label={t('Emotion curve: hopeful, uncertain, frustrated, most difficult, improving, relieved', '情绪曲线：期待、不确定、沮丧、最困难、好转、如释重负')} />
            </div>
            <p className="m-0 font-semibold self-center" style={{ color: DEEP }}>{t('Opportunities', '机会点')}</p>
            {c.journey.map((j, i) => <p key={i} className="m-0 rounded-lg p-3 text-center" style={{ background: LILAC, color: PURPLE }}>{j.opp}</p>)}
          </div>
        </div>
        <p className="type-caption mt-[var(--space-sm)] md:hidden">{t('Swipe to see all 6 stages →', '左右滑动查看全部 6 个阶段 →')}</p>
      </Block>

      {/* opportunity */}
      <Block title={t('Design opportunity', '设计机会')} headline={t('From shopping barriers to actionable interventions.', '从购物障碍到可落地的干预。')}>
        <p className="text-[1.05rem] text-[var(--color-text-muted)] max-w-3xl -mt-[var(--space-md)] mb-[var(--space-lg)]">
          {t(
            'Two complementary physical interventions create a tactile-guided shopping experience for people with visual impairments.',
            '两个互补的实体干预，为视障人士打造由触觉引导的购物体验。',
          )}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-md)]">
          {c.interventions.map((iv) => (
            <div key={iv.n} className="rounded-2xl border border-black/10 bg-white p-[var(--space-lg)]">
              <p className="m-0 flex items-baseline gap-3">
                <span className="px-2 rounded text-[0.95rem] font-semibold" style={{ background: LILAC, color: PURPLE }}>{iv.n}</span>
                <span className="text-[1.3rem] font-semibold">{iv.title}</span>
              </p>
              <p className="m-0 mt-1 mb-[var(--space-md)] text-[0.9rem] text-[var(--color-text-muted)]">{iv.sub}</p>
              <dl className="m-0 flex flex-col gap-[var(--space-sm)]">
                {iv.items.map(([title, s]) => (
                  <div key={title} className="border-t border-black/8 pt-[var(--space-sm)]">
                    <dt className="font-semibold">{title}</dt>
                    <dd className="m-0 text-[0.9rem] text-[var(--color-text-muted)]">{s}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="m-0 rounded-xl px-[var(--space-lg)] py-[var(--space-md)]" style={{ background: LILAC }}>
          <span className="font-semibold" style={{ color: DEEP }}>{t('Integrated service logic.', '整合的服务逻辑。')}</span>{' '}
          {t(
            'The smart cart guides users to the aisle; tactile shelf cues help identify the target position and support confirmation.',
            '智能购物车把用户引导到通道；货架上的触觉提示帮助找到目标位置，并辅助确认。',
          )}
        </p>
      </Block>

      {/* technical research */}
      <Block title={t('Technical research', '技术研究')} headline={t('Industrial technology strategy.', '工业技术策略。')}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)]">
          {c.tech.slice(0, 2).map((item) => (
            <TechCard key={item.n} item={item} principleLabel={principleLabel} />
          ))}
          <div className="rounded-2xl border border-black/10 bg-white p-[var(--space-lg)] flex flex-col">
            <TechHead n="03" title={t('Programmable haptic feedback', '可编程触觉反馈')} sub={t('Navigation + confirmation cues', '导航 + 确认提示')} />
            <div className="grid grid-cols-[auto_1fr] gap-[var(--space-lg)] items-center my-[var(--space-md)]">
              <img src={img('motor')} alt={t('Coin vibration motor', '纽扣式振动马达')} loading="lazy" className="w-24" />
              <div className="flex flex-col gap-2">
                {c.patterns.map((p) => (
                  <div key={p.name} className="grid grid-cols-[4.5rem_1fr] items-center gap-2 text-[0.9rem]">
                    <span>{p.name}</span>
                    <span className="flex gap-1.5">
                      {p.cells.map((cell, i) => (
                        <span key={i} className={cell ? 'w-4 h-4 rounded-[3px]' : 'w-4 h-[2px] self-center'} style={{ background: cell ? PURPLE : '#CFC8F1' }} />
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="m-0 text-[0.95rem] text-[var(--color-text-muted)] flex-1">{t('Distinct vibration cues convey direction and confirmation.', '不同的振动模式分别表达方向和确认。')}</p>
            <p className="m-0 mt-[var(--space-md)] rounded-lg px-3 py-2 text-[0.85rem]" style={{ background: '#FAF9FE' }}>{principleLabel}{t('ERM / LRA + programmable driver', 'ERM / LRA 马达 + 可编程驱动')}</p>
          </div>
          <TechCard item={c.tech[2]} principleLabel={principleLabel} />
        </div>
      </Block>

      {/* system concept */}
      <Block title={t('System concept', '系统概念')} headline={t('Integrated service architecture and user flow.', '整合的服务架构与用户流程。')}>
        <Label>{t('User flow', '用户流程')}</Label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-[var(--space-md)] mb-[var(--space-xxl)]">
          {c.userFlow.map((f) => (
            <div key={f.n} className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full overflow-hidden flex items-center justify-center" style={{ background: LILAC, boxShadow: `0 0 0 3px #fff, 0 0 0 4px ${PURPLE}33` }}>
                {f.src ? <img src={img(f.src)} alt="" aria-hidden loading="lazy" className="w-full aspect-square object-cover" /> : <span className="text-[2rem]" style={{ color: PURPLE }}>✓</span>}
              </div>
              <p className="m-0 mt-2 text-[0.75rem]" style={{ color: PURPLE }}>{f.n}</p>
              <p className="m-0 font-semibold">{f.title}</p>
              <p className="m-0 text-[0.85rem] text-[var(--color-text-muted)] leading-snug">{f.text}</p>
            </div>
          ))}
        </div>
        <Label>{t('System architecture', '系统架构')}</Label>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.3fr_1fr] gap-[var(--space-md)] items-stretch">
          <Layer layer={c.layers[1]} />
          <div className="flex flex-col gap-[var(--space-md)]">
            <Layer layer={c.layers[0]} />
            <Layer layer={c.layers[2]} />
            <Layer layer={c.layers[4]} />
          </div>
          <Layer layer={c.layers[3]} />
        </div>
        <p className="m-0 mt-[var(--space-sm)] text-[0.85rem] text-[var(--color-text-muted)]">
          {t(
            'Sensing and retail data feed the service logic, which drives the cart and the shelf. Operations keeps the system running.',
            '感知层和零售数据层为服务逻辑提供数据，服务逻辑驱动购物车和货架；运营层保障系统运转。',
          )}
        </p>
      </Block>

      {/* prototyping */}
      <Block title={t('Prototyping', '原型制作')}>
        <Label>{t('Initial concept sketches', '初期概念草图')}</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-xxl)]">
          <Photo src={img('sketch-cart')} alt={t('Sketches: modular add-on for shopping cart handles, turn left / right, three handle variants', '草图：购物车把手的模块化附件、左转 / 右转、三种把手方案')} caption={t('A · Smart cart attachment', 'A · 智能购物车附件')} ratio="aspect-[14/9]" fit="contain" bg="#fff" />
          <Photo src={img('sketch-shelf')} alt={t('Sketches: auto-fronting pusher, position markers, presence sensor', '草图：自动前推器、位置标记、存在感应器')} caption={t('B · Tactile shelf system', 'B · 触觉货架系统')} ratio="aspect-[14/9]" fit="contain" bg="#fff" />
        </div>

        <Label>{t('Prototype making', '原型制作')}</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-lg)]">
          <Photo src={img('proto-cart')} alt={t('Cardboard cart attachment with two vibration motors on a cart handle', '装在购物车把手上的纸板附件，带两个振动马达')} caption={t('A · Smart cart attachment', 'A · 智能购物车附件')} ratio="aspect-[4/3]" />
          <Photo src={img('proto-shelf')} alt={t('Cardboard tactile shelf strip with raised markers on a store shelf', '装在货架上的纸板触觉条，带凸起标记')} caption={t('B · Tactile shelf system', 'B · 触觉货架系统')} ratio="aspect-[4/3]" />
        </div>
        <div className="rounded-2xl p-[var(--space-lg)] mb-[var(--space-xl)]" style={{ background: LILAC }}>
          <Label tone={DEEP}>{t('Interaction logic', '交互逻辑')}</Label>
          <Chain items={[t('Select task', '选择任务'), t('Navigate', '导航'), t('Locate', '定位'), t('Confirm', '确认'), t('Next task', '下一个任务')]} />
        </div>

        <Label>{t('Key components', '关键元器件')}</Label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-[var(--space-sm)] mb-[var(--space-xxl)]">
          {c.components.map((comp) => (
            <div key={comp.src} className="rounded-xl border border-black/10 bg-white p-[var(--space-sm)] text-center">
              <div className="h-20 flex items-center justify-center">
                <img src={img(comp.src)} alt={comp.name} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
              <p className="m-0 mt-2 text-[0.92rem] font-semibold">{comp.name}</p>
              <p className="m-0 text-[0.78rem] text-[var(--color-text-muted)]">{comp.role}</p>
            </div>
          ))}
        </div>

        <Label>{t('Circuit connection & coding', '电路连接与编程')}</Label>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-[var(--space-xl)] items-center mb-[var(--space-xl)]">
          <div>
            <p className="m-0 font-semibold" style={{ color: DEEP }}>{t('Part A · Smart cart attachment', 'A 部分 · 智能购物车附件')}</p>
            <p className="m-0 mt-1 text-[1rem] leading-relaxed">
              {t(
                'Arduino plays preset vibration patterns to simulate navigation, because GPS is not accurate enough indoors for shelf-level guidance.',
                'GPS 在室内的精度不足以做到货架级引导，所以用 Arduino 播放预设的振动模式来模拟导航。',
              )}
            </p>
          </div>
          <img src={img('circuit-a')} alt={t('Wiring: battery, Arduino Uno, GPS module and two vibration motors', '接线图：电池、Arduino Uno、GPS 模块和两个振动马达')} loading="lazy" className="w-full" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-[var(--space-xl)] items-center mb-[var(--space-xl)]">
          <div>
            <p className="m-0 font-semibold" style={{ color: DEEP }}>{t('Part B · Tactile shelf system', 'B 部分 · 触觉货架系统')}</p>
            <p className="m-0 mt-1 text-[1rem] leading-relaxed">
              {t(
                'An infrared sensor detects nearby objects and plays prerecorded audio from a microSD card through a speaker, simulating real-time shelf feedback.',
                '红外传感器检测到附近有物体时，通过扬声器播放 microSD 卡中预先录好的音频，模拟实时的货架反馈。',
              )}
            </p>
          </div>
          <img src={img('circuit-b')} alt={t('Wiring: infrared sensor, MP3 module, speaker and power adapter', '接线图：红外传感器、MP3 模块、扬声器和电源适配器')} loading="lazy" className="w-full" />
        </div>
        <div className="grid grid-cols-2 gap-[var(--space-md)] mb-[var(--space-xs)]">
          <Photo src={img('code-a')} alt={t('Arduino sketch: motor setup and pulse functions', 'Arduino 程序：马达设置与脉冲函数')} ratio="aspect-[1000/880]" fit="contain" />
          <Photo src={img('code-b')} alt={t('Arduino sketch: left, right and arrival vibration loops', 'Arduino 程序：左转、右转和到达的振动循环')} ratio="aspect-[1000/880]" fit="contain" />
        </div>
        <p className="m-0 mb-[var(--space-xxl)] text-[0.78rem] text-[var(--color-text-muted)] italic">{t('Circuit wiring diagrams generated with ChatGPT.', '电路接线图由 ChatGPT 生成。')}</p>

        <Label>{t('In-store testing', '店内测试')}</Label>
        {isPhone ? (
          <SwipeDeck
            label={t('In-store testing', '店内测试')}
            items={[
              { key: 'c', content: <img src={img('test-cart')} alt={t('Testing the cart attachment in a store aisle', '在超市通道里测试购物车附件')} loading="lazy" className="aspect-[4/3] object-cover" />, caption: t('Cart attachment', '购物车附件') },
              { key: 's', content: <img src={img('test-shelf')} alt={t('Testing the shelf strip in a drinks aisle', '在饮料区测试货架触觉条')} loading="lazy" className="aspect-[4/3] object-cover" />, caption: t('Shelf strip', '货架触觉条') },
              { key: 'i', content: <img src={img('proto-cart-inside')} alt={t('Inside the cart attachment: Arduino and wiring', '购物车附件内部：Arduino 和接线')} loading="lazy" className="aspect-[4/3] object-contain" />, caption: t('Inside the cart attachment', '购物车附件内部') },
            ]}
          />
        ) : (
          <div className="grid grid-cols-3 gap-[var(--space-md)]">
            <Photo src={img('test-cart')} alt={t('Testing the cart attachment in a store aisle', '在超市通道里测试购物车附件')} caption={t('Cart attachment', '购物车附件')} ratio="aspect-[4/3]" />
            <Photo src={img('test-shelf')} alt={t('Testing the shelf strip in a drinks aisle', '在饮料区测试货架触觉条')} caption={t('Shelf strip', '货架触觉条')} ratio="aspect-[4/3]" />
            <Photo src={img('proto-cart-inside')} alt={t('Inside the cart attachment: Arduino and wiring', '购物车附件内部：Arduino 和接线')} caption={t('Inside the cart attachment', '购物车附件内部')} ratio="aspect-[4/3]" fit="contain" />
          </div>
        )}
      </Block>

      {/* final */}
      <Block title={t('Final output', '最终成果')}>
        <div className="rounded-3xl overflow-hidden mb-[var(--space-xl)] p-[var(--space-lg)]" style={{ background: `radial-gradient(ellipse at 40% 30%, #fff 0%, ${LILAC} 55%, #DCD4F7 100%)` }}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.8fr] gap-[var(--space-lg)] items-center">
            <div>
              <p className="m-0 text-[1.5rem] font-semibold pl-3" style={{ borderLeft: `4px solid ${PURPLE}`, color: DEEP }}>{t('Smart Cart Attachment', '智能购物车附件')}</p>
              <p className="m-0 mt-2 mb-[var(--space-lg)] text-[1rem]">{t('A modular add-on for existing carts, providing tactile navigation and haptic feedback.', '可加装在现有购物车上的模块化附件，提供触觉导航和振动反馈。')}</p>
              {[[t('Directional vibrations', '方向振动'), t('Guide users along the route', '沿路线引导用户')], [t('Clamp-on installation', '夹扣式安装'), t('Quick and non-invasive', '快速，无需改动购物车')]].map(([title, s]) => (
                <div key={title} className="flex items-center gap-3 mb-[var(--space-sm)]">
                  <span className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-[1.1rem] bg-white" style={{ borderColor: PURPLE, color: PURPLE }}>◦</span>
                  <div>
                    <p className="m-0 font-semibold">{title}</p>
                    <p className="m-0 text-[0.88rem] text-[var(--color-text-muted)]">{s}</p>
                  </div>
                </div>
              ))}
            </div>
            <img src={img('final-cart')} alt={t('Smart cart attachment render on a cart handle', '装在购物车把手上的智能附件渲染图')} loading="lazy" className="w-full" />
          </div>
          <div className="mt-[var(--space-lg)] rounded-2xl border bg-white/60 p-[var(--space-md)]" style={{ borderColor: `${PURPLE}55` }}>
            <p className="m-0 mb-[var(--space-sm)] inline-block px-3 py-1 rounded-full text-[0.9rem] font-semibold" style={{ background: LILAC, color: DEEP }}>{t('Three views', '三视图')}</p>
            <div className="grid grid-cols-3 gap-[var(--space-md)] items-center">
              <img src={img('view-front')} alt={t('Front view: left, center and right buttons', '正视图：左、中、右三个按键')} loading="lazy" className="w-full" />
              <img src={img('view-side')} alt={t('Back view with two clamps', '背视图：两个夹扣')} loading="lazy" className="w-full" />
              <img src={img('view-clamp')} alt={t('Side view of the clamp ring', '侧视图：夹环')} loading="lazy" className="w-[45%] mx-auto" />
            </div>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden p-[var(--space-lg)]" style={{ background: `radial-gradient(ellipse at 60% 30%, #fff 0%, ${LILAC} 55%, #DCD4F7 100%)` }}>
          <div className="grid grid-cols-1 lg:grid-cols-[1.8fr_1fr] gap-[var(--space-lg)] items-center">
            <img src={img('final-shelf')} alt={t('Tactile shelf system render: rails with raised markers, spring-loaded fronting', '触觉货架系统渲染图：带凸起标记的导轨、弹簧前推装置')} loading="lazy" className="w-full max-w-[720px] mx-auto" />
            <div className="flex flex-col gap-[var(--space-md)]">
              {[['detail-markers', t('Tactile markers', '触觉标记')], ['detail-presence', t('Presence sensing', '存在感应')], ['detail-spring', t('Spring-loaded fronting', '弹簧前推')]].map(([src, label]) => (
                <div key={src} className="flex items-center gap-[var(--space-md)]">
                  <img src={img(src)} alt={label} loading="lazy" className="w-24 aspect-square rounded-full object-cover border-2 bg-white" style={{ borderColor: PURPLE }} />
                  <span className="font-semibold">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-[var(--space-lg)] rounded-2xl border bg-white/60 p-[var(--space-md)] grid grid-cols-1 md:grid-cols-[1fr_2.4fr] gap-[var(--space-lg)] items-center" style={{ borderColor: `${PURPLE}55` }}>
            <div>
              <p className="m-0 text-[1.3rem] font-semibold pl-3" style={{ borderLeft: `4px solid ${PURPLE}`, color: DEEP }}>{t('Tactile Shelf System', '触觉货架系统')}</p>
              <p className="m-0 mt-2 text-[0.95rem]">{t('A shelf-edge retrofit that supports product localization and confirmation through tactile and physical cues.', '加装在货架边缘的改造件，通过触觉和实体提示帮助定位与确认商品。')}</p>
            </div>
            <div className="relative pb-8">
              <img src={img('rail')} alt={t('Shelf rail with raised dot and bar markers', '带凸点和凸条标记的货架导轨')} loading="lazy" className="w-full" />
              <span className="absolute left-[18%] bottom-0 -translate-x-1/2 text-[0.9rem] flex flex-col items-center"><span className="w-px h-5 mb-1" style={{ background: PURPLE }} />{t('Item', '商品')}</span>
              <span className="absolute left-[81%] bottom-0 -translate-x-1/2 text-[0.9rem] flex flex-col items-center"><span className="w-px h-5 mb-1" style={{ background: PURPLE }} />{t('Aisle', '通道')}</span>
            </div>
          </div>
        </div>
      </Block>

      <Block title={t('Reflection', '反思')} className="!mb-[var(--space-xxl)]">
        <p className="text-[1.2rem] max-w-4xl leading-relaxed">
          {t(
            'FeelWay treats the cart and the shelf as one system rather than adding another app. The prototypes simulate navigation with preset vibration patterns, and the shelf responds with recorded audio. Real indoor positioning and testing with blind and low-vision shoppers are the next steps.',
            'FeelWay 把购物车和货架当作一个系统来设计，而不是再做一个 App。目前的原型用预设振动模式模拟导航，货架用录好的音频做出回应。下一步是接入真正的室内定位，并和盲人及低视力购物者一起测试。',
          )}
        </p>
      </Block>

      <div className="border-t border-black/8 my-[var(--space-xxl)]" />

      <section className="mb-[var(--space-xxl)]">
        <h3 className="type-caption mb-[var(--space-sm)]">{t('Credits', '署名')}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--space-md)]">
          {[
            [t('Team', '团队'), 'Ryan Yu'],
            [t('Role', '角色'), t('Research, product design, prototyping', '研究、产品设计、原型制作')],
            [t('Year', '年份'), '2026'],
            [t('Tools', '工具'), 'Figma, Rhino, Arduino'],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="type-caption mb-[var(--space-xs)]">{label}</p>
              <p className="type-body">{value}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
