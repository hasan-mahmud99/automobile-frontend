function hashSeed(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

interface BarcodePatternProps {
  value: string;
  className?: string;
}

export default function BarcodePattern({ value, className = "" }: BarcodePatternProps) {
  const seed = hashSeed(value);
  const barCount = 34;
  let cursor = 0;
  const bars: { x: number; width: number }[] = [];

  for (let i = 0; i < barCount; i += 1) {
    const pseudo = (seed * (i + 7)) % 97;
    const width = 1 + (pseudo % 3);
    bars.push({ x: cursor, width });
    cursor += width + 1;
  }

  return (
    <svg
      viewBox={`0 0 ${cursor} 40`}
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars.map((bar, index) => (
        <rect key={index} x={bar.x} y={0} width={bar.width} height={40} fill="currentColor" />
      ))}
    </svg>
  );
}
