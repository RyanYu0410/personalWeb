import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

import { useIsPhone } from '../lib/device';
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

/* ---------- content ---------- */

const barriers = [
  { n: '01', title: 'Visual dependency', text: 'Critical shelf information is delivered mainly through small, visual labels.', src: 'barrier-visual', stats: [{ v: 78, l: 'of visually impaired shoppers find it difficult to locate products independently' }] },
  { n: '02', title: 'Product identification', text: 'Similar packs complicate in-store product checks. Labels can be hard to read.', src: 'barrier-product', points: ['Smaller packaging', 'Small text and complex labels', 'Hard to distinguish'] },
  { n: '03', title: 'Spatial navigation', text: 'Store reconfiguration and unfamiliar aisles complicate product-level wayfinding.', src: 'barrier-spatial', stats: [{ v: 62, l: 'have experienced disorientation in large stores' }, { v: 45, l: 'find it challenging to locate specific sections' }] },
  { n: '04', title: 'Haptic interaction', text: 'Vibration can express directional signals and item confirmation.', src: 'barrier-haptic', points: ['Limited tactile information', 'Smooth or complex surfaces', 'Inconsistent tactile cues'] },
];

const coverage = [
  { cap: 'In-store navigation', online: false, vo: false },
  { cap: 'Product location', online: false, vo: false },
  { cap: 'Non-visual feedback', online: false, vo: true },
  { cap: 'Physical confirmation', online: false, vo: false },
];

const persona = [
  { k: 'Goals', items: ['Find products efficiently', 'Confirm the correct item', 'Navigate unfamiliar stores'] },
  { k: 'Pain points', items: ['Unclear shelf locations', 'Similar product packaging', 'Changing product positions'] },
  { k: 'Behaviors', items: ['Uses accessible phone tools', 'Relies on familiar store layouts', 'Requests help when needed'] },
  { k: 'Needs', items: ['Directional guidance', 'Precise product location', 'Non-visual confirmation'] },
];

// y: 0 = best, 1 = worst
const journey = [
  { name: 'Enter store', action: 'Enter and orient to the environment', pain: 'Unfamiliar store layout', feel: 'Hopeful', y: 0.1, opp: 'Accessible orientation' },
  { name: 'Find aisle', action: 'Find the appropriate product category', pain: 'Limited directional cues', feel: 'Uncertain', y: 0.35, opp: 'Haptic aisle navigation' },
  { name: 'Locate product', action: 'Explore shelves in the aisle', pain: 'Exact shelf position is unclear', feel: 'Frustrated', y: 0.8, opp: 'Shelf-level guidance' },
  { name: 'Identify item', action: 'Compare packaging and read labels', pain: 'Similar packaging and small labels', feel: 'Most difficult', y: 0.92, opp: 'Product identity support' },
  { name: 'Pick product', action: 'Select the target item', pain: 'Uncertain whether item is correct', feel: 'Improving', y: 0.45, opp: 'Confirmation feedback' },
  { name: 'Checkout', action: 'Complete purchase and exit', pain: 'Need to recheck selection', feel: 'Relieved', y: 0.05, opp: 'Accessible checkout' },
];

const interventions = [
  { n: '01', title: 'Smart Cart Retrofit', sub: 'Navigation + directional guidance', items: [['Tactile handle', 'Vibration-based directional cues'], ['Navigation support', 'Guides users to the right aisle'], ['Task interface', 'Select and track shopping items']] },
  { n: '02', title: 'Tactile Shelf System', sub: 'Shelf-level location + feedback', items: [['Tactile markers', 'Identify the correct shelf position'], ['Product zone cues', 'Narrow down the target product area'], ['Pickup feedback', 'Support selection confirmation']] },
];

const patterns: { name: string; cells: number[] }[] = [
  { name: 'Left', cells: [1, 0, 1, 0, 0, 0, 0, 0] },
  { name: 'Arrive', cells: [1, 1, 1, 1, 0, 0, 0, 0] },
  { name: 'Confirm', cells: [1, 0, 1, 0, 1, 0, 0, 0] },
];

const tech = [
  { n: '01', title: 'UWB indoor positioning', sub: 'Cart-level navigation', src: 'uwb-map', lines: ['Indoor ranging supports aisle-level route guidance.', 'Cart position informs route updates and target proximity.', 'Accuracy depends on anchor geometry and obstructions.'], principle: 'UWB anchors + tags + localization engine' },
  { n: '02', title: 'Sensor fusion for smart shelves', sub: 'Weight + product identity mapping', src: 'smart-shelf', lines: ['Weight sensing detects pickup and replacement events.', 'Identity mapping links sensor events to shelf positions.', 'RFID can supplement SKU identification where deployed.'], principle: 'sensor fusion supports item-event inference' },
  { n: '04', title: 'Digital twin & service logic', sub: 'Context-aware navigation and feedback', src: 'rtls', lines: ['Product data → shelf mapping → sensor events → feedback logic.'], principle: 'data model + event processing + feedback logic' },
];

const userFlow = [
  { n: '01', title: 'Select task', text: 'Choose a product from the list.', src: 'flow-1' },
  { n: '02', title: 'Navigate', text: 'Receive directional haptic cues.', src: 'flow-2' },
  { n: '03', title: 'Locate', text: 'Follow tactile shelf markers.', src: 'flow-3' },
  { n: '04', title: 'Confirm', text: 'Pick the item and receive feedback.', src: 'flow-4' },
  { n: '05', title: 'Next task', text: 'Continue to the next item.' },
];

const layers = [
  { name: 'User interface', color: PURPLE, items: ['Smart cart', 'Tactile shelf'] },
  { name: 'Sensing', color: '#3B82C4', items: ['Cart position', 'Pickup detection', 'Shelf interaction'] },
  { name: 'Service logic', color: '#7A5AE0', items: ['Navigation engine', 'Product matching', 'Confirmation logic', 'Task progress'] },
  { name: 'Retail data', color: '#E08A3C', items: ['Product database', 'Store layout', 'Shelf mapping', 'Inventory status'] },
  { name: 'Operations', color: '#1F9E7A', items: ['System monitoring', 'Exception handling', 'Maintenance & update'] },
];

const components = [
  { src: 'comp-motor', name: 'Vibration motor', role: 'Haptic feedback' },
  { src: 'comp-ir', name: 'Infrared sensor', role: 'Distance sensing' },
  { src: 'comp-mcu', name: 'Microcontroller', role: 'System control' },
  { src: 'comp-speaker', name: 'Speaker', role: 'Audio cue' },
  { src: 'comp-gps', name: 'GPS', role: 'Locate cart' },
];

function EmotionCurve() {
  const W = 600, H = 90;
  const xs = journey.map((_, i) => ((i + 0.5) * W) / journey.length);
  const ys = journey.map((j) => 14 + j.y * (H - 28));
  const d = xs.map((x, i) => `${i ? 'L' : 'M'}${x},${ys[i]}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Emotion curve: hopeful, uncertain, frustrated, most difficult, improving, relieved">
      <path d={d} fill="none" stroke={PURPLE} strokeWidth="2" />
      {journey.map((j, i) => (
        <circle key={j.name} cx={xs[i]} cy={ys[i]} r="5" fill={j.y > 0.7 ? CORAL : PURPLE} />
      ))}
    </svg>
  );
}

/* ---------- page ---------- */

export default function FeelWayStudy() {
  const isPhone = useIsPhone();

  return (
    <>
      {/* hero */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mb-[var(--space-xxxl)] items-start">
        <div className="flex-1 min-w-0 pt-[var(--space-md)]">
          <h1 className="type-h1">FeelWay</h1>
          <div className="flex gap-[var(--space-md)] mt-[var(--space-lg)] flex-wrap">
            <span className="type-caption">2026.10 – 2026.11</span>
            <span className="type-caption">A haptic-guided accessible shopping system</span>
          </div>
          <div className="flex gap-[var(--space-sm)] flex-wrap mt-[var(--space-lg)]">
            {['Inclusive design', 'Industrial design', 'Service design'].map((tag) => (
              <span key={tag} className="font-mono text-[0.65rem] tracking-widest uppercase px-3 py-1 rounded-full border border-black/18 text-[var(--color-text-muted)]">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="w-full md:w-[55%] shrink-0">
          <img src={img('hero')} alt="A shopper in dark glasses takes a carton from a supermarket shelf fitted with tactile markers" className="w-full rounded-xl object-cover" style={{ aspectRatio: '4 / 3', objectPosition: '72% center' }} />
        </div>
      </div>

      {/* overview */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mt-[var(--space-xxxl)] mb-[var(--space-xxxl)] items-start py-[var(--space-xxl)] px-[var(--space-md)] border-t border-b border-black/8">
        <h3 className="shrink-0 pt-[3px] text-[var(--color-text-muted)]" style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.25rem)', letterSpacing: '0.04em' }}>
          Overview
        </h3>
        <p className="leading-relaxed max-w-2xl ml-auto" style={{ fontSize: 'clamp(1rem, 1.3vw, 1.15rem)' }}>
          Supermarkets designed primarily for sight make independent shopping hard for people with visual impairments: unclear labels, similar packaging and changing shelf layouts. FeelWay is a haptic-based retail system that combines tactile shelf guidance, a wearable-style cart attachment and indoor navigation. Through touch and vibration, it helps shoppers locate, identify and select products with more confidence and independence.
        </p>
      </div>

      {/* statement */}
      <motion.div className="mb-[var(--space-xxxl)]" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.8, ease }}>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>Find the aisle.</p>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)', color: PURPLE }}>Feel the shelf.</p>
        <p className="font-bold leading-[1.1] tracking-tight text-right" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>Confirm the choice.</p>
        <div className="mt-[var(--space-lg)] rounded-2xl overflow-hidden flex items-center justify-center py-[var(--space-lg)]" style={{ background: `radial-gradient(ellipse at 30% 40%, #fff 0%, ${LILAC} 60%, #DCD4F7 100%)` }}>
          <img src={img('final-cart')} alt="Smart cart attachment clamped to a cart handle: left, center and right buttons" className="w-[88%] max-w-[900px]" />
        </div>
      </motion.div>

      {/* background */}
      <Block title="Background" headline="A more inclusive shopping experience.">
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-[var(--space-xl)] items-start mb-[var(--space-xl)]">
          <div className="grid grid-cols-[2fr_1fr] gap-[var(--space-sm)]">
            <Photo src={img('context')} alt="A woman with a white cane walking down a supermarket aisle" ratio="aspect-[3/4]" className="row-span-3" caption="In-store context" />
            <Photo src={img('context-cereal')} alt="Cereal aisle sign" ratio="aspect-[4/3]" />
            <Photo src={img('context-shelf')} alt="A hand reaching for a box on a shelf" ratio="aspect-[4/3]" />
            <Photo src={img('context-signs')} alt="Aisle signs: condiments, beverages, snacks, personal care" ratio="aspect-[4/3]" />
          </div>
          <div>
            <p className="text-[1.15rem] leading-relaxed mt-0 mb-[var(--space-lg)]">
              Supermarkets communicate through labels, packaging, shelf layouts and visual signs. For visually impaired shoppers, this can disrupt product search and choice.
            </p>
            <Label>Key challenges</Label>
            <div className="flex flex-col gap-[var(--space-sm)]">
              {[['Finding products', 'Unclear shelf position'], ['Identifying items', 'Similar packaging'], ['Navigating aisles', 'Changing store layouts']].map(([t, s], i) => (
                <div key={t} className="flex items-center gap-[var(--space-md)] rounded-xl bg-black/[0.03] border border-black/8 px-[var(--space-md)] py-[var(--space-sm)]">
                  <span className="w-8 h-8 rounded-full text-[0.8rem] font-semibold flex items-center justify-center" style={{ background: LILAC, color: DEEP }}>0{i + 1}</span>
                  <div>
                    <p className="m-0 font-semibold">{t}</p>
                    <p className="m-0 text-[0.9rem] text-[var(--color-text-muted)]">{s}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="m-0 text-[0.78rem] text-[var(--color-text-muted)] italic">Some images generated with ChatGPT.</p>
      </Block>

      {/* secondary research */}
      <Block title="Secondary research" headline="Four interrelated barriers in the in-store journey.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-xl)]">
          {barriers.map((b) => (
            <div key={b.n} className="rounded-2xl border border-black/10 overflow-hidden bg-white flex flex-col">
              <img src={img(b.src)} alt="" aria-hidden loading="lazy" className="w-full aspect-[16/7] object-cover grayscale" />
              <div className="p-[var(--space-md)] flex-1">
                <p className="m-0 italic font-bold text-[1.2rem]" style={{ color: PURPLE }}>{b.n}</p>
                <p className="m-0 text-[1.05rem] font-bold uppercase tracking-wide">{b.title}</p>
                <p className="m-0 mt-1 text-[0.95rem] text-[var(--color-text-muted)]">{b.text}</p>
                {b.stats && (
                  <div className={`grid gap-[var(--space-md)] mt-[var(--space-md)] ${b.stats.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {b.stats.map((s) => (
                      <div key={s.l}>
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
          <Label tone={DEEP}>Research insight</Label>
          <p className="m-0 mb-[var(--space-md)] text-[1.1rem]">Access is a connected journey, not a single recognition task.</p>
          <Chain items={['Find aisle', 'Locate item', 'Verify choice']} />
        </div>
      </Block>

      {/* competitors */}
      <Block title="Competitor analysis" headline="Existing solutions, different access gaps.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-xl)]">
          {[
            { src: 'comp-online', name: 'Online grocery', sub: 'Remote shopping services', good: 'Remote access to products', bad: 'No direct in-store guidance' },
            { src: 'comp-voiceover', name: 'iPhone VoiceOver', sub: 'Built-in screen accessibility', good: 'Speech and accessible controls', bad: 'No shelf-level localization' },
          ].map((c) => (
            <div key={c.name}>
              <Photo src={img(c.src)} alt={c.name} ratio="aspect-[16/9]" />
              <p className="m-0 mt-2 text-[1.05rem] font-bold uppercase tracking-wide">{c.name}</p>
              <p className="m-0 text-[0.9rem] text-[var(--color-text-muted)] mb-2">{c.sub}</p>
              <p className="m-0 text-[0.95rem]"><span className="inline-block w-2.5 h-2.5 rounded-full mr-2 bg-[#3E9A6B]" />{c.good}</p>
              <p className="m-0 text-[0.95rem]"><span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ background: CORAL }} />{c.bad}</p>
            </div>
          ))}
        </div>
        <Label>Comparative coverage</Label>
        <div className="overflow-x-auto mb-[var(--space-md)]">
          <table className="w-full min-w-[480px] border-collapse text-left text-[0.95rem]">
            <thead>
              <tr className="border-b border-black/20">
                <th className="type-caption py-2 font-normal w-[40%]">Capability</th>
                <th className="type-caption py-2 font-normal text-center">Online</th>
                <th className="type-caption py-2 font-normal text-center">VoiceOver</th>
                <th className="type-caption py-2 font-normal text-center" style={{ color: PURPLE, background: LILAC }}>FeelWay</th>
              </tr>
            </thead>
            <tbody>
              {coverage.map((r) => (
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
          <span className="type-caption mr-2" style={{ color: PURPLE }}>Design gap</span>
          Create a system that connects navigation, shelf location and tactile confirmation.
        </p>
      </Block>

      {/* persona */}
      <Block title="Persona">
        <div className="grid grid-cols-1 md:grid-cols-[0.7fr_1.3fr] gap-[var(--space-xl)] items-start">
          <Photo src={img('persona')} alt="Lily, 32, in dark glasses with a white cane, in a supermarket" ratio="aspect-[2/3]" caption="Profile image generated with ChatGPT" />
          <div>
            <p className="m-0 text-[2rem] font-bold leading-tight">Lily, 32</p>
            <p className="m-0 text-[var(--color-text-muted)] mb-[var(--space-lg)]">Partially sighted · Independent shopper</p>
            <blockquote className="m-0 mb-[var(--space-xl)] pl-[var(--space-md)]" style={{ borderLeft: `4px solid ${PURPLE}` }}>
              <p className="m-0 text-[1.35rem] italic font-semibold leading-snug">“I want to shop independently, without constantly asking for help.”</p>
            </blockquote>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-lg)]">
              {persona.map((p) => (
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
      <Block title="Customer journey map" headline="High uncertainty during product location and identification.">
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-[6.5rem_repeat(6,minmax(8.5rem,1fr))] gap-x-2 gap-y-2 min-w-[880px] text-[0.9rem] leading-snug">
            <div />
            {journey.map((j, i) => (
              <div key={j.name} className="rounded-lg px-2 py-1.5 font-semibold flex items-center gap-2" style={{ background: LILAC, color: DEEP }}>
                <span className="w-6 h-6 shrink-0 rounded-full text-white text-[0.7rem] flex items-center justify-center" style={{ background: PURPLE }}>0{i + 1}</span>
                {j.name}
              </div>
            ))}
            <div />
            {journey.map((j, i) => (
              <img key={j.name} src={img(`j${i + 1}`)} alt={j.name} loading="lazy" className="w-full aspect-[174/143] object-cover rounded-lg" />
            ))}
            <p className="m-0 font-semibold self-center" style={{ color: DEEP }}>Actions</p>
            {journey.map((j) => <p key={j.name} className="m-0 rounded-lg border border-black/8 bg-white p-2">{j.action}</p>)}
            <p className="m-0 font-semibold self-center" style={{ color: DEEP }}>Pain points</p>
            {journey.map((j) => (
              <p key={j.name} className="m-0 rounded-lg border border-black/8 bg-white p-2"><span className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle" style={{ background: CORAL }} />{j.pain}</p>
            ))}
            <p className="m-0 font-semibold self-center" style={{ color: DEEP }}>Emotions</p>
            <div className="col-span-6 rounded-lg py-2" style={{ background: '#FAF9FE' }}>
              <div className="grid grid-cols-6 text-center text-[0.75rem] mb-1">
                {journey.map((j) => <span key={j.name} style={{ color: j.y > 0.7 ? CORAL : PURPLE }}>{j.feel}</span>)}
              </div>
              <EmotionCurve />
            </div>
            <p className="m-0 font-semibold self-center" style={{ color: DEEP }}>Opportunities</p>
            {journey.map((j) => <p key={j.name} className="m-0 rounded-lg p-3 text-center" style={{ background: LILAC, color: PURPLE }}>{j.opp}</p>)}
          </div>
        </div>
        <p className="type-caption mt-[var(--space-sm)] md:hidden">Swipe to see all 6 stages →</p>
      </Block>

      {/* opportunity */}
      <Block title="Design opportunity" headline="From shopping barriers to actionable interventions.">
        <p className="text-[1.05rem] text-[var(--color-text-muted)] max-w-3xl -mt-[var(--space-md)] mb-[var(--space-lg)]">
          Two complementary physical interventions create a tactile-guided shopping experience for people with visual impairments.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-md)]">
          {interventions.map((iv) => (
            <div key={iv.n} className="rounded-2xl border border-black/10 bg-white p-[var(--space-lg)]">
              <p className="m-0 flex items-baseline gap-3">
                <span className="px-2 rounded text-[0.95rem] font-semibold" style={{ background: LILAC, color: PURPLE }}>{iv.n}</span>
                <span className="text-[1.3rem] font-semibold">{iv.title}</span>
              </p>
              <p className="m-0 mt-1 mb-[var(--space-md)] text-[0.9rem] text-[var(--color-text-muted)]">{iv.sub}</p>
              <dl className="m-0 flex flex-col gap-[var(--space-sm)]">
                {iv.items.map(([t, s]) => (
                  <div key={t} className="border-t border-black/8 pt-[var(--space-sm)]">
                    <dt className="font-semibold">{t}</dt>
                    <dd className="m-0 text-[0.9rem] text-[var(--color-text-muted)]">{s}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="m-0 rounded-xl px-[var(--space-lg)] py-[var(--space-md)]" style={{ background: LILAC }}>
          <span className="font-semibold" style={{ color: DEEP }}>Integrated service logic.</span> The smart cart guides users to the aisle; tactile shelf cues help identify the target position and support confirmation.
        </p>
      </Block>

      {/* technical research */}
      <Block title="Technical research" headline="Industrial technology strategy.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)]">
          {tech.slice(0, 2).map((t) => (
            <TechCard key={t.n} t={t} />
          ))}
          <div className="rounded-2xl border border-black/10 bg-white p-[var(--space-lg)] flex flex-col">
            <TechHead n="03" title="Programmable haptic feedback" sub="Navigation + confirmation cues" />
            <div className="grid grid-cols-[auto_1fr] gap-[var(--space-lg)] items-center my-[var(--space-md)]">
              <img src={img('motor')} alt="Coin vibration motor" loading="lazy" className="w-24" />
              <div className="flex flex-col gap-2">
                {patterns.map((p) => (
                  <div key={p.name} className="grid grid-cols-[4.5rem_1fr] items-center gap-2 text-[0.9rem]">
                    <span>{p.name}</span>
                    <span className="flex gap-1.5">
                      {p.cells.map((c, i) => (
                        <span key={i} className={c ? 'w-4 h-4 rounded-[3px]' : 'w-4 h-[2px] self-center'} style={{ background: c ? PURPLE : '#CFC8F1' }} />
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="m-0 text-[0.95rem] text-[var(--color-text-muted)] flex-1">Distinct vibration cues convey direction and confirmation.</p>
            <p className="m-0 mt-[var(--space-md)] rounded-lg px-3 py-2 text-[0.85rem]" style={{ background: '#FAF9FE' }}>Industrial principle: ERM / LRA + programmable driver</p>
          </div>
          <TechCard t={tech[2]} />
        </div>
      </Block>

      {/* system concept */}
      <Block title="System concept" headline="Integrated service architecture and user flow.">
        <Label>User flow</Label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-[var(--space-md)] mb-[var(--space-xxl)]">
          {userFlow.map((f) => (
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
        <Label>System architecture</Label>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.3fr_1fr] gap-[var(--space-md)] items-stretch">
          <Layer layer={layers[1]} />
          <div className="flex flex-col gap-[var(--space-md)]">
            <Layer layer={layers[0]} />
            <Layer layer={layers[2]} />
            <Layer layer={layers[4]} />
          </div>
          <Layer layer={layers[3]} />
        </div>
        <p className="m-0 mt-[var(--space-sm)] text-[0.85rem] text-[var(--color-text-muted)]">Sensing and retail data feed the service logic, which drives the cart and the shelf. Operations keeps the system running.</p>
      </Block>

      {/* prototyping */}
      <Block title="Prototyping">
        <Label>Initial concept sketches</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-xxl)]">
          <Photo src={img('sketch-cart')} alt="Sketches: modular add-on for shopping cart handles, turn left / right, three handle variants" caption="A · Smart cart attachment" ratio="aspect-[14/9]" fit="contain" bg="#fff" />
          <Photo src={img('sketch-shelf')} alt="Sketches: auto-fronting pusher, position markers, presence sensor" caption="B · Tactile shelf system" ratio="aspect-[14/9]" fit="contain" bg="#fff" />
        </div>

        <Label>Prototype making</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-lg)]">
          <Photo src={img('proto-cart')} alt="Cardboard cart attachment with two vibration motors on a cart handle" caption="A · Smart cart attachment" ratio="aspect-[4/3]" />
          <Photo src={img('proto-shelf')} alt="Cardboard tactile shelf strip with raised markers on a store shelf" caption="B · Tactile shelf system" ratio="aspect-[4/3]" />
        </div>
        <div className="rounded-2xl p-[var(--space-lg)] mb-[var(--space-xl)]" style={{ background: LILAC }}>
          <Label tone={DEEP}>Interaction logic</Label>
          <Chain items={['Select task', 'Navigate', 'Locate', 'Confirm', 'Next task']} />
        </div>

        <Label>Key components</Label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-[var(--space-sm)] mb-[var(--space-xxl)]">
          {components.map((c) => (
            <div key={c.name} className="rounded-xl border border-black/10 bg-white p-[var(--space-sm)] text-center">
              <div className="h-20 flex items-center justify-center">
                <img src={img(c.src)} alt={c.name} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
              <p className="m-0 mt-2 text-[0.92rem] font-semibold">{c.name}</p>
              <p className="m-0 text-[0.78rem] text-[var(--color-text-muted)]">{c.role}</p>
            </div>
          ))}
        </div>

        <Label>Circuit connection & coding</Label>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-[var(--space-xl)] items-center mb-[var(--space-xl)]">
          <div>
            <p className="m-0 font-semibold" style={{ color: DEEP }}>Part A · Smart cart attachment</p>
            <p className="m-0 mt-1 text-[1rem] leading-relaxed">Arduino plays preset vibration patterns to simulate navigation, because GPS is not accurate enough indoors for shelf-level guidance.</p>
          </div>
          <img src={img('circuit-a')} alt="Wiring: battery, Arduino Uno, GPS module and two vibration motors" loading="lazy" className="w-full" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-[var(--space-xl)] items-center mb-[var(--space-xl)]">
          <div>
            <p className="m-0 font-semibold" style={{ color: DEEP }}>Part B · Tactile shelf system</p>
            <p className="m-0 mt-1 text-[1rem] leading-relaxed">An infrared sensor detects nearby objects and plays prerecorded audio from a microSD card through a speaker, simulating real-time shelf feedback.</p>
          </div>
          <img src={img('circuit-b')} alt="Wiring: infrared sensor, MP3 module, speaker and power adapter" loading="lazy" className="w-full" />
        </div>
        <div className="grid grid-cols-2 gap-[var(--space-md)] mb-[var(--space-xs)]">
          <Photo src={img('code-a')} alt="Arduino sketch: motor setup and pulse functions" ratio="aspect-[1000/880]" fit="contain" />
          <Photo src={img('code-b')} alt="Arduino sketch: left, right and arrival vibration loops" ratio="aspect-[1000/880]" fit="contain" />
        </div>
        <p className="m-0 mb-[var(--space-xxl)] text-[0.78rem] text-[var(--color-text-muted)] italic">Circuit wiring diagrams generated with ChatGPT.</p>

        <Label>In-store testing</Label>
        {isPhone ? (
          <SwipeDeck
            label="In-store testing"
            items={[
              { key: 'c', content: <img src={img('test-cart')} alt="Testing the cart attachment in a store aisle" loading="lazy" className="aspect-[4/3] object-cover" />, caption: 'Cart attachment' },
              { key: 's', content: <img src={img('test-shelf')} alt="Testing the shelf strip in a drinks aisle" loading="lazy" className="aspect-[4/3] object-cover" />, caption: 'Shelf strip' },
              { key: 'i', content: <img src={img('proto-cart-inside')} alt="Inside the cart attachment: Arduino and wiring" loading="lazy" className="aspect-[4/3] object-contain" />, caption: 'Inside the cart attachment' },
            ]}
          />
        ) : (
          <div className="grid grid-cols-3 gap-[var(--space-md)]">
            <Photo src={img('test-cart')} alt="Testing the cart attachment in a store aisle" caption="Cart attachment" ratio="aspect-[4/3]" />
            <Photo src={img('test-shelf')} alt="Testing the shelf strip in a drinks aisle" caption="Shelf strip" ratio="aspect-[4/3]" />
            <Photo src={img('proto-cart-inside')} alt="Inside the cart attachment: Arduino and wiring" caption="Inside the cart attachment" ratio="aspect-[4/3]" fit="contain" />
          </div>
        )}
      </Block>

      {/* final */}
      <Block title="Final output">
        <div className="rounded-3xl overflow-hidden mb-[var(--space-xl)] p-[var(--space-lg)]" style={{ background: `radial-gradient(ellipse at 40% 30%, #fff 0%, ${LILAC} 55%, #DCD4F7 100%)` }}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.8fr] gap-[var(--space-lg)] items-center">
            <div>
              <p className="m-0 text-[1.5rem] font-semibold pl-3" style={{ borderLeft: `4px solid ${PURPLE}`, color: DEEP }}>Smart Cart Attachment</p>
              <p className="m-0 mt-2 mb-[var(--space-lg)] text-[1rem]">A modular add-on for existing carts, providing tactile navigation and haptic feedback.</p>
              {[['Directional vibrations', 'Guide users along the route'], ['Clamp-on installation', 'Quick and non-invasive']].map(([t, s]) => (
                <div key={t} className="flex items-center gap-3 mb-[var(--space-sm)]">
                  <span className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-[1.1rem] bg-white" style={{ borderColor: PURPLE, color: PURPLE }}>◦</span>
                  <div>
                    <p className="m-0 font-semibold">{t}</p>
                    <p className="m-0 text-[0.88rem] text-[var(--color-text-muted)]">{s}</p>
                  </div>
                </div>
              ))}
            </div>
            <img src={img('final-cart')} alt="Smart cart attachment render on a cart handle" loading="lazy" className="w-full" />
          </div>
          <div className="mt-[var(--space-lg)] rounded-2xl border bg-white/60 p-[var(--space-md)]" style={{ borderColor: `${PURPLE}55` }}>
            <p className="m-0 mb-[var(--space-sm)] inline-block px-3 py-1 rounded-full text-[0.9rem] font-semibold" style={{ background: LILAC, color: DEEP }}>Three views</p>
            <div className="grid grid-cols-3 gap-[var(--space-md)] items-center">
              <img src={img('view-front')} alt="Front view: left, center and right buttons" loading="lazy" className="w-full" />
              <img src={img('view-side')} alt="Back view with two clamps" loading="lazy" className="w-full" />
              <img src={img('view-clamp')} alt="Side view of the clamp ring" loading="lazy" className="w-[45%] mx-auto" />
            </div>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden p-[var(--space-lg)]" style={{ background: `radial-gradient(ellipse at 60% 30%, #fff 0%, ${LILAC} 55%, #DCD4F7 100%)` }}>
          <div className="grid grid-cols-1 lg:grid-cols-[1.8fr_1fr] gap-[var(--space-lg)] items-center">
            <img src={img('final-shelf')} alt="Tactile shelf system render: rails with raised markers, spring-loaded fronting" loading="lazy" className="w-full max-w-[720px] mx-auto" />
            <div className="flex flex-col gap-[var(--space-md)]">
              {[['detail-markers', 'Tactile markers'], ['detail-presence', 'Presence sensing'], ['detail-spring', 'Spring-loaded fronting']].map(([src, label]) => (
                <div key={src} className="flex items-center gap-[var(--space-md)]">
                  <img src={img(src)} alt={label} loading="lazy" className="w-24 aspect-square rounded-full object-cover border-2 bg-white" style={{ borderColor: PURPLE }} />
                  <span className="font-semibold">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-[var(--space-lg)] rounded-2xl border bg-white/60 p-[var(--space-md)] grid grid-cols-1 md:grid-cols-[1fr_2.4fr] gap-[var(--space-lg)] items-center" style={{ borderColor: `${PURPLE}55` }}>
            <div>
              <p className="m-0 text-[1.3rem] font-semibold pl-3" style={{ borderLeft: `4px solid ${PURPLE}`, color: DEEP }}>Tactile Shelf System</p>
              <p className="m-0 mt-2 text-[0.95rem]">A shelf-edge retrofit that supports product localization and confirmation through tactile and physical cues.</p>
            </div>
            <div className="relative pb-8">
              <img src={img('rail')} alt="Shelf rail with raised dot and bar markers" loading="lazy" className="w-full" />
              <span className="absolute left-[18%] bottom-0 -translate-x-1/2 text-[0.9rem] flex flex-col items-center"><span className="w-px h-5 mb-1" style={{ background: PURPLE }} />Item</span>
              <span className="absolute left-[81%] bottom-0 -translate-x-1/2 text-[0.9rem] flex flex-col items-center"><span className="w-px h-5 mb-1" style={{ background: PURPLE }} />Aisle</span>
            </div>
          </div>
        </div>
      </Block>

      <Block title="Reflection" className="!mb-[var(--space-xxl)]">
        <p className="text-[1.2rem] max-w-4xl leading-relaxed">
          FeelWay treats the cart and the shelf as one system rather than adding another app. The prototypes simulate navigation with preset vibration patterns, and the shelf responds with recorded audio. Real indoor positioning and testing with blind and low-vision shoppers are the next steps.
        </p>
      </Block>

      <div className="border-t border-black/8 my-[var(--space-xxl)]" />

      <section className="mb-[var(--space-xxl)]">
        <h3 className="type-caption mb-[var(--space-sm)]">Credits</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--space-md)]">
          {([
            ['Team', 'Ryan Yu'],
            ['Role', 'Research, product design, prototyping'],
            ['Year', '2026'],
            ['Tools', 'Figma, Rhino, Arduino'],
          ] as const).map(([label, value]) => (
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

function TechCard({ t }: { t: (typeof tech)[number] }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-[var(--space-lg)] flex flex-col">
      <TechHead n={t.n} title={t.title} sub={t.sub} />
      <img src={img(t.src)} alt={t.title} loading="lazy" className="w-full aspect-[16/9] object-contain my-[var(--space-md)] rounded-lg" />
      <div className="flex-1">
        {t.lines.map((l) => <p key={l} className="m-0 text-[0.95rem] leading-relaxed">{l}</p>)}
      </div>
      <p className="m-0 mt-[var(--space-md)] rounded-lg px-3 py-2 text-[0.85rem]" style={{ background: '#FAF9FE' }}>Industrial principle: {t.principle}</p>
    </div>
  );
}

function Layer({ layer }: { layer: (typeof layers)[number] }) {
  return (
    <div className="rounded-2xl p-[var(--space-md)] h-full" style={{ background: `${layer.color}12`, border: `1px solid ${layer.color}40` }}>
      <p className="m-0 mb-[var(--space-sm)] inline-block px-3 py-0.5 rounded-full text-white text-[0.8rem] font-semibold" style={{ background: layer.color }}>{layer.name}</p>
      <ul className="m-0 p-0 list-none flex flex-wrap gap-x-4 gap-y-1 text-[0.92rem]">
        {layer.items.map((i) => <li key={i}>{i}</li>)}
      </ul>
    </div>
  );
}
