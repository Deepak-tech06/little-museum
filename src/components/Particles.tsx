interface ParticlesProps {
  count?: number;
  className?: string;
}

export function Particles({ count = 12, className = '' }: ParticlesProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {Array.from({ length: count }).map((_, index) => {
        const left = `${(index * 37 + 11) % 94}%`;
        const top = `${(index * 53 + 7) % 88}%`;
        const size = 6 + (index % 3) * 4;
        return (
          <span
            key={index}
            className="absolute rounded-full bg-rose/15"
            style={{
              left,
              top,
              width: size,
              height: size,
            }}
          />
        );
      })}
    </div>
  );
}
