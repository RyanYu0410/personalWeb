import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';

import { useIsPhone } from '../lib/device';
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

/* ---------- content ---------- */

const failures = [
  { label: 'Item could not be repaired', n: 1640 },
  { label: 'Spare parts unavailable at the session', n: 1314 },
  { label: 'Fault could not be identified', n: 954 },
];

const questions = [
  { key: 'Visible', src: 'q-visible', q: 'What broke? Who can see it on site?', bg: '#111' },
  { key: 'Stock', src: 'q-stock', q: 'What can we use when standard parts are missing?', bg: '#E9DDC8' },
  { key: 'Fit', src: 'q-fit', q: 'How can we tell if the object fits?', bg: '#EDE6D6' },
  { key: 'Care', src: 'q-care', q: 'Who checks access? How will it stay open?', bg: '#3b2a20' },
];

const service = [
  { title: 'Survey', text: 'Survey damage and show the other side what is needed.' },
  { title: 'Supply', text: 'Offer an object and check if its properties fit the need.' },
  { title: 'Repair', text: 'Align and fit the part on site. Check that the route is open.' },
  { title: 'Accumulate', text: 'Save the repair so the next visit can build on it.' },
];

const investigate = [
  { n: '1', title: 'Approach', q: 'What is blocked? Can the other side see it?', text: 'Mark the gap, affected route, and who can explain the need on site.', tags: 'Location / blocked route / visible need', tone: GREEN },
  { n: '2', title: 'Inspect', q: 'What size and properties are needed?', text: 'Compare available materials by size, support and mounting position.', tags: 'Missing function / available material / fit conditions', tone: RUST },
  { n: '3', title: 'Return', q: 'Who verifies the repair and records it?', text: 'Walk the route to confirm access, then reload to check that it remains open.', tags: 'Recheck / restore access / save state', tone: GREEN },
];

const principles = [
  { key: 'Legibility', head: 'Visible needs', text: 'Show the other side what is broken. A site marker carries the repair request.', obj: ['obj-bracket', 'obj-ruler'], tone: GREEN },
  { key: 'Sightline', head: 'Different viewpoints', text: 'One sees the site. The other has materials. One request connects the site and supply point.', obj: [], tone: GREEN },
  { key: 'Material fit', head: 'Match what the gap needs', text: 'Give immediate feedback so the supplier can retry.', obj: ['obj-plate'], tone: RUST },
  { key: 'Responsibility', head: 'Verification', text: 'Cross the repaired route, then save the result. On the next visit, the repaired route can be used again.', obj: ['obj-glove'], tone: GREEN },
];

const roles = [
  { name: 'Field Surveyor', text: 'Find and report the break.', src: 'out-survey' },
  { name: 'Material Supplier', text: 'Offer a suitable material.', src: 'out-supply' },
  { name: 'Repairer', text: 'Rotate and fit the part.', src: 'out-repair' },
  { name: 'Verifier', text: 'Cross to verify access.', src: 'out-return' },
];

const slots = [
  { name: 'Old key', props: 'Rigid / long', use: 'Bridge span', built: true },
  { name: 'Checkered cloth', props: 'Flexible', use: 'Cover or sail', built: false },
  { name: 'Ceramic cup', props: 'Hollow', use: 'Channel or hold', built: false },
  { name: 'Small stone', props: 'Heavy', use: 'Ballast or anchor', built: false },
];

const blueprint = [
  { stage: 'Need', front: 'Spot gap', touch: 'Marker', back: 'Log need' },
  { stage: 'Contribution', front: 'Submit', touch: 'Station', back: 'Check fit' },
  { stage: 'Assembly', front: 'Align part', touch: 'Slot', back: 'Check pose' },
  { stage: 'Continuity', front: 'Cross', touch: 'Arrival light', back: 'Save' },
];

type Step = { n: string; title: string; text: string; src?: string; lane: 'vr' | 'station' };
const flow: Step[] = [
  { n: '01', title: 'Enter', text: 'Explore the ruins. Find the broken bridge.', src: 'flow-enter', lane: 'vr' },
  { n: '02', title: 'Survey', text: 'Read the marker. Request a repair.', src: 'flow-survey', lane: 'vr' },
  { n: '03', title: 'Offer', text: 'Choose a key, cloth, cup or stone.', src: 'flow-offer', lane: 'station' },
  { n: '04', title: 'Align', text: 'Grab and rotate the key. Bring it to the slot.', src: 'flow-align', lane: 'vr' },
  { n: '05', title: 'Mend', text: 'Fit the part to reopen the route and save it.', src: 'flow-mend', lane: 'vr' },
  { n: '06', title: 'Cross & return', text: 'Cross to verify. Reload to restore the repair.', lane: 'vr' },
];
const gates: Record<string, { q: string; no: string }> = {
  '03': { q: 'Material match?', no: 'No: a red light, offer another object' },
  '04': { q: 'Position + angle match?', no: 'No: adjust. The part stays in hand' },
};

const states = ['Survey', 'Requested', 'Delivered', 'Carrying', 'Repaired', 'Complete'];

const outcome = [
  { src: 'out-survey', name: 'Survey', text: 'Before repair. Find the break that blocks the route.' },
  { src: 'out-supply', name: 'Supply', text: 'Offer one of four objects. A red light prompts a retry.' },
  { src: 'out-repair', name: 'Repair', text: 'After repair. The fitted key makes the bridge walkable.' },
  { src: 'out-return', name: 'Return', text: 'Cross to verify the repair. Return to find the route open.' },
];

/* Loose collage of the inspiration cut-outs, the way the cover board uses them. */
function Collage() {
  const pieces: { src: string; alt: string; style: CSSProperties; label?: string }[] = [
    { src: 'insp-wall', alt: 'Broken blue wall', style: { left: '1%', top: '34%', width: '23%' }, label: 'Visible damage' },
    { src: 'insp-rubble', alt: 'Pile of rubble', style: { left: '4%', top: '10%', width: '19%' } },
    { src: 'insp-towers', alt: 'Skyscrapers in black and white', style: { left: '23%', top: '16%', width: '16%' }, label: 'Unused material' },
    { src: 'insp-hands', alt: 'Two hands holding a small garden', style: { left: '38%', top: '14%', width: '21%' }, label: 'Shared care' },
    { src: 'obj-nut', alt: 'Rusty hex nut', style: { left: '60%', top: '12%', width: '10%' } },
    { src: 'obj-plank', alt: 'Weathered wooden plank', style: { left: '63%', top: '50%', width: '15%' } },
    { src: 'obj-plate', alt: 'Metal mending plate', style: { left: '58%', top: '72%', width: '13%' } },
    { src: 'obj-washer', alt: 'Galvanized washer', style: { left: '79%', top: '16%', width: '10%' } },
    { src: 'obj-arrow', alt: 'Painted wooden arrow sign', style: { left: '81%', top: '56%', width: '16%' }, label: 'Material fit' },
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

function StepCard({ step }: { step: Step }) {
  const station = step.lane === 'station';
  return (
    <div className="flex gap-[var(--space-sm)] rounded-2xl border p-[var(--space-sm)] bg-white" style={{ borderColor: station ? `${RUST}55` : 'rgb(0 0 0 / 0.1)' }}>
      {step.src ? (
        <img src={img(step.src)} alt={`${step.title} in the headset`} loading="lazy" className="w-28 sm:w-36 shrink-0 aspect-[16/10] object-cover rounded-lg" />
      ) : (
        <div className="w-28 sm:w-36 shrink-0 aspect-[16/10] rounded-lg flex items-center justify-center text-white text-[0.8rem] font-semibold" style={{ background: DEEP }}>
          Route open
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
  const maxFail = Math.max(...failures.map((f) => f.n));

  return (
    <>
      {/* hero */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mb-[var(--space-xxxl)] items-start">
        <div className="flex-1 min-w-0 pt-[var(--space-md)]">
          <h1 className="type-h1">Mend Loop</h1>
          <div className="flex gap-[var(--space-md)] mt-[var(--space-lg)] flex-wrap">
            <span className="type-caption">2026</span>
            <span className="type-caption">Co-op VR game · Physical interaction</span>
          </div>
          <div className="flex gap-[var(--space-sm)] flex-wrap mt-[var(--space-lg)]">
            {['Unity', 'OpenXR', 'Service design'].map((tag) => (
              <span key={tag} className="font-mono text-[0.65rem] tracking-widest uppercase px-3 py-1 rounded-full border border-black/18 text-[var(--color-text-muted)]">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="w-full md:w-[55%] shrink-0 relative">
          <img src={img('hero')} alt="In the headset: an oversized rusty key held over the gap in a bridge" className="w-full rounded-xl object-cover" style={{ aspectRatio: '4 / 3' }} />
          <img src={img('player')} alt="" aria-hidden className="absolute bottom-0 -left-[5%] w-[34%] h-auto pointer-events-none drop-shadow-[0_18px_30px_rgba(0,0,0,0.3)]" />
        </div>
      </div>

      {/* overview */}
      <div className="flex flex-col md:flex-row gap-[var(--space-lg)] mt-[var(--space-xxxl)] mb-[var(--space-xxxl)] items-start py-[var(--space-xxl)] px-[var(--space-md)] border-t border-b border-black/8">
        <h3 className="shrink-0 pt-[3px] text-[var(--color-text-muted)]" style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.25rem)', letterSpacing: '0.04em' }}>
          Overview
        </h3>
        <p className="leading-relaxed max-w-2xl ml-auto" style={{ fontSize: 'clamp(1rem, 1.3vw, 1.15rem)' }}>
          In this co-op VR game, players in headsets find damage and request repairs. Others scan everyday objects at a physical station to make in-game parts. Each repair lasts as strangers rebuild a shared world. Mend Loop is a service for shared repair with reused, nonstandard materials.
        </p>
      </div>

      {/* statement + inspiration */}
      <motion.div className="mb-[var(--space-xxxl)]" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.8, ease }}>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>Everyday repair,</p>
        <p className="font-bold leading-[1.1] tracking-tight" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)', color: GREEN }}>shared responsibility</p>
        <p className="font-bold leading-[1.1] tracking-tight text-right" style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)' }}>and collective care.</p>
        {isPhone ? <Photo src={img('insp-arch')} alt="Reclaimed timber stacked under a brick arch" ratio="aspect-[4/3]" className="mt-[var(--space-lg)]" /> : <Collage />}
        <p className="text-[1rem] text-[var(--color-text-muted)] leading-relaxed max-w-3xl mt-[var(--space-md)]">
          Local damage can block public guidance or access and stall daily use. Reclaimed wood and everyday objects offer shapes and properties that can replace standard parts. Fit depends on size, condition and load capacity.
        </p>
      </motion.div>

      {/* case + data */}
      <Block title="Repair as a collective practice">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-[var(--space-xl)] items-center mb-[var(--space-xxl)]">
          <div className="relative">
            <Photo src={img('case-stop-sign')} alt="A stop sign on a timber post and makeshift base at a New Orleans street corner" ratio="aspect-square" caption="Volunteer-made sign / New Orleans, 2006" />
            <img src={img('obj-arrow')} alt="" aria-hidden className="absolute right-0 md:-right-[6%] bottom-[12%] w-[34%] drop-shadow-[0_10px_18px_rgba(0,0,0,0.25)]" />
          </div>
          <div>
            <Label tone={GREEN}>Case / everyday repair · New Orleans, 2006</Label>
            <p className="text-[1.2rem] leading-relaxed m-0 mb-[var(--space-md)]">
              After Hurricane Katrina, volunteers restored a corner stop sign with a timber post and makeshift base.
            </p>
            <p className="text-[1.2rem] leading-relaxed m-0 mb-[var(--space-md)]">
              I began to ask how strangers could understand repair needs and turn everyday objects into shared resources.
            </p>
            <p className="text-[1rem] leading-relaxed m-0 text-[var(--color-text-muted)]">
              Everyday materials can restore public functions. Shared repair means seeing the need, matching materials, and checking that the fix holds.
            </p>
          </div>
        </div>

        <div className="rounded-2xl p-[var(--space-lg)]" style={{ background: MIST }}>
          <div className="flex items-baseline justify-between flex-wrap gap-2 mb-[var(--space-md)]">
            <Label tone={DEEP}>Data</Label>
            <Mono className="text-[var(--color-text-muted)]">RepairMonitor 2024 · logged repairs</Mono>
          </div>
          <div className="grid grid-cols-3 gap-[var(--space-md)] mb-[var(--space-md)]">
            {[
              ['62%', 'Successful repairs'],
              ['37,000+', 'Repair records'],
              ['215', 'Participating repair cafés'],
            ].map(([v, l]) => (
              <div key={l}>
                <p className="m-0 font-bold leading-none tracking-tight" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.8rem)', color: DEEP }}>{v}</p>
                <p className="m-0 mt-1 text-[0.9rem]">{l}</p>
              </div>
            ))}
          </div>
          <div className="flex h-3 rounded-full overflow-hidden mb-2" role="img" aria-label="62% successful, 13% advice given, 25% unsuccessful">
            <span style={{ width: '62%', background: GREEN }} />
            <span style={{ width: '13%', background: '#9CC3B7' }} />
            <span style={{ width: '25%', background: RUST }} />
          </div>
          <p className="m-0 mb-[var(--space-lg)] text-[0.85rem] font-semibold" style={{ color: DEEP }}>62% successful / 13% advice given / 25% unsuccessful</p>
          <Label tone={DEEP}>Reported reasons for failure</Label>
          <div className="flex flex-col gap-2">
            {failures.map((f) => (
              <div key={f.label} className="grid grid-cols-[1fr_1.1fr_auto] sm:grid-cols-[1.4fr_1fr_auto] gap-3 items-center text-[0.92rem]">
                <span>{f.label}</span>
                <span className="h-2.5 rounded-sm" style={{ width: `${(f.n / maxFail) * 100}%`, background: GREEN }} />
                <span className="font-semibold tabular-nums" style={{ color: DEEP }}>{f.n.toLocaleString()}×</span>
              </div>
            ))}
          </div>
        </div>
      </Block>

      {/* questions + service */}
      <Block title="Questions">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--space-md)] mb-[var(--space-xxl)]">
          {questions.map((q) => (
            <figure key={q.key} className="m-0">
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
        <Label>The service</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--space-md)]">
          {service.map((s, i) => (
            <NumberCard key={s.title} index={i} title={s.title}>{s.text}</NumberCard>
          ))}
        </div>
      </Block>

      {/* investigate */}
      <Block title="Investigate" headline="Damaged signs interrupt wayfinding. Missing parts interrupt use. Can a substitute restore the lost function?">
        <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.6fr] gap-[var(--space-xl)] items-start">
          <Photo src={img('signs')} alt="A cluster of damaged road signs leaning on each other" ratio="aspect-[3/4]" />
          <div className="flex flex-col">
            {investigate.map((s, i) => (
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
                <Label tone={DEEP}>Role scenarios</Label>
                <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.95rem]">
                  <dt className="type-caption pt-[3px]">Surveyor</dt><dd className="m-0">Spot the gap. Report and recheck.</dd>
                  <dt className="type-caption pt-[3px]">Supplier</dt><dd className="m-0">See available items. Offer and check fit.</dd>
                </dl>
              </div>
              <img src={img('roles')} alt="Hands from both sides placing pieces into a shared map" loading="lazy" className="w-28 sm:w-36" />
            </div>
          </div>
        </div>
      </Block>

      {/* synthesize */}
      <Block title="Synthesize" headline={<>Different abilities. <span style={{ color: GREEN }}>One shared repair.</span></>}>
        <div className="flex flex-col mb-[var(--space-xxl)]">
          {principles.map((p) => (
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
        <Label>Role handoff</Label>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-[var(--space-md)] mb-[var(--space-md)]">
          {roles.map((r) => (
            <figure key={r.name} className="m-0">
              <img src={img(r.src)} alt={`${r.name} view`} loading="lazy" className="w-full aspect-[16/10] object-cover rounded-xl" />
              <p className="m-0 mt-2 text-[1.05rem] font-semibold" style={{ color: DEEP }}>{r.name}</p>
              <p className="m-0 text-[0.9rem] text-[var(--color-text-muted)]">{r.text}</p>
            </figure>
          ))}
        </div>
        <p className="m-0 rounded-2xl px-[var(--space-lg)] py-[var(--space-md)] text-center text-[1.05rem]" style={{ background: MIST }}>
          In VR, the gap feels large and a small key becomes a bridge span.<br className="hidden sm:block" /> At the physical station, anyone can offer an object without a headset.
        </p>
      </Block>

      {/* physical input */}
      <Block title="Physical input / digital repair">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-[var(--space-xl)] items-center mb-[var(--space-xl)]">
          <div className="rounded-2xl p-[var(--space-md)] flex items-center justify-center" style={{ background: MIST }}>
            <img src={img('station')} alt="Scan station render: a long table with four slots and a live match light" loading="lazy" className="w-full max-w-[560px]" />
          </div>
          <div>
            <p className="text-[1.1rem] leading-relaxed mb-[var(--space-md)]">
              The scan station connects physical contributions to virtual repair. Four slots, fit by context. In the desktop prototype, preset objects test the match rule. A red light keeps the request open for another offer.
            </p>
            <div className="grid grid-cols-2 gap-[var(--space-sm)]">
              {slots.map((s) => (
                <div key={s.name} className="rounded-xl border px-3 py-2" style={{ borderColor: s.built ? `${GREEN}66` : 'rgb(0 0 0 / 0.1)', background: s.built ? `${GREEN}0F` : undefined }}>
                  <p className="m-0 text-[0.95rem] font-semibold">{s.name}</p>
                  <p className="m-0 text-[0.82rem] text-[var(--color-text-muted)]">{s.props} → {s.use}</p>
                  <Mono className={s.built ? '' : 'text-[var(--color-text-muted)]'}>{s.built ? 'built' : 'concept'}</Mono>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto mb-[var(--space-xl)]">
          <table className="w-full min-w-[560px] border-collapse text-left text-[0.92rem]">
            <thead>
              <tr className="border-b border-black/20">
                <th className="type-caption py-2 font-normal w-[22%]">Stage</th>
                <th className="type-caption py-2 font-normal">Frontstage</th>
                <th className="type-caption py-2 font-normal">Touchpoint</th>
                <th className="type-caption py-2 font-normal">Backstage</th>
              </tr>
            </thead>
            <tbody>
              {blueprint.map((b) => (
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
            <Label tone={GREEN}>Cooperative handoff</Label>
            <p className="m-0 text-[1rem] leading-relaxed max-w-[28rem]">
              The surveyor reports the break and verifies the route. The supplier chooses an object and adjusts the offer when the station signals a mismatch. One repair request connects both roles.
            </p>
            <img src={img('handoff')} alt="Two hands passing a small part" loading="lazy" className="w-48 mt-[var(--space-md)] ml-auto block" />
          </div>
          <div className="rounded-2xl border border-black/10 p-[var(--space-lg)] bg-black/[0.03]">
            <Label tone={GREEN}>Proposed VR controls</Label>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-[1rem]">
              <dt className="font-semibold" style={{ color: RUST }}>Trigger</dt><dd className="m-0">Select / grab / place</dd>
              <dt className="font-semibold" style={{ color: GREEN }}>Joystick left / right</dt><dd className="m-0">Turn in 15° steps</dd>
            </dl>
            <img src={img('quest3')} alt="Meta Quest 3 headset" loading="lazy" className="w-40 mt-[var(--space-md)] ml-auto block" />
          </div>
        </div>
      </Block>

      {/* user flow */}
      <Block title="User flow" headline="Visible needs, timely matching, verified repair.">
        <div className="flex gap-[var(--space-md)] mb-[var(--space-md)] flex-wrap">
          <span className="px-3 py-1 rounded text-white text-[0.85rem] font-semibold" style={{ background: GREEN }}>Field surveyor / VR role</span>
          <span className="px-3 py-1 rounded text-white text-[0.85rem] font-semibold" style={{ background: RUST }}>Material supplier / physical station</span>
        </div>
        <ol className="m-0 p-0 list-none flex flex-col gap-[var(--space-sm)] max-w-3xl">
          {flow.map((s) => (
            <li key={s.n} className={s.lane === 'station' ? 'sm:ml-[18%]' : ''}>
              <StepCard step={s} />
              {gates[s.n] && (
                <div className="flex items-center gap-3 py-2 pl-6 text-[0.88rem]">
                  <span className="px-2 py-0.5 rounded border font-semibold" style={{ borderColor: GREEN, color: DEEP }}>◇ {gates[s.n].q}</span>
                  <span style={{ color: GREEN }}>Yes ↓</span>
                  <span style={{ color: RUST }}>{gates[s.n].no}</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      </Block>

      {/* build */}
      <Block title="Making repair tangible">
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-[var(--space-xl)] items-center mb-[var(--space-xxl)]">
          <div className="rounded-2xl p-[var(--space-md)]" style={{ background: MIST }}>
            <img src={img('bridge')} alt="Footbridge render: approach, darker repair span, far landing" loading="lazy" className="w-full" />
          </div>
          <div>
            <Label tone={GREEN}>Blender / modular environment</Label>
            <div className="flex gap-2 mb-[var(--space-md)] flex-wrap">
              {[['Approach', MIST, DEEP], ['Repair span', '#F2D8CB', RUST], ['Far landing', MIST, DEEP]].map(([t, bg, fg]) => (
                <span key={t} className="px-3 py-1 rounded text-[0.8rem] font-bold uppercase tracking-wide" style={{ background: bg, color: fg }}>{t}</span>
              ))}
            </div>
            <p className="m-0 text-[1.05rem] leading-relaxed mb-[var(--space-sm)]">
              The two landings stay in place. Only the damaged span needs a replacement. Fitting the new span restores the deck and reopens the crossing.
            </p>
            <Mono className="text-[var(--color-text-muted)]">MendFootbridge.blend / 3 editable modules</Mono>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-[var(--space-xl)] items-center mb-[var(--space-xxl)]">
          <Photo src={img('sketch')} alt="Pencil sketch: a person puts a key on the table, a person in a headset receives it" ratio="aspect-[14/5]" fit="contain" />
          <div className="flex flex-col gap-[var(--space-md)]">
            <div>
              <Label tone={RUST}>Supplier / at the table</Label>
              <p className="m-0 -mt-2">The supplier places a key in the tray. A light at the station signals whether it fits the request.</p>
            </div>
            <div>
              <Label tone={GREEN}>Surveyor / in the headset</Label>
              <p className="m-0 -mt-2">A match delivers the repair part. The surveyor aligns it with the missing span and tests the crossing.</p>
            </div>
          </div>
        </div>

        <Label>Modeling</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-md)]">
          <Photo src={img('blender-bridge')} alt="Blender: bridge build with the repair span highlighted" caption="Bridge build" />
          <Photo src={img('blender-station')} alt="Blender: scan station table and slots" caption="Scan station" />
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-[var(--space-md)]">
          <Photo src={img('parts')} alt="Deck, rail and bolt parts" caption="Deck, rails, bolts" ratio="aspect-square" />
          <Photo src={img('key-tex')} alt="Two rusty key models" caption="Metal" ratio="aspect-square" />
          <Photo src={img('ceramic-tex')} alt="Ceramic texture" caption="Ceramic" ratio="aspect-square" />
          <Photo src={img('rock-tex')} alt="Rock texture" caption="Rock" ratio="aspect-square" />
          <Photo src={img('socket')} alt="Repair socket model with clamp rails" caption="Repair socket" ratio="aspect-square" />
          <Photo src={img('marker')} alt="Survey marker model with a beacon housing" caption="Survey marker" ratio="aspect-square" />
        </div>
        <p className="m-0 mt-[var(--space-md)] text-[0.95rem] text-[var(--color-text-muted)]">
          Material → prefab: mesh → material → scale → collider → prefab. Cloth, slot and marker modeled in Blender.
        </p>
      </Block>

      {/* programming */}
      <Block title="From fit to persistence">
        <div className="flex flex-wrap items-center gap-2 mb-[var(--space-xl)]">
          {states.map((s, i) => (
            <span key={s} className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[0.9rem] font-medium" style={{ background: i === states.length - 1 ? GREEN : MIST, color: i === states.length - 1 ? 'white' : DEEP }}>{s}</span>
              {i < states.length - 1 && <span className="text-[var(--color-text-muted)]">→</span>}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--space-xl)] mb-[var(--space-xxl)]">
          <div>
            <Label tone={GREEN}>Placement gates</Label>
            <Code file="MendRepairSession.cs · distance and angle checks">{`float distance = Vector3.Distance(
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
            <p className="m-0 mt-2 text-[0.95rem]">Both checks must pass. A failed fit keeps the part in hand.</p>
          </div>
          <div>
            <Label tone={GREEN}>A repair survives the return</Label>
            <Code file="MendRepairSession.cs · versioned JSON save">{`SavePayload payload = new SavePayload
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
            <p className="m-0 mt-2 text-[0.95rem]">Commit only after a successful placement. Only Repaired or Complete is saved.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-[var(--space-xl)] items-start mb-[var(--space-xxl)]">
          <div>
            <Label>Scene parameters</Label>
            <div className="grid grid-cols-3 gap-[var(--space-sm)]">
              {[['Survey', '8 m'], ['Pickup', '2.5 m'], ['Place', '1.4 m'], ['Angle', '20°'], ['Exit', '3 m'], ['Facing', '0.55']].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-black/10 bg-black/[0.03] px-3 py-2">
                  <p className="m-0 type-caption text-[0.7rem]">{k}</p>
                  <p className="m-0 text-[1.2rem] font-semibold" style={{ color: DEEP }}>{v}</p>
                </div>
              ))}
            </div>
            <p className="m-0 mt-2 text-[0.9rem] text-[var(--color-text-muted)]">Q / R rotates the held part 15° around local Y. Values from MendLoopRuins.unity.</p>
          </div>
          <div>
            <Label>VR / technical architecture</Label>
            <div className="rounded-xl text-white text-center py-3 font-semibold" style={{ background: GREEN }}>OpenXR Loader / XR Management</div>
            <div className="grid grid-cols-3 gap-[var(--space-sm)] my-[var(--space-sm)]">
              {[['Head pose', 'XRNode.Head'], ['Left input', 'LeftHand'], ['Right input', 'RightHand']].map(([t, s]) => (
                <div key={t} className="rounded-xl border border-black/10 bg-white text-center py-2">
                  <p className="m-0 text-[0.85rem] font-bold uppercase tracking-wide" style={{ color: DEEP }}>{t}</p>
                  <Mono className="text-[var(--color-text-muted)]">{s}</Mono>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-black/10 bg-white text-center py-3">
              <p className="m-0 font-semibold" style={{ color: DEEP }}>InputDevice → Pose and trigger → Camera and ray</p>
              <Mono className="text-[var(--color-text-muted)]">PatchworkSurveyor.cs · Meta Quest 3</Mono>
            </div>
          </div>
        </div>

        <Label>Unity build</Label>
        {isPhone ? (
          <SwipeDeck
            label="Unity build"
            items={[
              { key: 'b', content: <img src={img('unity-build')} alt="Unity editor with the ruined street scene" loading="lazy" />, caption: 'Scene build' },
              { key: 'l', content: <img src={img('unity-light')} alt="Unity editor with lighting and color grading" loading="lazy" />, caption: 'Lighting' },
              { key: 's', content: <img src={img('unity-scripts')} alt="MendLoop editor scripts" loading="lazy" />, caption: 'Scripts' },
            ]}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-[var(--space-md)]">
            <Photo src={img('unity-build')} alt="Unity editor with the ruined street scene" caption="Scene build" />
            <div className="grid grid-cols-1 gap-[var(--space-md)]">
              <Photo src={img('unity-light')} alt="Unity editor with lighting and color grading" caption="Lighting" ratio="aspect-[16/8]" />
              <Photo src={img('unity-scripts')} alt="MendLoop editor scripts" caption="Assets / Patchwork / Editor" ratio="aspect-[16/8]" />
            </div>
          </div>
        )}
      </Block>

      {/* outcome */}
      <Block title="Outcome">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-md)] mb-[var(--space-lg)]">
          {outcome.map((o) => (
            <figure key={o.name} className="m-0">
              <img src={img(o.src)} alt={`${o.name} in the headset`} loading="lazy" className="w-full aspect-[16/9] object-cover rounded-xl" />
              <figcaption className="mt-2">
                <span className="text-[0.95rem] font-bold uppercase tracking-wide" style={{ color: DEEP }}>{o.name}</span>
                <p className="m-0 text-[0.92rem] text-[var(--color-text-muted)]">{o.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <a className="spine-open" href={DEMO} target="_blank" rel="noreferrer">Watch the demo</a>
      </Block>

      <Block title="Reflection" className="!mb-[var(--space-xxl)]">
        <p className="text-[1.2rem] max-w-4xl leading-relaxed">
          Mend Loop starts from the New Orleans stop sign: repair as something strangers do together with whatever is at hand. The prototype tests the match rule with preset objects at the station. A real object scanner, and the cloth, cup and stone repairs, are the next steps.
        </p>
      </Block>

      <div className="border-t border-black/8 my-[var(--space-xxl)]" />

      <section className="mb-[var(--space-xxl)]">
        <h3 className="type-caption mb-[var(--space-sm)]">Credits</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[var(--space-md)] mb-[var(--space-lg)]">
          {([
            ['Team', 'Ryan Yu'],
            ['Role', 'Game design, modeling, Unity development'],
            ['Year', '2026'],
            ['Tools', 'Unity, OpenXR, Meta Quest 3, Blender, C#'],
          ] as const).map(([label, value]) => (
            <div key={label}>
              <p className="type-caption mb-[var(--space-xs)]">{label}</p>
              <p className="type-body">{value}</p>
            </div>
          ))}
        </div>
        <a className="spine-open" href={DEMO} target="_blank" rel="noreferrer">Watch the demo</a>
      </section>
    </>
  );
}
