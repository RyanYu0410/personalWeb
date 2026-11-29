import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { C, font, press, useNav, type IconName } from './theme';
import { Chip, Field, Icon, OutlineButton, PrimaryButton, Screen, Sheet, TopBar } from './kit';
import type { Listing } from './data';

/* Screens from the Figma file and the case-study slides that the first version left out:
   Profile, the A New Start map, Break Sublets (list, detail, list your room) and Move-in. */

const input =
  'h-[46px] w-full rounded-[12px] border bg-white px-[14px] text-[16px] outline-none transition-shadow focus:shadow-[0_0_0_3px_rgba(93,126,130,0.25)]';
const inputStyle = { borderColor: '#BDBAB2', color: C.ink, fontFamily: font };

/* ── Profile ───────────────────────────────── */
export type ProfileData = { name: string; email: string; year: string };

export function ProfileSheet({
  open,
  onClose,
  profile,
  setProfile,
  done,
  total,
  onSignOut,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  profile: ProfileData;
  setProfile: (p: ProfileData) => void;
  done: number;
  total: number;
  onSignOut: () => void;
  onSaved: (place: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const rows: [IconName, string, keyof ProfileData][] = [
    ['mail', 'Email', 'email'],
    ['calendar', 'Academic year', 'year'],
  ];
  const timeline = [
    ['Landing (Sep–Oct)', 'In progress'],
    ['Winter Break (Dec–Jan)', 'Upcoming'],
    ['Move-out (May–Jun)', 'Upcoming'],
  ];
  return (
    <Sheet open={open} onClose={onClose} title="Profile">
      <p className="m-0 mt-[2px] text-[11px]" style={{ color: C.sub }}>Your housing journey</p>
      <div className="mt-[18px] flex flex-col items-center">
        <span className="flex h-[64px] w-[64px] items-center justify-center rounded-full text-white" style={{ background: C.slate }}>
          <Icon name="user" size={28} />
        </span>
        {editing ? (
          <input className={`${input} mt-[12px] text-center`} style={inputStyle} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-label="Name" />
        ) : (
          <p className="m-0 mt-[12px] text-[17px]" style={{ color: C.ink }}>{profile.name}</p>
        )}
        <p className="m-0 mt-[4px] text-[11px]" style={{ color: C.sub }}>International Student</p>
      </div>
      {rows.map(([icon, label, key]) => (
        <Field key={key} label={label} icon={icon}>
          {editing ? (
            <input className={input} style={inputStyle} value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
          ) : (
            <p className="m-0 border-b pb-[10px] text-[14px]" style={{ color: C.ink, borderColor: '#BDBAB2' }}>{profile[key]}</p>
          )}
        </Field>
      ))}
      <Field label="Current phase" icon="house">
        <p className="m-0 border-b pb-[10px] text-[14px]" style={{ color: C.ink, borderColor: '#BDBAB2' }}>Landing — Week 1</p>
      </Field>

      <div className="mt-[18px] rounded-[16px] px-[16px] py-[14px] text-white" style={{ background: C.slate }}>
        <p className="m-0 text-[9px] uppercase tracking-[0.08em] text-white/70">Timeline</p>
        {timeline.map(([t, s], i) => (
          <div key={t} className="mt-[9px] flex justify-between text-[12px]">
            <span className="text-white/90">{t}</span>
            <span style={{ color: i === 0 ? '#F4B3A9' : 'rgba(255,255,255,0.55)' }}>{s}</span>
          </div>
        ))}
      </div>

      <div className="mt-[12px] rounded-[16px] border px-[16px] py-[14px]" style={{ borderColor: C.coral }}>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-[6px] text-[9px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>
            <span style={{ color: C.slate }}><Icon name="award" size={14} /></span> Achievements
          </span>
          <span className="rounded-full px-[10px] py-[4px] text-[11px] font-semibold text-white" style={{ background: C.coral }}>{done}/{total}</span>
        </div>
        <div className="mt-[12px] h-[4px] overflow-hidden rounded-full" style={{ background: C.line }}>
          <motion.div className="h-full rounded-full" style={{ background: C.slate }} initial={false} animate={{ width: `${(done / Math.max(total, 1)) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        </div>
      </div>

      <div className="mt-[12px] rounded-[16px] px-[16px] py-[12px] text-white" style={{ background: C.slate }}>
        <p className="m-0 text-[9px] uppercase tracking-[0.08em] text-white/70">Saved housing</p>
        {[
          ['West Harlem', 'West Harlem Hostel'],
          ['Morningside Heights', 'Columbia Shared Room'],
        ].map(([area, place]) => (
          <motion.button
            key={place}
            type="button"
            whileTap={press}
            onClick={() => onSaved(place)}
            className="mt-[8px] flex w-full items-center gap-[8px] border-0 bg-transparent p-0 text-left text-[12px] text-white"
          >
            <span className="text-white/70"><Icon name="pin" size={13} /></span>
            <span className="flex-1">{area}</span>
            <span className="text-white/80">{place}</span>
            <span className="text-white/60"><Icon name="chev" size={13} /></span>
          </motion.button>
        ))}
      </div>

      <div className="mt-[18px]">
        {editing ? (
          <PrimaryButton
            onClick={() => {
              setProfile(draft);
              setEditing(false);
            }}
          >
            Save profile
          </PrimaryButton>
        ) : (
          <OutlineButton
            onClick={() => {
              setDraft(profile);
              setEditing(true);
            }}
          >
            <Icon name="edit" size={15} /> Edit profile
          </OutlineButton>
        )}
      </div>
      <button type="button" onClick={onSignOut} className="mx-auto mt-[14px] block border-0 bg-transparent text-[13px]" style={{ color: C.sub }}>
        Sign out
      </button>
    </Sheet>
  );
}

/* ── A New Start: the map ─────────────────── */
type Place = { id: 'hostel' | 'bank' | 'mobile'; x: number; y: number; icon: IconName; tone: string };
const places: Place[] = [
  { id: 'bank', x: 150, y: 44, icon: 'bank', tone: '#3F3F3F' },
  { id: 'hostel', x: 168, y: 70, icon: 'house', tone: '#fff' },
  { id: 'mobile', x: 186, y: 96, icon: 'phone', tone: C.slate },
];

function ManhattanMap() {
  /* Line-art Manhattan: rivers, the island, the street grid, Central Park and landmarks. */
  const avenues = Array.from({ length: 9 }, (_, i) => i);
  const streets = Array.from({ length: 34 }, (_, i) => i);
  return (
    <svg viewBox="0 0 390 560" className="block h-full w-full" aria-hidden>
      <rect width="390" height="560" fill="#F2F0EA" />
      <g transform="rotate(29 195 280)">
        <path d="M150 -40 L262 -40 L268 120 L262 420 L236 600 L176 640 L150 520 L140 300 Z" fill={C.map} stroke="#CFCBC1" strokeWidth="1.2" />
        <clipPath id="island">
          <path d="M150 -40 L262 -40 L268 120 L262 420 L236 600 L176 640 L150 520 L140 300 Z" />
        </clipPath>
        <g clipPath="url(#island)" stroke="#D6D2C8" strokeWidth="0.8">
          {avenues.map((i) => (
            <line key={`a${i}`} x1={140 + i * 15} y1="-40" x2={140 + i * 15} y2="640" />
          ))}
          {streets.map((i) => (
            <line key={`s${i}`} x1="120" y1={-30 + i * 20} x2="290" y2={-30 + i * 20} strokeWidth={i % 5 === 0 ? 1.4 : 0.6} />
          ))}
        </g>
        <rect x="196" y="20" width="36" height="140" fill="#E4E2D8" stroke="#C9C5BA" strokeWidth="0.8" />
      </g>
      <g fontFamily={font} fill="#3A3A3A">
        <text x="232" y="96" fontSize="10" fontWeight="600" textAnchor="middle">Central</text>
        <text x="232" y="108" fontSize="10" fontWeight="600" textAnchor="middle">Park</text>
        <text x="62" y="160" fontSize="9" fill="#8E8D88" textAnchor="middle">Hudson</text>
        <text x="62" y="171" fontSize="9" fill="#8E8D88" textAnchor="middle">River</text>
        <text x="344" y="380" fontSize="9" fill="#8E8D88" textAnchor="middle">East</text>
        <text x="344" y="391" fontSize="9" fill="#8E8D88" textAnchor="middle">River</text>
        <circle cx="170" cy="250" r="3.5" fill="#fff" stroke="#3A3A3A" strokeWidth="1.5" />
        <text x="178" y="254" fontSize="10" fontWeight="600">Times Square</text>
        <circle cx="178" cy="302" r="3.5" fill="#fff" stroke="#3A3A3A" strokeWidth="1.5" />
        <text x="186" y="300" fontSize="10" fontWeight="600">Empire State</text>
        <text x="186" y="312" fontSize="10" fontWeight="600">Building</text>
        <circle cx="92" cy="508" r="3.5" fill="#fff" stroke="#3A3A3A" strokeWidth="1.5" />
        <text x="100" y="504" fontSize="10" fontWeight="600">One World</text>
        <text x="100" y="516" fontSize="10" fontWeight="600">Trade Center</text>
      </g>
    </svg>
  );
}

function PlaceCard({ id, onClose }: { id: Place['id']; onClose: () => void }) {
  const nav = useNav();
  const distances: [IconName, string, string][] = [
    ['pin', 'Campus', '0.3km'],
    ['bank', 'Bank (Chase/BoA)', '0.4km'],
    ['phone', 'Mobile store', '0.2km'],
  ];
  return (
    <motion.div
      className="absolute inset-x-[14px] bottom-[14px] z-20 rounded-[16px] border bg-white px-[16px] py-[16px] shadow-[0_16px_40px_rgba(0,0,0,0.16)]"
      style={{ borderColor: '#BDBAB2' }}
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 30, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
    >
      <motion.button type="button" whileTap={press} onClick={onClose} aria-label="Close" className="absolute right-[10px] top-[10px] border-0 bg-transparent p-1" style={{ color: '#BDBAB2' }}>
        <Icon name="x" size={16} />
      </motion.button>
      {id === 'hostel' ? (
        <>
          <div className="flex items-center gap-[8px]">
            <p className="m-0 text-[15px]" style={{ color: C.ink }}>Columbia Area Hostel</p>
            <span className="rounded-full px-[8px] py-[3px] text-[8px] font-semibold uppercase text-white" style={{ background: C.dark }}>Hotel</span>
          </div>
          <p className="m-0 mt-[6px] text-[11px]" style={{ color: C.sub }}>Morningside Heights</p>
          <div className="mt-[14px] flex items-baseline gap-[8px] border-b pb-[12px]" style={{ borderColor: '#BDBAB2' }}>
            <span className="text-[26px]" style={{ color: C.ink }}>$940</span>
            <span className="text-[10px]" style={{ color: C.sub }}>/week</span>
            <span className="text-[10px]" style={{ color: C.sub }}>Min 1wk stay</span>
          </div>
          {distances.map(([icon, label, d]) => (
            <div key={label} className="mt-[8px] flex items-center gap-[8px] text-[11px]">
              <span style={{ color: '#BDBAB2' }}><Icon name={icon} size={12} /></span>
              <span className="flex-1" style={{ color: C.sub }}>{label}</span>
              <span style={{ color: C.ink }}>{d}</span>
            </div>
          ))}
          <div className="mt-[14px]">
            <PrimaryButton onClick={() => nav.toast('Message sent to the host')}>Contact host</PrimaryButton>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-[10px]">
            <span className="flex h-[36px] w-[36px] items-center justify-center rounded-full text-white" style={{ background: id === 'bank' ? '#3F3F3F' : C.slate }}>
              <Icon name={id === 'bank' ? 'bank' : 'phone'} size={17} />
            </span>
            <div>
              <p className="m-0 text-[15px]" style={{ color: C.ink }}>{id === 'bank' ? 'Bank (Chase/BoA)' : 'Mobile store'}</p>
              <p className="m-0 mt-[3px] text-[11px]" style={{ color: C.sub }}>{id === 'bank' ? '0.4km from the hostel' : '0.2km from the hostel'}</p>
            </div>
          </div>
          <p className="m-0 mt-[12px] text-[12px] leading-[1.5]" style={{ color: '#55544F' }}>
            {id === 'bank' ? 'For the Landing task: Open a US bank account.' : 'For the Landing task: Get a local phone number.'}
          </p>
        </>
      )}
    </motion.div>
  );
}

export function LandingMap() {
  const [show, setShow] = useState({ mobile: true, bank: true });
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<Place['id'] | null>(null);
  const [filters, setFilters] = useState(false);
  const [maxWeek, setMaxWeek] = useState(1000);
  const visible = places.filter((p) => (p.id === 'mobile' ? show.mobile : p.id === 'bank' ? show.bank : maxWeek >= 940));
  return (
    <Screen className="flex flex-col">
      <TopBar />
      <div className="px-[22px]">
        <p className="m-0 mt-[6px] text-[24px]" style={{ color: C.ink }}>A New Start</p>
        <p className="m-0 mt-[6px] text-[12px]" style={{ color: C.sub }}>Temporary housing for your first 6 weeks</p>
        <div className="mt-[14px] flex flex-wrap items-center gap-[6px] pb-[12px]">
          <Chip onClick={() => setFilters(true)}>Filters</Chip>
          <Chip active={show.mobile} onClick={() => setShow((s) => ({ ...s, mobile: !s.mobile }))}>
            <Icon name="phone" size={12} /> Mobile
          </Chip>
          <Chip active={show.bank} onClick={() => setShow((s) => ({ ...s, bank: !s.bank }))}>
            <Icon name="bank" size={12} /> Bank
          </Chip>
          <motion.span key={visible.length} className="text-[10px]" style={{ color: C.sub }} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
            {visible.length} places
          </motion.span>
        </div>
      </div>
      <div className="relative flex-1 overflow-hidden border-t" style={{ background: '#F2F0EA', borderColor: '#BDBAB2', minHeight: 360, marginBottom: 'calc(62px + var(--app-bottom, 26px))' }}>
        <motion.div
          className="absolute left-1/2 top-0 h-[560px] w-[390px] touch-none"
          style={{ marginLeft: -195, marginTop: -14, transformOrigin: '42% 18%' }}
          drag
          dragElastic={0.12}
          dragConstraints={{ left: -160, right: 160, top: -200, bottom: 200 }}
          animate={{ scale: zoom }}
          transition={{ type: 'spring', stiffness: 240, damping: 28 }}
          onTap={(e) => !(e.target as Element).closest('button') && setSelected(null)}
        >
          <div className="absolute inset-0">
            <ManhattanMap />
            {places.map((p) => {
              const on = visible.includes(p);
              return (
                <AnimatePresence key={p.id}>
                  {on && (
                    <motion.button
                      type="button"
                      aria-label={p.id}
                      className="absolute flex h-[26px] w-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-0 p-0 shadow-md"
                      style={{ left: `${(p.x / 390) * 100}%`, top: `${(p.y / 560) * 100}%`, background: p.tone, color: p.id === 'hostel' ? C.ink : '#fff', outline: p.id === 'hostel' ? `1.5px solid ${C.ink}` : undefined, scale: 1 / zoom }}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0, scale: selected === p.id ? 1.25 / zoom : 1 / zoom }}
                      exit={{ opacity: 0, scale: 0 }}
                      whileTap={{ scale: 0.85 / zoom }}
                      onClick={() => setSelected(p.id)}
                    >
                      <Icon name={p.icon} size={13} stroke={2} />
                    </motion.button>
                  )}
                </AnimatePresence>
              );
            })}
          </div>
        </motion.div>
        <div className="absolute bottom-[14px] right-[14px] z-10 flex flex-col gap-[8px]">
          {(['plus', 'minus'] as const).map((k) => (
            <motion.button
              key={k}
              type="button"
              whileTap={press}
              aria-label={k === 'plus' ? 'Zoom in' : 'Zoom out'}
              onClick={() => setZoom((z) => Math.min(2.4, Math.max(0.7, +(z + (k === 'plus' ? 0.3 : -0.3)).toFixed(1))))}
              className="flex h-[34px] w-[34px] items-center justify-center rounded-full border bg-white"
              style={{ borderColor: '#BDBAB2', color: C.ink }}
            >
              <Icon name={k} size={15} />
            </motion.button>
          ))}
        </div>
        <motion.button
          type="button"
          whileTap={press}
          onClick={() => setZoom(1)}
          className="absolute bottom-[14px] left-[14px] z-10 rounded-full border bg-white px-[12px] py-[7px] text-[10px] tabular-nums"
          style={{ borderColor: '#BDBAB2', color: C.sub }}
        >
          {Math.round(zoom * 100)}%
        </motion.button>
        <AnimatePresence>{selected && <PlaceCard key={selected} id={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
      </div>
      <Sheet open={filters} onClose={() => setFilters(false)} title="Filters">
        <Field label="Max budget per week" icon="dollar">
          <input type="range" min={180} max={1000} step={10} value={maxWeek} onChange={(e) => setMaxWeek(Number(e.target.value))} className="w-full accent-[#5D7E82]" />
          <span className="mt-[4px] block text-[13px]" style={{ color: C.ink }}>${maxWeek}/week</span>
        </Field>
        <div className="mt-[16px] flex gap-[8px]">
          <Chip active={show.mobile} onClick={() => setShow((s) => ({ ...s, mobile: !s.mobile }))}>Mobile stores</Chip>
          <Chip active={show.bank} onClick={() => setShow((s) => ({ ...s, bank: !s.bank }))}>Banks</Chip>
        </div>
        <div className="mt-[20px]">
          <PrimaryButton onClick={() => setFilters(false)}>Apply</PrimaryButton>
        </div>
      </Sheet>
    </Screen>
  );
}

/* ── Break Sublets ─────────────────────────── */
const fmt = (iso: string, withYear = false) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}) });
const nights = (a: string, b: string) => Math.max(1, Math.round((new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()) / 86400000));

export function Sublets({ listings, onOpen }: { listings: Listing[]; onOpen: (id: string) => void }) {
  const nav = useNav();
  const [filters, setFilters] = useState(false);
  const [season, setSeason] = useState<'All' | 'Winter' | 'Summer'>('All');
  const [max, setMax] = useState(3000);
  const shown = listings.filter((l) => (season === 'All' || l.season === season) && l.price <= max);
  return (
    <Screen className="pb-[120px]">
      <TopBar tone={C.coral} />
      <div className="border-b px-[22px] pb-[16px]" style={{ borderColor: '#BDBAB2' }}>
        <p className="m-0 mt-[6px] text-[24px]" style={{ color: C.ink }}>Break Sublets</p>
        <p className="m-0 mt-[6px] text-[12px]" style={{ color: C.sub }}>Short-term housing from students going home</p>
        <div className="mt-[14px] flex gap-[8px]">
          <Chip active={season !== 'All' || max < 3000} onClick={() => setFilters(true)} tone={C.coral}>Filters</Chip>
          <motion.button type="button" whileTap={press} onClick={() => nav.open('listroom')} className="h-[30px] rounded-full border-0 px-[14px] text-[12px] text-white" style={{ background: C.coral }}>
            List your room
          </motion.button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {shown.map((l) => (
          <motion.button
            key={l.id}
            layout
            type="button"
            onClick={() => onOpen(l.id)}
            whileTap={{ scale: 0.985 }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="block w-full overflow-hidden border-0 bg-transparent px-[22px] text-left"
          >
            <div className="border-b py-[18px]" style={{ borderColor: '#2A2A2A' }}>
              <div className="flex items-start justify-between">
                <span className="flex items-center gap-[6px] text-[12px]" style={{ color: C.sub }}>
                  <span style={{ color: C.coral }}><Icon name={l.season === 'Winter' ? 'snow' : 'sun'} size={13} /></span>
                  {l.season}
                  {l.mine && (
                    <span className="ml-[4px] rounded-full px-[7px] py-[2px] text-[9px] font-semibold text-white" style={{ background: l.mine === 'live' ? C.slate : C.sub }}>
                      {l.mine === 'live' ? 'Your listing' : 'Draft'}
                    </span>
                  )}
                </span>
                <span className="text-[22px]" style={{ color: C.ink }}>${l.price}</span>
              </div>
              <p className="m-0 mt-[8px] text-[15px]" style={{ color: C.ink }}>{l.address}</p>
              <p className="m-0 mt-[8px] text-[11px]" style={{ color: C.sub }}>
                {l.area}&nbsp;&nbsp;&nbsp;{fmt(l.from)} – {fmt(l.to)}
              </p>
            </div>
          </motion.button>
        ))}
      </AnimatePresence>
      {shown.length === 0 && <p className="mt-[40px] text-center text-[13px]" style={{ color: C.sub }}>No sublets match these filters.</p>}
      <Sheet open={filters} onClose={() => setFilters(false)} title="Filters">
        <Field label="Break">
          <div className="flex gap-[8px]">
            {(['All', 'Winter', 'Summer'] as const).map((s) => (
              <Chip key={s} active={season === s} onClick={() => setSeason(s)} tone={C.coral}>{s}</Chip>
            ))}
          </div>
        </Field>
        <Field label="Max total price" icon="dollar">
          <input type="range" min={500} max={3000} step={50} value={max} onChange={(e) => setMax(Number(e.target.value))} className="w-full accent-[#D7776A]" />
          <span className="mt-[4px] block text-[13px]" style={{ color: C.ink }}>${max}</span>
        </Field>
        <div className="mt-[20px]">
          <PrimaryButton onClick={() => setFilters(false)}>Show {shown.length} sublets</PrimaryButton>
        </div>
      </Sheet>
    </Screen>
  );
}

export function ListingDetail({ listing }: { listing: Listing }) {
  const nav = useNav();
  const [ask, setAsk] = useState(false);
  const [question, setQuestion] = useState('');
  const [photo, setPhoto] = useState(0);
  const n = nights(listing.from, listing.to);
  const host = listing.host ?? (listing.mine ? 'You' : 'Student host');
  return (
    <Screen className="!pt-0 pb-[120px]">
      <div className="relative h-[300px] overflow-hidden bg-[#DDD8CE]">
        <motion.div className="flex h-full" animate={{ x: `${-photo * 100}%` }} transition={{ type: 'spring', stiffness: 300, damping: 34 }}>
          {[0, 1, 2].map((i) => (
            <img key={i} src="./housing-app/room.jpg" alt="The room for sublet" className="h-full w-full shrink-0 object-cover" style={{ objectPosition: `${20 + i * 30}% 50%` }} draggable={false} />
          ))}
        </motion.div>
        <div className="absolute left-[14px] flex items-center gap-[8px]" style={{ top: 'calc(var(--app-top, 54px) + 4px)' }}>
          <motion.button type="button" whileTap={press} onClick={nav.back} aria-label="Close" className="flex h-[34px] w-[34px] items-center justify-center rounded-full border-0 bg-white text-[#1F1F1F] shadow">
            <Icon name="x" size={16} />
          </motion.button>
          <span className="rounded-full bg-white/85 px-[12px] py-[7px] text-[12px] backdrop-blur" style={{ color: C.ink }}>{listing.season} Break</span>
        </div>
        {photo > 0 && (
          <motion.button type="button" whileTap={press} onClick={() => setPhoto((p) => p - 1)} aria-label="Previous photo" className="absolute left-[14px] top-1/2 flex h-[34px] w-[34px] -translate-y-1/2 items-center justify-center rounded-full border-0 bg-white shadow">
            <Icon name="arrowLeft" size={16} />
          </motion.button>
        )}
        {photo < 2 && (
          <motion.button type="button" whileTap={press} onClick={() => setPhoto((p) => p + 1)} aria-label="Next photo" className="absolute right-[14px] top-1/2 flex h-[34px] w-[34px] -translate-y-1/2 items-center justify-center rounded-full border-0 bg-white shadow">
            <Icon name="chev" size={16} />
          </motion.button>
        )}
        <div className="absolute bottom-[12px] left-1/2 flex -translate-x-1/2 gap-[5px]">
          {[0, 1, 2].map((i) => (
            <motion.span key={i} className="h-[4px] rounded-full bg-white" animate={{ width: i === photo ? 18 : 6, opacity: i === photo ? 1 : 0.6 }} />
          ))}
        </div>
      </div>
      <div className="px-[22px]">
        <div className="flex items-baseline gap-[8px] border-b py-[18px]" style={{ borderColor: '#BDBAB2' }}>
          <span className="text-[30px]" style={{ color: C.ink }}>${listing.price}</span>
          <span className="text-[12px]" style={{ color: C.sub }}>total</span>
          <span className="ml-auto text-[11px]" style={{ color: C.sub }}>${Math.round(listing.price / n)}/night · {n} nights</span>
        </div>
        <div className="border-b py-[16px]" style={{ borderColor: '#BDBAB2' }}>
          <p className="m-0 text-[18px]" style={{ color: C.ink }}>Private room in {listing.area}</p>
          <p className="m-0 mt-[8px] flex items-center gap-[6px] text-[12px]" style={{ color: C.sub }}><Icon name="pin" size={12} /> {listing.address}</p>
        </div>
        <div className="border-b py-[16px]" style={{ borderColor: '#BDBAB2' }}>
          <p className="m-0 text-[10px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>Stay dates</p>
          <div className="mt-[10px] flex items-center gap-[10px] text-[13px]" style={{ color: C.ink }}>
            <Icon name="calendar" size={14} /> {fmt(listing.from, true)}
            <span className="h-px flex-1" style={{ background: '#BDBAB2' }} />
            <Icon name="calendar" size={14} /> {fmt(listing.to, true)}
          </div>
        </div>
        <div className="py-[16px]">
          <p className="m-0 text-[10px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>Hosted by</p>
          <div className="mt-[10px] flex items-center gap-[12px]">
            <span className="h-[40px] w-[40px] rounded-full" style={{ background: C.slate }} />
            <div>
              <p className="m-0 text-[14px]" style={{ color: C.ink }}>{host}</p>
              <p className="m-0 mt-[2px] text-[11px]" style={{ color: C.sub }}>{listing.hostMeta ?? 'Student'}</p>
            </div>
          </div>
        </div>
        {!listing.mine && (
          <div className="grid grid-cols-2 gap-[10px]">
            <OutlineButton onClick={() => setAsk(true)}>Ask a question</OutlineButton>
            <PrimaryButton onClick={() => nav.toast(`Request sent to ${host}`)}>Request stay</PrimaryButton>
          </div>
        )}
      </div>
      <Sheet open={ask} onClose={() => setAsk(false)} title="Ask a question">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={4}
          placeholder="Is the room furnished? Can I move in a day early?"
          className="mt-[14px] w-full resize-none rounded-[12px] border bg-white p-[12px] text-[16px] outline-none"
          style={inputStyle}
        />
        <div className="mt-[14px]">
          <PrimaryButton
            disabled={!question.trim()}
            onClick={() => {
              setAsk(false);
              setQuestion('');
              nav.toast(`Question sent to ${host}`);
            }}
          >
            <Icon name="send" size={15} /> Send
          </PrimaryButton>
        </div>
      </Sheet>
    </Screen>
  );
}

export function ListRoom({ onSubmit }: { onSubmit: (l: Listing) => void }) {
  const [address, setAddress] = useState('');
  const [from, setFrom] = useState('2025-12-14');
  const [to, setTo] = useState('2026-01-09');
  const [amount, setAmount] = useState('800');
  const [intent, setIntent] = useState<'draft' | 'live'>('draft');
  const away = nights(from, to);
  const emptyCost = Math.round((Number(amount) || 0) * (away / 30));
  const ready = address.trim().length > 3 && to > from && Number(amount) > 0;
  return (
    <Screen className="pb-[130px]">
      <TopBar tone={C.coral} />
      <div className="px-[22px]">
        <p className="m-0 mt-[6px] text-[24px]" style={{ color: C.ink }}>Become a landlord</p>
        <p className="m-0 mt-[6px] text-[12px] leading-[1.5]" style={{ color: C.sub }}>List your room for break sublet. It appears in Break Sublets for other students.</p>
        <div className="mt-[16px] rounded-[14px] px-[14px] py-[12px] text-[12px] leading-[1.5] text-white" style={{ background: C.coral }}>
          Draft now, publish when ready. This isn&rsquo;t a marketplace, it&rsquo;s a planner that helps students help each other.
        </div>
        <Field label="Address" icon="pin">
          <input className={input} style={inputStyle} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Apt 4B" />
        </Field>
        <Field label="Break dates" icon="calendar">
          <div className="grid grid-cols-[38px_1fr] items-center gap-y-[8px] text-[12px]" style={{ color: C.sub }}>
            <span>From</span>
            <input type="date" className={input} style={inputStyle} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span>To</span>
            <input type="date" className={input} style={inputStyle} value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </Field>
        <Field label="Intended monthly amount" icon="dollar">
          <div className="flex items-center gap-[8px]">
            <span className="text-[20px]" style={{ color: C.sub }}>$</span>
            <input inputMode="numeric" className={input} style={inputStyle} value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))} />
          </div>
        </Field>
        {/* Empty room cost calculator, from the Explore card */}
        <motion.div layout className="mt-[14px] rounded-[14px] border px-[14px] py-[12px]" style={{ borderColor: '#BDBAB2' }}>
          <p className="m-0 text-[10px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>Empty room cost</p>
          <p className="m-0 mt-[6px] text-[13px]" style={{ color: C.ink }}>
            Away {away} nights. An empty room costs you about{' '}
            <motion.span key={emptyCost} className="font-semibold" style={{ color: C.coral }} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>${emptyCost}</motion.span>.
          </p>
        </motion.div>
        <p className="m-0 mt-[18px] text-[10px] uppercase tracking-[0.08em]" style={{ color: C.sub }}>Listing intention</p>
        <div className="mt-[8px] grid grid-cols-2 gap-[10px]">
          {([
            ['draft', 'Draft', 'Save for later'],
            ['live', 'Publish', 'Go live now'],
          ] as const).map(([k, t, s]) => (
            <motion.button
              key={k}
              type="button"
              whileTap={press}
              onClick={() => setIntent(k)}
              className="rounded-[14px] border px-[14px] py-[12px] text-left"
              style={intent === k ? { background: C.slate, borderColor: C.slate, color: '#fff' } : { background: '#fff', borderColor: '#BDBAB2', color: C.ink }}
            >
              <span className="block text-[14px]">{t}</span>
              <span className="mt-[2px] block text-[11px] opacity-70">{s}</span>
            </motion.button>
          ))}
        </div>
        <div className="mt-[18px]">
          <PrimaryButton
            disabled={!ready}
            onClick={() =>
              onSubmit({
                id: `mine-${Date.now()}`,
                season: new Date(`${from}T12:00:00`).getMonth() >= 4 && new Date(`${from}T12:00:00`).getMonth() <= 7 ? 'Summer' : 'Winter',
                price: Math.round((Number(amount) || 0) * (away / 30)),
                address: address.trim(),
                area: 'Your area',
                from,
                to,
                mine: intent,
              })
            }
          >
            {intent === 'draft' ? 'Save draft' : 'Publish listing'}
          </PrimaryButton>
        </div>
      </div>
    </Screen>
  );
}

/* ── Move-in ───────────────────────────────── */
type Home = { type: 'Studio' | 'Shared apartment' | '1-bedroom' | 'Shared house'; price: number; area: string; km?: string; available?: string; shared: boolean };
const homes: Home[] = [
  { type: 'Studio', price: 1200, area: 'Downtown', km: '0.8km to campus', available: 'Available Aug 2025', shared: false },
  { type: 'Shared apartment', price: 800, area: 'University District', km: '0.3km to campus', available: 'Available Sep 2025', shared: true },
  { type: '1-bedroom', price: 1500, area: 'Midtown', km: '1.2km to campus', available: 'Available Aug 2025', shared: false },
  { type: 'Shared house', price: 650, area: 'Suburbs', shared: true },
];

export function MoveIn() {
  const nav = useNav();
  const [open, setOpen] = useState(false);
  const blank = { type: 'Any', max: '2000', city: '', duration: 'Any', roommates: false };
  const [draft, setDraft] = useState(blank);
  const [applied, setApplied] = useState(blank);
  const shown = useMemo(
    () =>
      homes.filter(
        (h) =>
          (applied.type === 'Any' || h.type === applied.type) &&
          h.price <= (Number(applied.max) || Infinity) &&
          (!applied.city.trim() || h.area.toLowerCase().includes(applied.city.trim().toLowerCase())) &&
          (!applied.roommates || h.shared),
      ),
    [applied],
  );
  const active = JSON.stringify(applied) !== JSON.stringify(blank);
  return (
    <Screen className="pb-[120px]">
      <TopBar tone={C.dark} />
      <div className="border-b px-[22px] pb-[16px]" style={{ borderColor: '#2A2A2A' }}>
        <p className="m-0 mt-[6px] text-[24px]" style={{ color: C.ink }}>Move-in</p>
        <p className="m-0 mt-[6px] text-[12px]" style={{ color: C.sub }}>Long-term housing for year 2+</p>
        <div className="mt-[14px] flex items-center gap-[8px]">
          <Chip active={active} onClick={() => { setDraft(applied); setOpen(true); }} tone={C.dark}>Filters{active ? ' · on' : ''}</Chip>
          {active && (
            <button type="button" onClick={() => { setApplied(blank); setDraft(blank); }} className="border-0 bg-transparent text-[11px]" style={{ color: C.sub }}>
              Clear
            </button>
          )}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {shown.map((h) => (
          <motion.button
            key={h.type}
            layout
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={() => nav.toast(`Saved ${h.type.toLowerCase()} in ${h.area}`)}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="block w-full overflow-hidden border-0 bg-transparent px-[22px] text-left"
          >
            <div className="border-b py-[18px]" style={{ borderColor: '#BDBAB2' }}>
              <div className="flex items-start justify-between">
                <span className="text-[12px]" style={{ color: C.sub }}>{h.type}</span>
                <span className="text-right">
                  <span className="block text-[22px]" style={{ color: C.ink }}>${h.price}</span>
                  <span className="block text-[10px]" style={{ color: C.sub }}>/month</span>
                </span>
              </div>
              <p className="m-0 mt-[2px] text-[15px]" style={{ color: C.ink }}>{h.area}</p>
              {h.km && (
                <p className="m-0 mt-[8px] text-[11px]" style={{ color: C.sub }}>
                  {h.km}&nbsp;&nbsp;&nbsp;{h.available}
                </p>
              )}
            </div>
          </motion.button>
        ))}
      </AnimatePresence>
      {shown.length === 0 && <p className="mt-[40px] text-center text-[13px]" style={{ color: C.sub }}>No homes match these filters.</p>}
      <Sheet open={open} onClose={() => setOpen(false)} title="Filters">
        <Field label="Home type">
          <select className={input} style={inputStyle} value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })}>
            {['Any', 'Studio', 'Shared apartment', '1-bedroom', 'Shared house'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Max price" icon="dollar">
          <div className="flex items-center gap-[8px]">
            <span className="text-[20px]" style={{ color: C.sub }}>$</span>
            <input inputMode="numeric" className={input} style={inputStyle} value={draft.max} onChange={(e) => setDraft({ ...draft, max: e.target.value.replace(/[^0-9]/g, '') })} />
          </div>
        </Field>
        <Field label="City">
          <input className={input} style={inputStyle} value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} placeholder="Midtown, Downtown…" />
        </Field>
        <Field label="Stay duration">
          <select className={input} style={inputStyle} value={draft.duration} onChange={(e) => setDraft({ ...draft, duration: e.target.value })}>
            {['Any', '6 months', '12 months'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <motion.button
          type="button"
          whileTap={press}
          onClick={() => setDraft({ ...draft, roommates: !draft.roommates })}
          aria-pressed={draft.roommates}
          className="mt-[16px] flex h-[46px] w-full items-center justify-center gap-[8px] rounded-[12px] border text-[14px]"
          style={draft.roommates ? { background: C.slate, borderColor: C.slate, color: '#fff' } : { background: '#fff', borderColor: '#BDBAB2', color: C.ink }}
        >
          <Icon name="people" size={15} /> Looking for roommates
        </motion.button>
        <div className="mt-[16px]">
          <PrimaryButton
            onClick={() => {
              setApplied(draft);
              setOpen(false);
            }}
          >
            Apply
          </PrimaryButton>
        </div>
      </Sheet>
    </Screen>
  );
}
