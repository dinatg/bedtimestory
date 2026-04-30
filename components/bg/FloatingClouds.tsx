export function FloatingClouds() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Sky gradient wash */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky/40 via-cream to-lavender/40" />

      {/* Clouds */}
      <Cloud className="drift-slow absolute top-[12%] opacity-70" scale={1} />
      <Cloud className="drift-mid absolute top-[28%] opacity-60" scale={1.4} />
      <Cloud className="drift-fast absolute top-[55%] opacity-50" scale={0.9} />
      <Cloud className="drift-slow absolute top-[72%] opacity-65" scale={1.1} />

      {/* Twinkling stars */}
      {STARS.map((s, i) => (
        <span
          key={i}
          className="twinkle absolute block rounded-full bg-peach-deep"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            opacity: 0.6,
          }}
        />
      ))}
    </div>
  );
}

function Cloud({
  className,
  scale = 1,
}: {
  className?: string;
  scale?: number;
}) {
  return (
    <svg
      className={className}
      width={180 * scale}
      height={90 * scale}
      viewBox="0 0 180 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="60" cy="55" rx="38" ry="28" fill="white" />
      <ellipse cx="100" cy="42" rx="44" ry="32" fill="white" />
      <ellipse cx="135" cy="58" rx="32" ry="24" fill="white" />
      <ellipse cx="90" cy="62" rx="50" ry="22" fill="white" />
    </svg>
  );
}

const STARS = [
  { top: "8%", left: "12%", size: 8, delay: 0 },
  { top: "18%", left: "78%", size: 10, delay: 0.6 },
  { top: "34%", left: "25%", size: 6, delay: 1.1 },
  { top: "44%", left: "88%", size: 9, delay: 1.7 },
  { top: "62%", left: "8%", size: 7, delay: 2.2 },
  { top: "78%", left: "62%", size: 11, delay: 0.4 },
  { top: "86%", left: "32%", size: 6, delay: 1.4 },
  { top: "22%", left: "48%", size: 5, delay: 2.5 },
];
