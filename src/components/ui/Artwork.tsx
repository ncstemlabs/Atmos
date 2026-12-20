import type { CSSProperties } from 'react';
import { cn } from '../../lib/utils';
import { LogoMark } from './Logo';

interface CustomArtworkProps {
  accent: [string, string];
  className?: string;
}

export function CustomArtwork({ accent, className }: CustomArtworkProps) {
  return (
    <div
      className={cn('custom-art', className)}
      style={{ '--art-a': accent[0], '--art-b': accent[1] } as CSSProperties}
      aria-hidden="true"
    >
      <span className="custom-art-glow custom-art-glow-a" />
      <span className="custom-art-glow custom-art-glow-b" />
      <svg
        className="custom-art-rings"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="312" cy="248" r="58" />
        <circle cx="312" cy="248" r="104" />
        <circle cx="312" cy="248" r="158" />
        <circle cx="312" cy="248" r="222" />
        <circle cx="312" cy="248" r="296" />
        <path d="M-20 190 C 68 140, 148 238, 236 184 S 372 148, 440 182" />
        <path d="M-20 218 C 68 168, 148 266, 236 212 S 372 176, 440 210" />
      </svg>
      <span className="custom-art-mark">
        <LogoMark size={22} />
      </span>
    </div>
  );
}

interface ArtworkProps {
  art: string;
  accent: [string, string];
  sizes?: string;
  eager?: boolean;
  className?: string;
}

export function Artwork({
  art,
  accent,
  sizes = '(max-width: 640px) 92vw, 420px',
  eager = false,
  className,
}: ArtworkProps) {
  const base = import.meta.env.BASE_URL;

  if (art === 'custom') {
    return <CustomArtwork accent={accent} className={className} />;
  }

  return (
    <img
      className={cn('art-img', className)}
      src={`${base}artwork/${art}.webp`}
      srcSet={`${base}artwork/${art}-640.webp 640w, ${base}artwork/${art}.webp 1280w`}
      sizes={sizes}
      width={1280}
      height={692}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
    />
  );
}
