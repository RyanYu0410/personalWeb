import { useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CROWD_LIMIT, OverlayContext, alerts, crowdAt, fmtMin, gStations, lineColor, lineNames, lineStations, nextArrival, trainPositions,
  type LineId,
} from './data';

/* A coded version of the MTA Live Arrivals phone app (TrainUI), built from its screens:
   live arrivals, a route finder, the vertical G map, a train's stops, and station info. */

const font = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const press = { scale: 0.96 };
const D = { bg: '#000', panel: '#111214', card: '#1A1B1E', line: '#2A2B2F', sub: '#9A9CA3', ink: '#fff' };

function Bullet({ line, size = 22, mono = false }: { line: LineId; size?: number; mono?: boolean }) {
  const c = mono ? { bg: '#8A8A8A', fg: '#fff' } : lineColor[line];
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold leading-none"
      style={{ width: size, height: size, background: c.bg, color: c.fg, fontSize: size * 0.56, fontFamily: font }}
    >
      {line}
    </span>
  );
}

function Pill({ line }: { line: LineId }) {
  const c = lineColor[line];
  return (
    <span className="inline-flex h-[22px] min-w-[30px] items-center justify-center rounded-[5px] px-[6px] text-[12px] font-bold" style={{ background: c.bg, color: c.fg }}>
      {line}
    </span>
  );
}

function Toggle({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-[6px]">
      {options.map((o) => (
        <motion.button
          key={o}
          type="button"
          whileTap={press}
          onClick={() => onChange(o)}
          aria-pressed={value === o}
          className="h-[28px] rounded-[7px] border px-[10px] text-[11px] font-bold uppercase tracking-[0.04em]"
          style={value === o ? { background: '#0B5CD6', borderColor: '#0B5CD6', color: '#fff' } : { background: 'transparent', borderColor: '#3A3B40', color: '#ddd' }}
        >
          {o}
        </motion.button>
      ))}
    </div>
  );
}

function useNow() {
  const [now, setNow] = useState(() => Date.now() / 1000);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() / 1000), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function Scroll({ children, className = '', bg = D.bg }: { children: ReactNode; className?: string; bg?: string }) {
  return (
    <div
      className={`absolute inset-0 overflow-y-auto overflow-x-hidden ${className}`}
      style={{ background: bg, transition: 'background-color 0.3s ease', paddingTop: 'var(--app-top, 54px)', paddingBottom: 'calc(70px + var(--app-bottom, 26px))', scrollbarWidth: 'none', overscrollBehavior: 'contain' }}
    >
      {children}
    </div>
  );
}

function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const overlay = useContext(OverlayContext);
  const body = (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="pointer-events-auto absolute inset-0 z-40 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="pointer-events-auto absolute inset-x-0 bottom-0 z-50 max-h-[78%] overflow-y-auto rounded-t-[20px] border-t px-[18px] pt-[10px]"
            style={{ background: D.panel, borderColor: D.line, paddingBottom: 'calc(18px + var(--app-bottom, 26px))', scrollbarWidth: 'none' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => info.offset.y > 90 && onClose()}
          >
            <div className="mx-auto mb-[12px] h-[5px] w-[40px] rounded-full bg-white/20" />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
  return overlay ? createPortal(body, overlay) : body;
}

/* ── Arrivals ──────────────────────────────── */
function Arrivals({ now, onTrain }: { now: number; onTrain: () => void }) {
  const [line, setLine] = useState<LineId>('G');
  const [q, setQ] = useState('');
  const [updated, setUpdated] = useState(now);
  const [spin, setSpin] = useState(0);
  const stations = useMemo(() => lineStations[line] ?? [], [line]);
  const terminalN = stations[line === 'G' ? 0 : stations.length - 1]?.name;
  const terminalS = stations[line === 'G' ? stations.length - 1 : 0]?.name;
  const rows = useMemo(() => {
    const all = stations.flatMap((s, i) =>
      ([1, -1] as const).map((dir) => ({
        key: `${s.name}-${dir}`,
        station: s.name,
        stop: line === 'G' ? `${s.id}${dir === 1 ? 'N' : 'S'}` : `${line}${String(i + 1).padStart(2, '0')}${dir === 1 ? 'N' : 'S'}`,
        dir: dir === 1 ? 'N' : 'S',
        dest: dir === 1 ? terminalN : terminalS,
        sec: nextArrival(line, i, dir, updated),
      })),
    );
    return all.sort((a, b) => a.sec - b.sec);
  }, [stations, line, updated, terminalN, terminalS]);
  const term = q.trim().toLowerCase();
  const shown = rows.filter((r) => !term || r.station.toLowerCase().includes(term) || r.stop.toLowerCase().includes(term) || r.dest.toLowerCase().includes(term));
  // Countdown keeps ticking between refreshes.
  const drift = now - updated;
  useEffect(() => {
    const id = setInterval(() => setUpdated(Date.now() / 1000), 30000); // auto refresh every 30 s, like the app
    return () => clearInterval(id);
  }, []);
  return (
    <Scroll className="px-[14px]">
      <p className="m-0 mt-[10px] text-center text-[26px] font-bold tracking-[0.06em]" style={{ textShadow: '0 0 12px rgba(255,255,255,0.25)' }}>MTA LIVE ARRIVALS</p>
      <p className="m-0 mt-[4px] text-center text-[13px] tracking-[0.08em] text-white/80">Real-time subway arrivals</p>
      <p className="m-0 mt-[16px] text-center text-[14px] text-white/90">Select Train Line</p>
      <label className="relative mt-[8px] block">
        <span className="pointer-events-none absolute left-[14px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 rounded-full" style={{ background: lineColor[line].bg }} />
        <select
          value={line}
          onChange={(e) => setLine(e.target.value as LineId)}
          className="h-[48px] w-full appearance-none rounded-[12px] border bg-[#111] pl-[36px] pr-[32px] text-[16px] text-white outline-none"
          style={{ borderColor: '#3A3B40', fontFamily: font }}
        >
          {(Object.keys(lineNames) as LineId[]).map((l) => (
            <option key={l} value={l}>{lineNames[l]}</option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-[14px] top-1/2 -translate-y-1/2 text-white/70">⌄</span>
      </label>
      <p className="m-0 mt-[14px] text-[13px] text-white/90">Filter Stations</p>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by station name, stop ID, or destination"
        className="mt-[6px] h-[46px] w-full rounded-[12px] border bg-[#111] px-[14px] text-[16px] text-white outline-none placeholder:text-white/40"
        style={{ borderColor: '#3A3B40', fontFamily: font }}
      />
      <motion.button
        type="button"
        whileTap={press}
        onClick={() => {
          setSpin((s) => s + 1);
          setUpdated(Date.now() / 1000);
        }}
        className="mt-[12px] flex h-[52px] w-full items-center justify-center gap-[10px] rounded-[14px] border text-[16px] font-bold text-white"
        style={{ background: '#1C1D20', borderColor: '#3A3B40' }}
      >
        <motion.span animate={{ rotate: spin * 360 }} transition={{ duration: 0.7, ease: 'easeInOut' }} className="inline-block">🔄</motion.span> Refresh
      </motion.button>
      <motion.button
        type="button"
        whileTap={press}
        onClick={onTrain}
        className="mt-[10px] flex h-[52px] w-full items-center justify-center gap-[10px] rounded-[14px] border text-[16px] font-bold text-white"
        style={{ background: '#1C1D20', borderColor: '#3A3B40' }}
      >
        📄 Train Details
      </motion.button>
      <div className="mt-[14px] rounded-[12px] border px-[12px] py-[10px] text-center text-[12px]" style={{ borderColor: '#2E2F33' }}>
        <p className="m-0 text-white/60">Last updated: {new Date(updated * 1000).toLocaleTimeString()}</p>
        <p className="m-0 mt-[4px] text-white/90">Showing {shown.length} of {rows.length} arrivals · demo data</p>
      </div>
      <div className="mt-[14px] overflow-hidden rounded-[12px] border" style={{ borderColor: '#2E2F33' }}>
        <div className="grid grid-cols-[40px_1fr_54px_34px_62px] gap-[6px] bg-[#16171A] px-[10px] py-[9px] text-[9.5px] font-bold tracking-[0.04em] text-white/90">
          <span>ROUTE</span><span>STATION</span><span>STOP ID</span><span>DIR</span><span className="text-right">NEXT</span>
        </div>
        <AnimatePresence initial={false}>
          {shown.slice(0, 40).map((r) => {
            const sec = Math.max(0, r.sec - drift);
            return (
              <motion.div
                key={r.key}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-[40px_1fr_54px_34px_62px] items-center gap-[6px] border-t px-[10px] py-[10px] text-[12.5px]"
                style={{ borderColor: '#24252A' }}
              >
                <Pill line={line} />
                <span className="leading-tight">{r.station}</span>
                <span className="rounded-[4px] bg-[#222] px-[4px] py-[2px] text-center font-mono text-[10px] text-white/80">{r.stop}</span>
                <span className="font-bold">{r.dir}</span>
                <span className="text-right font-bold tabular-nums" style={{ color: sec < 45 ? '#6CBE45' : '#fff' }}>{fmtMin(sec)}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {shown.length === 0 && <p className="m-0 px-[12px] py-[16px] text-[12px] text-white/50">No arrivals match that search.</p>}
      </div>
    </Scroll>
  );
}

/* ── Route finder ──────────────────────────── */
type Leg = { line: LineId; from: string; to: string; stops: number; wait: number };

function findRoutes(from: string, to: string, now: number): { legs: Leg[]; minutes: number }[] {
  const lines = Object.keys(lineStations) as LineId[];
  const idx = (l: LineId, name: string) => (lineStations[l] ?? []).findIndex((s) => s.name === name);
  const leg = (l: LineId, a: string, b: string): Leg => {
    const i = idx(l, a);
    const j = idx(l, b);
    const dir: 1 | -1 = (l === 'G' ? j < i : j > i) ? 1 : -1;
    return { line: l, from: a, to: b, stops: Math.abs(j - i), wait: nextArrival(l, i, l === 'G' ? dir : (dir === 1 ? -1 : 1), now) };
  };
  const out: { legs: Leg[]; minutes: number }[] = [];
  for (const l of lines) if (idx(l, from) >= 0 && idx(l, to) >= 0) out.push({ legs: [leg(l, from, to)], minutes: 0 });
  if (out.length < 3) {
    for (const a of lines) {
      if (idx(a, from) < 0) continue;
      for (const b of lines) {
        if (a === b || idx(b, to) < 0) continue;
        const shared = (lineStations[a] ?? []).find((s) => s.name !== from && s.name !== to && idx(b, s.name) >= 0);
        if (shared) out.push({ legs: [leg(a, from, shared.name), leg(b, shared.name, to)], minutes: 0 });
      }
    }
  }
  return out
    .map((r) => ({ ...r, minutes: Math.round((r.legs[0].wait + r.legs.reduce((s, x) => s + x.stops * 120, 0) + (r.legs.length - 1) * 240) / 60) }))
    .sort((a, b) => a.minutes - b.minutes)
    .slice(0, 4);
}

function Planner({ now }: { now: number }) {
  const all = useMemo(() => Array.from(new Set(Object.values(lineStations).flatMap((l) => (l ?? []).map((s) => s.name)))).sort(), []);
  const [from, setFrom] = useState('Times Sq–42 St');
  const [to, setTo] = useState('Grand Central–42 St');
  const [planned, setPlanned] = useState(now);
  const [openIdx, setOpenIdx] = useState(0);
  const routes = useMemo(() => findRoutes(from, to, planned), [from, to, planned]);
  const select = 'h-[46px] w-full appearance-none rounded-[12px] border bg-[#111] px-[12px] text-[16px] text-white outline-none';
  return (
    <Scroll className="px-[14px]">
      <p className="m-0 mt-[10px] text-[24px] font-bold">Route finder</p>
      <div className="mt-[12px] flex items-center gap-[8px]">
        <div className="flex-1 space-y-[8px]">
          <select value={from} onChange={(e) => { setFrom(e.target.value); setOpenIdx(0); }} className={select} style={{ borderColor: '#3A3B40', fontFamily: font }} aria-label="From">
            {all.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={to} onChange={(e) => { setTo(e.target.value); setOpenIdx(0); }} className={select} style={{ borderColor: '#3A3B40', fontFamily: font }} aria-label="To">
            {all.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <motion.button type="button" whileTap={{ rotate: 180, scale: 0.9 }} onClick={() => { setFrom(to); setTo(from); }} aria-label="Swap" className="flex h-[44px] w-[44px] items-center justify-center rounded-full border text-[18px] text-white" style={{ borderColor: '#3A3B40', background: '#1C1D20' }}>
          ⇅
        </motion.button>
      </div>
      <motion.button type="button" whileTap={press} onClick={() => setPlanned(Date.now() / 1000)} className="mt-[10px] h-[46px] w-full rounded-[12px] border-0 text-[15px] font-bold text-black" style={{ background: '#6CBE45' }}>
        Find routes
      </motion.button>
      {from === to ? (
        <p className="mt-[20px] text-center text-[13px] text-white/50">Pick two different stations.</p>
      ) : routes.length === 0 ? (
        <p className="mt-[20px] text-center text-[13px] text-white/50">No route between these stations in this demo.</p>
      ) : (
        routes.map((r, i) => {
          const transfers = r.legs.length - 1;
          const isOpen = openIdx === i;
          return (
            <motion.button
              key={r.legs.map((l) => l.line + l.to).join('-')}
              layout
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : i)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="mt-[14px] block w-full rounded-[10px] border px-[14px] py-[14px] text-left"
              style={{ background: i === 0 ? '#0E0E10' : '#2B2B2E', borderColor: '#3A3B40' }}
            >
              <div className="flex gap-[4px]">{r.legs.map((l, k) => <Pill key={k} line={l.line} />)}</div>
              <span className="mt-[8px] inline-block rounded-full bg-white/10 px-[10px] py-[4px] text-[11px] font-bold">{transfers === 0 ? '0 transfers' : `${transfers} transfer`}</span>
              <p className="m-0 mt-[6px] font-mono text-[26px]">{r.minutes} min</p>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    {r.legs.map((l, k) => (
                      <div key={k}>
                        <div className="mt-[10px] rounded-[10px] border px-[10px] py-[8px]" style={{ borderColor: '#7A3A25', background: '#26170F' }}>
                          <Bullet line={l.line} size={22} />
                          <p className="m-0 mt-[4px] text-[13px]">{l.from}</p>
                          <p className="m-0 text-[13px] text-white/80">{k === 0 ? (l.wait < 45 ? 'Now' : `Board in ${Math.round(l.wait / 60)} min`) : 'Transfer'}</p>
                        </div>
                        <div className="mt-[8px] rounded-[10px] bg-white/5 px-[10px] py-[8px]">
                          <Bullet line={l.line} size={22} />
                          <p className="m-0 mt-[4px] text-[13px]">{l.to}</p>
                          <p className="m-0 text-[13px] text-white/80">{l.stops} stop{l.stops === 1 ? '' : 's'} · {l.stops * 2} min</p>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })
      )}
    </Scroll>
  );
}

/* ── G map ─────────────────────────────────── */
function GMap({ now }: { now: number }) {
  const [south, setSouth] = useState(true); // Church Av → Court Sq reads bottom-up, like the app
  const [fold, setFold] = useState(false);
  const [test, setTest] = useState(false);
  const [hide, setHide] = useState(false);
  const [station, setStation] = useState<number | null>(null);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const order = south ? [...gStations.keys()].reverse() : [...gStations.keys()];
  const keep = (i: number) => !fold || i === 0 || i === gStations.length - 1 || gStations[i].transfers.length > 0;
  const visible = order.filter(keep);
  const gap = 96;
  const xAt = (k: number) => 46 + 34 * Math.sin(k * 0.85);
  const crowded = gStations.filter((_, i) => crowdAt(i, now) >= CROWD_LIMIT).length;
  // live trains (both directions) placed between visible rows
  const rowOf = (pos: number) => {
    const ordered = south ? gStations.length - 1 - pos : pos;
    const vis = visible.map((i) => (south ? gStations.length - 1 - i : i));
    let k = 0;
    while (k < vis.length - 1 && vis[k + 1] <= ordered) k++;
    const span = k < vis.length - 1 ? vis[k + 1] - vis[k] : 1;
    return k + (k < vis.length - 1 ? (ordered - vis[k]) / span : 0);
  };
  const trains = [...trainPositions('G', 1, now).map((p) => ({ p, d: 1 })), ...trainPositions('G', -1, now).map((p) => ({ p, d: -1 }))];
  const testRow = ((now * 0.35) % (visible.length - 1 || 1));
  const H = 40 + gap * (visible.length - 1) + 60;
  const pathD = visible.map((_, k) => `${k === 0 ? 'M' : 'S'} ${xAt(k)} ${40 + k * gap}${k === 0 ? '' : ` ${xAt(k)} ${40 + k * gap}`}`).join(' ');
  return (
    <div className="absolute inset-0 flex flex-col" style={{ paddingTop: 'var(--app-top, 54px)', paddingBottom: 'calc(62px + var(--app-bottom, 26px))' }}>
      <div className="flex items-center gap-[8px] px-[12px] py-[8px]" style={{ background: '#1A1C20' }}>
        <motion.button type="button" whileTap={press} onClick={() => setSouth((s) => !s)} className="flex min-w-0 flex-1 items-center gap-[8px] border-0 bg-transparent p-0 text-left text-white" aria-label="Reverse direction">
          <Bullet line="G" size={30} />
          <span className="truncate text-[15px] font-bold">{south ? 'Church Av → Court Sq' : 'Court Sq → Church Av'}</span>
        </motion.button>
        {([
          ['⋯', 'Fold', fold, () => setFold((v) => !v)],
          ['🚇', 'Test', test, () => setTest((v) => !v)],
          ['👁', hide ? 'Show' : 'Hide', hide, () => setHide((v) => !v)],
        ] as const).map(([ic, label, on, fn]) => (
          <motion.button key={label} type="button" whileTap={press} onClick={fn} className="flex w-[46px] flex-col items-center border-0 bg-transparent p-0 text-[12px] font-bold" style={{ color: on ? '#6CBE45' : '#fff' }}>
            <span className="text-[12px]">{ic}</span>
            {label}
          </motion.button>
        ))}
      </div>
      <div className="relative flex-1 overflow-y-auto" style={{ background: '#0B0C0E', scrollbarWidth: 'none', overscrollBehavior: 'contain' }}>
        <motion.div layout className="relative" style={{ height: H }}>
          <svg className="absolute left-0 top-0" width="140" height={H} aria-hidden>
            <motion.path d={pathD} fill="none" stroke="#3F7A2B" strokeWidth="6" strokeLinecap="round" initial={false} animate={{ d: pathD }} />
          </svg>
          {trains.map((t, n) => {
            const r = rowOf(t.p);
            return (
              <motion.span key={`${t.d}-${n}`} className="absolute h-[12px] w-[12px] rounded-[3px] border-2 border-white" style={{ background: t.d === 1 ? '#6CBE45' : '#B9F18F', boxShadow: '0 0 10px #6CBE45' }} animate={{ left: xAt(r) - 6 + (t.d === 1 ? -9 : 9), top: 40 + r * gap - 6 }} transition={{ duration: 0.9, ease: 'linear' }} />
            );
          })}
          {test && (
            <motion.span className="absolute z-10 flex h-[20px] items-center rounded-[5px] bg-[#E8302A] px-[5px] text-[10px] font-bold" animate={{ left: xAt(testRow) - 10, top: 40 + testRow * gap - 10 }} transition={{ duration: 0.9, ease: 'linear' }}>
              TEST
            </motion.span>
          )}
          {visible.map((i, k) => {
            const s = gStations[i];
            const crowd = crowdAt(i, now);
            const busy = crowd >= CROWD_LIMIT;
            const end = i === 0 || i === gStations.length - 1;
            const skipped = fold && k < visible.length - 1 ? Math.abs(visible[k + 1] - i) - 1 : 0;
            return (
              <div key={s.id}>
                <motion.button
                  type="button"
                  layout
                  onClick={() => setStation(i)}
                  className="absolute flex items-center gap-[8px] border-0 bg-transparent p-0 text-left text-white"
                  style={{ left: xAt(k) - 11, top: 40 + k * gap - 11 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className={`flex h-[22px] w-[22px] items-center justify-center ${busy ? 'rounded-[4px]' : 'rounded-full'}`} style={{ background: busy ? '#E8302A' : '#6CBE45', boxShadow: busy ? '0 0 12px rgba(232,48,42,0.7)' : '0 0 0 3px rgba(0,0,0,0.5)' }} />
                  <span className="text-[15px] font-bold" style={{ fontVariant: end ? 'small-caps' : undefined, letterSpacing: end ? '0.02em' : undefined }}>{s.name}</span>
                  {s.transfers.map((t) => <Bullet key={t} line={t} size={20} />)}
                </motion.button>
                <AnimatePresence>
                  {!hide && (
                    <motion.span className="absolute text-[13px]" style={{ left: xAt(k) - 26, top: 40 + k * gap - 26 }} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}>
                      {'👤'.repeat(busy ? 3 : crowd > 70 ? 2 : 1)}
                    </motion.span>
                  )}
                </AnimatePresence>
                {skipped > 0 && (
                  <span className="absolute text-[11px] italic text-white/45" style={{ left: xAt(k + 0.5) + 20, top: 40 + (k + 0.5) * gap - 8 }}>{skipped} stops</span>
                )}
              </div>
            );
          })}
        </motion.div>
      </div>
      <div className="grid grid-cols-[1.2fr_0.7fr_1.4fr_0.6fr] items-center gap-[6px] px-[12px] py-[8px] text-[11px] leading-tight" style={{ background: '#1A1C20' }}>
        <span className="text-white/80">Updated {new Date(now * 1000).toLocaleTimeString()}</span>
        <motion.button type="button" whileTap={press} onClick={() => setAlertsOpen(true)} className="border-0 bg-transparent p-0 text-left text-[11px] font-bold text-[#F5A623]">Alerts ▲ {alerts.length}</motion.button>
        <span className="text-white/80">Crowd ≥ {CROWD_LIMIT} ppl ({crowded} stations)</span>
        <span className="font-bold text-[#6CBE45]">Feed OK</span>
      </div>
      <Sheet open={station !== null} onClose={() => setStation(null)}>
        {station !== null && (
          <>
            <div className="flex items-center gap-[8px]">
              <Bullet line="G" size={28} />
              <p className="m-0 text-[20px] font-bold">{gStations[station].name}</p>
              {gStations[station].transfers.map((t) => <Bullet key={t} line={t} size={22} />)}
            </div>
            <p className="m-0 mt-[6px] font-mono text-[11px] text-white/50">Stop {gStations[station].id} · demo data</p>
            <div className="mt-[14px] grid grid-cols-2 gap-[10px]">
              {([1, -1] as const).map((d) => (
                <div key={d} className="rounded-[12px] border px-[12px] py-[10px]" style={{ borderColor: D.line, background: D.card }}>
                  <p className="m-0 text-[10px] font-bold uppercase tracking-[0.06em] text-white/50">To {d === 1 ? 'Court Sq' : 'Church Av'}</p>
                  <p className="m-0 mt-[4px] text-[22px] font-bold tabular-nums">{fmtMin(nextArrival('G', station, d, now))}</p>
                  <p className="m-0 text-[11px] text-white/50">then {fmtMin(nextArrival('G', station, d, now) + 480)}</p>
                </div>
              ))}
            </div>
            <div className="mt-[10px] flex items-center justify-between rounded-[12px] border px-[12px] py-[10px]" style={{ borderColor: crowdAt(station, now) >= CROWD_LIMIT ? '#E8302A' : D.line, background: D.card }}>
              <span className="text-[12px] text-white/70">👥 On the platform</span>
              <span className="text-[18px] font-bold" style={{ color: crowdAt(station, now) >= CROWD_LIMIT ? '#FF6B5E' : '#fff' }}>{crowdAt(station, now)}</span>
            </div>
          </>
        )}
      </Sheet>
      <Sheet open={alertsOpen} onClose={() => setAlertsOpen(false)}>
        <p className="m-0 text-[18px] font-bold">Service alerts</p>
        <p className="m-0 mt-[2px] text-[11px] text-white/50">Demo alerts</p>
        {alerts.map((a, i) => (
          <motion.div key={i} className="mt-[10px] flex items-start gap-[10px] rounded-[12px] border px-[12px] py-[10px]" style={{ borderColor: D.line, background: D.card }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Bullet line={a.line} size={22} />
            <span className="text-[13px] leading-snug">{a.text}</span>
          </motion.div>
        ))}
      </Sheet>
    </div>
  );
}

/* ── Train ─────────────────────────────────── */
type Stop = { name: string; meta?: string; crowd?: number; delay?: boolean; skipped?: boolean; transfers?: LineId[]; folded?: string[] };
const trainStops: Stop[] = [
  { name: 'Euclid Av', meta: 'Brooklyn • Terminus', crowd: 86 },
  { name: 'Grant Av' },
  { name: 'Liberty Av', crowd: 173, delay: true },
  { name: '', folded: ['Shepherd Av', 'Van Siclen Av', 'Cleveland St', 'Norwood Av', 'Crescent St'] },
  { name: 'Woodhaven Blvd', meta: 'Queens', crowd: 142, skipped: true, transfers: ['J', 'Z'] },
  { name: '104th St' },
  { name: '111th St' },
];

function Train({ now }: { now: number }) {
  const [theme, setTheme] = useState('Dark');
  const [tone, setTone] = useState('Color');
  const [openFold, setOpenFold] = useState(false);
  const light = theme === 'Light';
  const mono = tone === 'B/W';
  const blue = mono ? '#777' : '#0B3FB0';
  const left = 120 - (now % 120); // the train reaches the next stop every 2 minutes
  const atIdx = Math.floor(now / 120) % 3; // moves along the first stops, then loops
  const fg = light ? '#111' : '#fff';
  const sub = light ? '#666' : '#9A9CA3';
  return (
    <Scroll bg={light ? '#F4F4F2' : '#0B0C0E'}>
      <div className="px-[14px]" style={{ color: fg }}>
        <div className="mt-[6px] flex items-center gap-[12px]">
          <Bullet line="C" size={46} mono={mono} />
          <div className="min-w-0 flex-1">
            <p className="m-0 text-[30px] font-bold leading-none">168</p>
            <p className="m-0 mt-[4px] text-[15px]" style={{ color: sub }}>Uptown • Local</p>
          </div>
        </div>
        <div className="mt-[10px] flex flex-wrap gap-[8px]">
          <Toggle options={['Dark', 'Light']} value={theme} onChange={setTheme} />
          <Toggle options={['Color', 'B/W']} value={tone} onChange={setTone} />
        </div>
        <div className="mt-[12px] flex items-center justify-between rounded-[14px] border px-[14px] py-[12px]" style={{ borderColor: light ? '#DDD' : '#2A2B2F', background: light ? '#fff' : '#141518' }}>
          <div>
            <p className="m-0 text-[11px] font-bold tracking-[0.06em]" style={{ color: sub }}>TRAIN #8402 · 8 CARS</p>
            <p className="m-0 mt-[3px] text-[14px] font-bold">168 St - Washington Heights</p>
          </div>
          <motion.p key={Math.ceil(left / 60)} className="m-0 text-[24px] font-bold tabular-nums" initial={{ scale: 1.15 }} animate={{ scale: 1 }}>
            {Math.ceil(left / 60)} MIN
          </motion.p>
        </div>
      </div>
      <div className="relative mt-[12px] border-t pb-[20px]" style={{ borderColor: light ? '#DDD' : '#2A2B2F', color: fg }}>
        <div className="absolute bottom-0 left-[40px] top-0 w-[3px]" style={{ background: blue }} />
        {trainStops.map((s, i) => {
          if (s.folded) {
            return (
              <div key="fold">
                <motion.button type="button" whileTap={press} onClick={() => setOpenFold((v) => !v)} className="relative flex items-center gap-[30px] border-0 bg-transparent px-[14px] py-[16px] text-left" style={{ color: sub }}>
                  <span className="rounded-full border px-[12px] py-[4px] text-[14px] tracking-[0.3em]" style={{ borderColor: light ? '#CCC' : '#2A2B2F', background: light ? '#fff' : '#111' }}>•••</span>
                  <span className="text-[15px] italic">{openFold ? 'Hide stops' : `${s.folded.length} stops`}</span>
                </motion.button>
                <AnimatePresence initial={false}>
                  {openFold && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      {s.folded.map((n) => (
                        <div key={n} className="relative flex items-center py-[10px] pl-[74px] text-[16px] font-bold">
                          <span className="absolute left-[34px] h-[14px] w-[14px] rounded-full border-2" style={{ borderColor: blue, background: light ? '#fff' : '#0B0C0E' }} />
                          {n}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          }
          const here = i === atIdx;
          return (
            <div key={s.name} className="relative py-[16px] pl-[74px] pr-[14px]">
              <span className="absolute left-[30px] top-[22px] flex h-[22px] w-[22px] items-center justify-center">
                {s.skipped ? (
                  <span className="text-[20px] font-bold" style={{ color: fg }}>✕</span>
                ) : i === 0 ? (
                  <span className="h-[20px] w-[20px] rounded-[3px]" style={{ background: blue }} />
                ) : (
                  <span className="h-[16px] w-[16px] rounded-full border-2" style={{ borderColor: blue, background: here ? blue : light ? '#fff' : '#0B0C0E' }} />
                )}
              </span>
              {here && (
                <motion.span layoutId="train-here" className="absolute left-[22px] top-[14px] h-[38px] w-[38px] rounded-full" style={{ border: `2px solid ${mono ? '#999' : '#6CA0FF'}` }} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
              )}
              <div className="flex flex-wrap items-center gap-[8px]">
                <span className={`text-[22px] font-bold ${s.skipped ? 'line-through opacity-60' : ''}`}>{s.name}</span>
                {s.delay && <span className="text-[18px]" title="Delay">⏱</span>}
                {s.skipped && <span className="rounded-[4px] px-[6px] py-[2px] text-[10px] font-bold uppercase text-white" style={{ background: mono ? '#666' : '#B3261E' }}>Skipped / Bypass</span>}
                {s.delay && s.crowd && (
                  <span className="rounded-[6px] border px-[8px] py-[4px] text-[13px] font-bold" style={{ borderColor: mono ? '#777' : '#E8302A', color: mono ? fg : '#FF6B5E', background: mono ? 'transparent' : 'rgba(232,48,42,0.12)' }}>
                    👥 {s.crowd} platform
                  </span>
                )}
              </div>
              {s.meta && <p className="m-0 mt-[4px] text-[15px]" style={{ color: sub }}>{s.meta}</p>}
              {s.transfers && <div className="mt-[6px] flex gap-[4px]">{s.transfers.map((t) => <Bullet key={t} line={t} size={22} mono={mono} />)}</div>}
              {s.crowd && !s.delay && (
                <span className="mt-[8px] inline-flex rounded-[6px] border px-[8px] py-[4px] text-[13px] font-bold" style={s.crowd >= CROWD_LIMIT && !mono ? { borderColor: '#E8302A', color: '#FF6B5E' } : { borderColor: light ? '#CCC' : '#2A2B2F' }}>
                  👥 {s.crowd}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </Scroll>
  );
}

/* ── Station ───────────────────────────────── */
function StationInfo() {
  const [station, setStation] = useState('Times Sq–42 St');
  const [route, setRoute] = useState<LineId>('1');
  const [theme, setTheme] = useState('Dark');
  const [tone, setTone] = useState('Color');
  const light = theme === 'Light';
  const mono = tone === 'B&W';
  const servedBy = (Object.keys(lineStations) as LineId[]).filter((l) => (lineStations[l] ?? []).some((s) => s.name === station));
  const lines = servedBy.length ? servedBy : (['1'] as LineId[]);
  const stops = lineStations[route] ?? [];
  const fg = light ? '#111' : '#fff';
  const card = light ? '#fff' : '#121316';
  return (
    <Scroll className="px-[12px]" bg={light ? '#F1F1EF' : '#0B0C0E'}>
      <div className="mt-[4px] flex flex-wrap justify-center gap-[8px]">
        <Toggle options={['Dark', 'Light']} value={theme} onChange={setTheme} />
        <Toggle options={['Color', 'B&W']} value={tone} onChange={setTone} />
      </div>
      <div className="mt-[12px] rounded-[12px]" style={{ background: card, color: fg }}>
        <p className="m-0 border-b px-[16px] py-[14px] text-[20px] font-bold tracking-[0.1em]" style={{ borderColor: light ? '#E3E3E3' : '#24252A' }}>STATION INFORMATION</p>
        <div className="px-[16px] py-[14px]">
          <motion.p key={station} className="m-0 text-[26px] font-bold leading-tight" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>{station}</motion.p>
          <p className="m-0 mt-[4px] text-[14px]" style={{ color: light ? '#666' : '#9A9CA3' }}>
            {station === 'Times Sq–42 St' ? 'Manhattan · ADA Accessible' : stops.length ? 'New York City Subway' : ''}
          </p>
          <div className="mt-[12px] flex flex-wrap gap-[8px]">
            {lines.map((l) => (
              <motion.button key={l} type="button" whileTap={{ scale: 0.85 }} onClick={() => setRoute(l)} aria-pressed={route === l} className="rounded-full border-0 bg-transparent p-0" style={{ outline: route === l ? `2px solid ${fg}` : 'none', outlineOffset: 2 }}>
                <Bullet line={l} size={34} mono={mono} />
              </motion.button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-[12px] rounded-[12px] pb-[12px]" style={{ background: card, color: fg }}>
        <p className="m-0 flex items-center gap-[10px] border-b px-[16px] py-[14px] text-[20px] font-bold tracking-[0.1em]" style={{ borderColor: light ? '#E3E3E3' : '#24252A' }}>
          ROUTE MAP <Bullet line={route} size={24} mono={mono} />
        </p>
        <motion.div key={route} className="flex flex-wrap gap-[8px] px-[14px] pt-[12px]" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.015 } } }}>
          {stops.map((s) => {
            const here = s.name === station;
            return (
              <motion.button
                key={s.name}
                type="button"
                variants={{ h: { opacity: 0, y: 6 }, s: { opacity: 1, y: 0 } }}
                whileTap={press}
                onClick={() => setStation(s.name)}
                className="flex items-center gap-[8px] rounded-[10px] border px-[12px] py-[8px] text-[14px]"
                style={{
                  borderColor: here ? (mono ? fg : lineColor[route].bg) : light ? '#DDD' : '#2A2B2F',
                  background: here ? (mono ? (light ? '#E5E5E5' : '#2A2A2A') : `${lineColor[route].bg}33`) : light ? '#FAFAFA' : '#16171A',
                  color: fg,
                }}
              >
                <span className="h-[8px] w-[8px] rounded-full" style={{ background: here ? (mono ? fg : lineColor[route].bg) : '#8A8C92' }} />
                {s.name}
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </Scroll>
  );
}

/* ── App ───────────────────────────────────── */
type Tab = 'arrivals' | 'planner' | 'map' | 'train' | 'station';
const tabs: { key: Tab; label: string; icon: string }[] = [
  { key: 'arrivals', label: 'Arrivals', icon: '⏱' },
  { key: 'planner', label: 'Routes', icon: '⇄' },
  { key: 'map', label: 'G Map', icon: 'G' },
  { key: 'train', label: 'Train', icon: '🚇' },
  { key: 'station', label: 'Station', icon: 'ⓘ' },
];

export function MtaIcon() {
  return (
    <span className="flex h-full w-full flex-col items-center justify-center bg-black text-white" style={{ fontFamily: font }}>
      <span className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[26px] font-bold" style={{ background: '#6CBE45' }}>G</span>
      <span className="mt-[4px] text-[9px] font-bold tracking-[0.12em]">LIVE</span>
    </span>
  );
}

export default function MtaApp() {
  const now = useNow();
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const [tab, setTab] = useState<Tab>('arrivals');
  const [dir, setDir] = useState(1);
  const change = (t: Tab) => {
    setDir(tabs.findIndex((x) => x.key === t) - tabs.findIndex((x) => x.key === tab));
    setTab(t);
  };
  return (
    <OverlayContext.Provider value={overlay}>
    <div
      className="absolute inset-0 select-none overflow-hidden text-white [&_input]:select-text"
      style={{ background: D.bg, fontFamily: font, WebkitFontSmoothing: 'antialiased', WebkitTapHighlightColor: 'transparent' }}
    >
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={tab}
          className="absolute inset-0 isolate"
          custom={dir}
          variants={{ enter: (d: number) => ({ opacity: 0, x: d * 30 }), center: { opacity: 1, x: 0 }, exit: (d: number) => ({ opacity: 0, x: d * -30 }) }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {tab === 'arrivals' && <Arrivals now={now} onTrain={() => change('train')} />}
          {tab === 'planner' && <Planner now={now} />}
          {tab === 'map' && <GMap now={now} />}
          {tab === 'train' && <Train now={now} />}
          {tab === 'station' && <StationInfo />}
        </motion.div>
      </AnimatePresence>
      <nav
        className="absolute inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t"
        style={{ height: 'calc(58px + var(--app-bottom, 26px))', paddingBottom: 'var(--app-bottom, 26px)', background: 'rgba(17,18,20,0.94)', borderColor: '#24252A', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}
      >
        {tabs.map((t) => {
          const active = t.key === tab;
          return (
            <motion.button key={t.key} type="button" whileTap={press} onClick={() => change(t.key)} className="relative flex flex-col items-center justify-center gap-[3px] border-0 bg-transparent text-[10px]" style={{ color: active ? '#fff' : '#77797F' }} aria-current={active ? 'page' : undefined}>
              {active && <motion.span layoutId="mta-tab" className="absolute top-0 h-[3px] w-[28px] rounded-full" style={{ background: '#6CBE45' }} />}
              {t.key === 'map' ? (
                <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full text-[12px] font-bold" style={{ background: active ? '#6CBE45' : '#3A3B40', color: '#fff' }}>G</span>
              ) : (
                <span className="text-[17px] leading-none">{t.icon}</span>
              )}
              <span className={active ? 'font-bold' : ''}>{t.label}</span>
            </motion.button>
          );
        })}
      </nav>
      <div ref={setOverlay} className="pointer-events-none absolute inset-0 z-40" />
    </div>
    </OverlayContext.Provider>
  );
}
