import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLowPower } from '../lib/device';

/* Light mode: framer-motion skips movement (slides, lifts) and keeps opacity fades. */
export default function MotionTier({ children }: { children: ReactNode }) {
  const lowPower = useLowPower();
  return <MotionConfig reducedMotion={lowPower ? 'always' : 'user'}>{children}</MotionConfig>;
}
