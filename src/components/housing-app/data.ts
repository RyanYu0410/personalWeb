/* Break Sublets listings from the case-study slides. */
export type Listing = {
  id: string;
  season: 'Winter' | 'Summer';
  price: number;
  address: string;
  area: string;
  from: string;
  to: string;
  host?: string;
  hostMeta?: string;
  mine?: 'draft' | 'live';
};
export const initialListings: Listing[] = [
  { id: 'l1', season: 'Winter', price: 1100, address: '245 E 19th St, Apt 3C', area: 'Gramercy', from: '2025-12-14', to: '2026-01-09', host: 'Sarah Chen', hostMeta: 'Junior student' },
  { id: 'l2', season: 'Winter', price: 850, address: '334 E 25th St, Apt 5B', area: 'Kips Bay', from: '2025-12-19', to: '2026-01-04' },
  { id: 'l3', season: 'Summer', price: 2800, address: '88 Bleecker St, Apt 4D', area: 'NoHo', from: '2026-05-31', to: '2026-08-19' },
];

