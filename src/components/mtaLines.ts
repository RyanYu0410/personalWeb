export const MTA_FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

export const lines = {
  G: { bg: '#6CBE45', fg: '#fff' },
  A: { bg: '#0039A6', fg: '#fff' },
  B: { bg: '#FF6319', fg: '#fff' },
  R: { bg: '#FCCC0A', fg: '#111' },
  '7': { bg: '#B933AD', fg: '#fff' },
  '1': { bg: '#EE352E', fg: '#fff' },
  L: { bg: '#A7A9AC', fg: '#fff' },
} as const;

const cycle = [lines.G, lines.A, lines.R, lines['7'], lines.B, lines['1']];

export function lineFor(i: number) {
  return cycle[i % cycle.length];
}
