import { useState } from 'react';

interface PhotoFrameProps {
  src: string;
  title: string;
  index?: number;
  className?: string;
}

const FALLBACK_GRADIENTS = [
  'from-blush via-cream to-parchment',
  'from-parchment via-blush to-cream',
  'from-cream via-blush to-rose/20',
  'from-blush via-parchment to-gold/20',
];

export function PhotoFrame({
  src,
  title,
  index = 0,
  className = '',
}: PhotoFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const gradient = FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length];
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${gradient} p-4 text-center text-ink/75 ${className}`}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="#E5466F"
          opacity="0.78"
          aria-hidden="true"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <span className="mt-2 font-body text-xs leading-snug">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
