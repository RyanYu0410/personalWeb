import { useEffect, useRef, useState, type ReactNode } from 'react';

export type DeckItem = { key: string; content: ReactNode; caption?: ReactNode };

/**
 * Phone replacement for the pinned scroll scenes: a native-style swipe carousel.
 * Uses CSS scroll snap only (no scroll-linked JS animation), so it stays smooth on slow phones.
 */
export default function SwipeDeck({
  items,
  label,
  dark = false,
  slideClass = 'w-[86%]',
}: {
  items: DeckItem[];
  label: string;
  dark?: boolean;
  slideClass?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const slides = [...track.children] as HTMLElement[];
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 0;
        let bestDist = Infinity;
        slides.forEach((s, i) => {
          const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
          if (d < bestDist) {
            bestDist = d;
            best = i;
          }
        });
        setIndex(best);
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = (i: number) => {
    const track = trackRef.current;
    const slide = track?.children[i] as HTMLElement | undefined;
    if (!track || !slide) return;
    track.scrollTo({ left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2, behavior: 'smooth' });
  };

  const muted = dark ? 'text-white/60' : 'text-[var(--color-text-muted)]';

  return (
    <div className={`swipe-deck my-[var(--space-xl)] ${dark ? 'swipe-deck--dark bg-[#0C0C0C] text-white py-[var(--space-lg)] rounded-2xl' : ''}`} role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={trackRef} className="swipe-deck-track">
        {items.map((item, i) => (
          <figure key={item.key} className={`swipe-deck-slide m-0 ${slideClass}`} aria-label={`${i + 1} of ${items.length}`}>
            {item.content}
            {item.caption && <figcaption className={`mt-[var(--space-sm)] text-[0.9rem] leading-snug ${muted}`}>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <div className={`flex items-center justify-between gap-3 mt-[var(--space-sm)] ${dark ? 'px-[var(--space-md)]' : ''}`}>
        <span className={`font-mono text-[0.7rem] tracking-[0.1em] tabular-nums ${muted}`}>
          {index + 1} / {items.length}
        </span>
        <div className="flex items-center gap-1">
          {items.map((item, i) => (
            <button
              key={item.key}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${i + 1} of ${items.length}`}
              className="swipe-deck-dot"
              data-active={i === index || undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
