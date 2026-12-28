import type { CSSProperties } from 'react';
import { cx } from './cx';
import { noise } from './noise';
import { useSeen } from './useSeen';

/** More petals than this can no longer be told apart. */
const MostPetals = 24;

interface Props {
  /** One petal for each answer. */
  count: number;
  /** The colour, as a fill class. */
  fill: string;
  /** Petals fly in from all over the place instead of opening where they are. */
  gather?: boolean;
  className?: string;
}

/** Answers that say the same, drawn as one flower. The number is always written beside it. */
export function Rosette({ count, fill, gather, className }: Props) {
  const petals = Math.min(count, MostPetals);
  const width = Math.min(17, 150 / petals);
  return (
    <svg {...useSeen<SVGSVGElement>()} viewBox="-50 -50 100 100" className={cx('shrink-0 overflow-visible', className)} aria-hidden>
      {Array.from({ length: petals }, (_, i) => {
        const to = (360 / petals) * i;
        const place = {
          '--to': `${to}deg`,
          '--from': `${to + (gather ? 90 + noise(i + count) * 240 : -50)}deg`,
          '--x': `${(noise(i * 3 + count) - 0.5) * 420}px`,
          '--y': `${(noise(i * 7 + count) - 0.5) * 110}px`,
          '--delay': `${gather ? noise(i + 40) * 0.5 : i * 0.05}s`,
        } as CSSProperties;
        return <path key={i} d={`M0 -4C${-width} -18 ${-width} -34 0 -48C${width} -34 ${width} -18 0 -4Z`} className={cx(gather ? 'petal-gather' : 'petal', fill)} style={place} />;
      })}
    </svg>
  );
}
