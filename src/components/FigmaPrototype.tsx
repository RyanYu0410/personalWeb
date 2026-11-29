import { useState } from 'react';
import { useIsPhone } from '../lib/device';

/**
 * A Figma prototype that only loads when asked: Figma's player is several MB, so the page
 * shows a cover until the visitor taps Start. Phones open the prototype full screen in Figma
 * instead, where taps and swipes go to the prototype rather than fighting the page scroll.
 */
export default function FigmaPrototype({
  protoUrl,
  title,
  cover,
  coverAlt,
  startLabel,
  openLabel,
}: {
  protoUrl: string;
  title: string;
  cover: string;
  coverAlt: string;
  startLabel: string;
  openLabel: string;
}) {
  const isPhone = useIsPhone();
  const [started, setStarted] = useState(false);

  const embed = new URL(protoUrl);
  embed.hostname = 'embed.figma.com';
  embed.searchParams.set('embed-host', 'share');
  embed.searchParams.set('hide-ui', '1');
  embed.searchParams.set('scaling', 'scale-down');
  embed.searchParams.set('content-scaling', 'fixed');
  embed.searchParams.set('bg-color', 'F0EFE9');

  const frame = 'relative w-full overflow-hidden rounded-[28px] bg-[#E8E6DE]';

  return (
    <div className="flex flex-col items-center gap-[var(--space-md)]">
      <div className={frame} style={{ width: 'min(100%, 22rem)', aspectRatio: '9 / 16' }}>
        {started && !isPhone ? (
          <iframe
            src={embed.toString()}
            title={title}
            className="absolute inset-0 h-full w-full border-0"
            allow="fullscreen"
            allowFullScreen
          />
        ) : (
          <a
            href={protoUrl}
            target={isPhone ? '_blank' : undefined}
            rel="noopener noreferrer"
            onClick={(e) => {
              if (isPhone) return;
              e.preventDefault();
              setStarted(true);
            }}
            className="group absolute inset-0 flex flex-col items-center justify-end no-underline"
            aria-label={isPhone ? `${openLabel}: ${title}` : `${startLabel}: ${title}`}
          >
            <img
              src={cover}
              alt={coverAlt}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 m-auto h-[84%] w-[84%] object-contain transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <span
              className="relative mb-[var(--space-lg)] inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-[0.95rem] font-medium text-white shadow-lg"
              style={{ background: 'var(--color-accent-primary)' }}
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
                <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
              </svg>
              {isPhone ? openLabel : startLabel}
            </span>
          </a>
        )}
      </div>
      {!isPhone && (
        <a className="spine-open" href={protoUrl} target="_blank" rel="noopener noreferrer">
          {openLabel} ↗
        </a>
      )}
    </div>
  );
}
