import { createContext, useContext } from 'react';

/* Colors and type from the Student-Housing_TimelineV2 Figma file. */
export const C = {
  bg: '#F7F5F0',
  card: '#FFFFFF',
  ink: '#1F1F1F',
  sub: '#8E8D88',
  line: '#E3E0D8',
  slate: '#5D7E82',
  coral: '#D7776A',
  dark: '#1F1F1F',
  map: '#EDEBE4',
};
export const font = '-apple-system, "SF Pro Text", Inter, system-ui, sans-serif';
export const push = { type: 'spring', stiffness: 380, damping: 38 } as const;
export const press = { scale: 0.96 };

export type IconName =
  | 'house' | 'plane' | 'snow' | 'box' | 'pin' | 'people' | 'compass' | 'user' | 'calendar' | 'check'
  | 'thumb' | 'trend' | 'back' | 'save' | 'chev' | 'dollar' | 'list' | 'x' | 'phone' | 'bank' | 'plus'
  | 'minus' | 'sun' | 'clock' | 'award' | 'mail' | 'edit' | 'logout' | 'filter' | 'send' | 'arrowLeft' | 'locate';

/* App-wide actions that any screen can reach (profile sheet, toasts, navigation). */
export type HousingNav = {
  openProfile: () => void;
  toast: (text: string) => void;
  open: (route: Route) => void;
  back: () => void;
  /** Layer above the tab bar where sheets render. */
  overlay: HTMLElement | null;
};
export type Route = 'welcome' | 'dates' | 'main' | 'editor' | 'landing' | 'sublets' | 'listing' | 'listroom' | 'movein';

export const NavContext = createContext<HousingNav | null>(null);
export function useNav() {
  const nav = useContext(NavContext);
  if (!nav) throw new Error('useNav outside HomeTimelineApp');
  return nav;
}
