import { createContext } from 'react';

/** Layer above the tab bar where sheets render. */
export const OverlayContext = createContext<HTMLElement | null>(null);

/* Lines and stations for the MTA app demo. Station names and transfers are real;
   arrivals and crowd counts come from a simulated live model (see `clock` below),
   because the real GTFS-RT feed needs the TrainUI server and an API key. */

export type LineId = 'G' | 'A' | 'C' | 'E' | 'F' | 'M' | 'R' | 'L' | '1' | '2' | '3' | '7' | 'N' | 'Q' | 'W' | 'S' | 'J' | 'Z';

export const lineColor: Record<LineId, { bg: string; fg: string }> = {
  G: { bg: '#6CBE45', fg: '#fff' },
  A: { bg: '#0039A6', fg: '#fff' },
  C: { bg: '#0039A6', fg: '#fff' },
  E: { bg: '#0039A6', fg: '#fff' },
  F: { bg: '#FF6319', fg: '#fff' },
  M: { bg: '#FF6319', fg: '#fff' },
  R: { bg: '#FCCC0A', fg: '#111' },
  N: { bg: '#FCCC0A', fg: '#111' },
  Q: { bg: '#FCCC0A', fg: '#111' },
  W: { bg: '#FCCC0A', fg: '#111' },
  L: { bg: '#A7A9AC', fg: '#fff' },
  '1': { bg: '#EE352E', fg: '#fff' },
  '2': { bg: '#EE352E', fg: '#fff' },
  '3': { bg: '#EE352E', fg: '#fff' },
  '7': { bg: '#B933AD', fg: '#fff' },
  S: { bg: '#808183', fg: '#fff' },
  J: { bg: '#996633', fg: '#fff' },
  Z: { bg: '#996633', fg: '#fff' },
};

export type Station = { name: string; id: string; transfers: LineId[] };

/* G line, north to south (Court Sq → Church Av). */
export const gStations: Station[] = [
  { name: 'Court Sq', id: 'G22', transfers: ['7', 'E', 'M'] },
  { name: '21 St', id: 'G24', transfers: [] },
  { name: 'Greenpoint Av', id: 'G26', transfers: [] },
  { name: 'Nassau Av', id: 'G28', transfers: [] },
  { name: 'Metropolitan Av', id: 'G29', transfers: ['L'] },
  { name: 'Broadway', id: 'G30', transfers: [] },
  { name: 'Flushing Av', id: 'G31', transfers: [] },
  { name: 'Myrtle–Willoughby Avs', id: 'G32', transfers: [] },
  { name: 'Bedford–Nostrand Avs', id: 'G33', transfers: [] },
  { name: 'Classon Av', id: 'G34', transfers: [] },
  { name: 'Clinton–Washington Avs', id: 'G35', transfers: [] },
  { name: 'Fulton St', id: 'G36', transfers: [] },
  { name: 'Hoyt–Schermerhorn Sts', id: 'A42', transfers: ['A', 'C'] },
  { name: 'Bergen St', id: 'F20', transfers: ['F'] },
  { name: 'Carroll St', id: 'F21', transfers: ['F'] },
  { name: 'Smith–9 Sts', id: 'F22', transfers: ['F'] },
  { name: '4 Av–9 St', id: 'F23', transfers: ['F', 'R'] },
  { name: '7 Av', id: 'F24', transfers: ['F'] },
  { name: '15 St–Prospect Park', id: 'F25', transfers: ['F'] },
  { name: 'Fort Hamilton Pkwy', id: 'F26', transfers: ['F'] },
  { name: 'Church Av', id: 'F27', transfers: ['F'] },
];

const names = (list: string[]): Station[] => list.map((name, i) => ({ name, id: String(i), transfers: [] }));

export const lineStations: Partial<Record<LineId, Station[]>> = {
  G: gStations,
  '7': names([
    '34 St–Hudson Yards', 'Times Sq–42 St', '5 Av', 'Grand Central–42 St', 'Vernon Blvd–Jackson Av', 'Hunters Point Av',
    'Court Sq', 'Queensboro Plaza', '33 St–Rawson St', '40 St–Lowery St', '46 St–Bliss St', '52 St', '61 St–Woodside',
    '74 St–Broadway', '82 St–Jackson Hts', '90 St–Elmhurst Av', 'Junction Blvd', '103 St–Corona Plaza', '111 St',
    'Mets–Willets Point', 'Flushing–Main St',
  ]),
  C: names([
    'Euclid Av', 'Shepherd Av', 'Van Siclen Av', 'Liberty Av', 'Broadway Junction', 'Ralph Av', 'Utica Av', 'Nostrand Av',
    'Franklin Av', 'Lafayette Av', 'Hoyt–Schermerhorn Sts', 'Jay St–MetroTech', 'High St', 'Chambers St', 'Canal St',
    '14 St', '34 St–Penn Station', '42 St–Port Authority', '59 St–Columbus Circle', '72 St', '96 St', '125 St', '145 St', '168 St',
  ]),
  '1': names([
    'South Ferry', 'Rector St', 'Cortlandt St', 'Chambers St', 'Canal St', 'Franklin St', 'Houston St', 'Christopher St',
    '14 St', '18 St', '23 St', '28 St', '34 St–Penn Station', 'Times Sq–42 St', '50 St', '59 St–Columbus Circle',
    '66 St–Lincoln Center', '72 St', '79 St', '86 St', '96 St',
  ]),
  '2': names(['Wall St', 'Park Place', 'Chambers St', '14 St', '34 St–Penn Station', 'Times Sq–42 St', '72 St', '96 St', '110 St–Central Park N', '125 St']),
  '3': names(['Wall St', 'Park Place', 'Chambers St', '14 St', '34 St–Penn Station', 'Times Sq–42 St', '72 St', '96 St', '116 St', '125 St', '135 St', '145 St']),
  N: names(['Canal St', '14 St–Union Sq', '34 St–Herald Sq', 'Times Sq–42 St', '49 St', '57 St–7 Av', '5 Av/59 St', 'Lexington Av/59 St', 'Queensboro Plaza', 'Astoria–Ditmars Blvd']),
  Q: names(['Canal St', '14 St–Union Sq', '34 St–Herald Sq', 'Times Sq–42 St', '57 St–7 Av', 'Lexington Av/63 St', '72 St', '86 St', '96 St']),
  R: names(['Whitehall St', 'Rector St', 'Cortlandt St', 'City Hall', 'Canal St', 'Prince St', '8 St–NYU', '14 St–Union Sq', '23 St', '28 St', '34 St–Herald Sq', 'Times Sq–42 St', '49 St', '57 St–7 Av', '5 Av/59 St', 'Lexington Av/59 St']),
  W: names(['Whitehall St', 'Rector St', 'Cortlandt St', 'City Hall', 'Canal St', 'Prince St', '8 St–NYU', '14 St–Union Sq', '23 St', '28 St', '34 St–Herald Sq', 'Times Sq–42 St', '49 St', '57 St–7 Av', '5 Av/59 St']),
  S: names(['Times Sq–42 St', 'Grand Central–42 St']),
};

export const lineNames: Partial<Record<LineId, string>> = {
  G: 'G Line (Brooklyn-Queens Crosstown)',
  '7': '7 Line (Flushing Local)',
  C: 'C Line (8 Av Local)',
};

/* ── Simulated live model ─────────────────────
   Trains run on a fixed headway and take 2 minutes between stations, so arrival
   countdowns, train dots on the map and trip times all agree with each other. */
export const HEADWAY = 8 * 60;
export const HOP = 2 * 60;

/** Seconds until the next train reaches station `i` going north (dir 1) or south (dir -1). */
export function nextArrival(line: LineId, i: number, dir: 1 | -1, now: number) {
  const n = lineStations[line]?.length ?? 1;
  const seed = line.charCodeAt(0) * 37;
  const travelled = dir === 1 ? (n - 1 - i) * HOP : i * HOP;
  const t = (now + seed + (dir === 1 ? 0 : 190) - travelled) % HEADWAY;
  return (HEADWAY - ((t + HEADWAY) % HEADWAY)) % HEADWAY;
}

/** Positions (station index, fractional) of trains currently on the line. */
export function trainPositions(line: LineId, dir: 1 | -1, now: number) {
  const n = lineStations[line]?.length ?? 1;
  const out: number[] = [];
  const run = (n - 1) * HOP;
  for (let k = 0; k * HEADWAY < run + HEADWAY; k++) {
    const seed = line.charCodeAt(0) * 37 + (dir === 1 ? 0 : 190);
    const age = ((now + seed) % HEADWAY) + k * HEADWAY; // seconds since this train left its terminal
    if (age > run) continue;
    const pos = age / HOP;
    out.push(dir === 1 ? n - 1 - pos : pos);
  }
  return out;
}

/** People waiting on the platform: a steady base per station plus a slow swell. */
export function crowdAt(i: number, now: number) {
  const base = [150, 40, 70, 55, 125, 45, 35, 60, 80, 90, 60, 75, 130, 50, 70, 95, 110, 85, 60, 140, 160][i % 21];
  return Math.max(5, Math.round(base + 22 * Math.sin(now / 90 + i)));
}

export const CROWD_LIMIT = 120;

export const alerts = [
  { line: 'G' as LineId, text: 'Trains run every 8 minutes this weekend.' },
  { line: 'F' as LineId, text: 'Church Av: elevator out of service.' },
  { line: 'G' as LineId, text: 'Court Sq: platform crowding, allow extra time.' },
  { line: 'L' as LineId, text: 'Metropolitan Av: L trains delayed at transfer.' },
];

export const fmtMin = (sec: number) => (sec < 45 ? 'Now' : `${Math.round(sec / 60)} min`);
