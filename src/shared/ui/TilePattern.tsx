const Columns = 8;
const Rows = 12;

/** Repeatable "random", so server, client and screenshots agree. */
const noise = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

const colors = ['#ffffff', '#23a6a8', '#ffffff', '#6f92dd'];

/**
 * Identical petals: one says nothing, together they make the pattern. It is what the product does with
 * answers, so it stands on the pages where people decide whether to trust it.
 */
export function TilePattern() {
  return (
    <svg viewBox={`0 0 ${Columns} ${Rows}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      {Array.from({ length: Columns * Rows }, (_, i) => {
        const x = i % Columns;
        const y = Math.floor(i / Columns);
        // Around every second corner four pieces make a flower.
        const to = x % 2 === 0 ? (y % 2 === 0 ? 0 : 270) : y % 2 === 0 ? 90 : 180;
        const block = Math.floor(x / 2) + Math.floor(y / 2);
        const accent = Math.floor(x / 2) === 2 && Math.floor(y / 2) === 1;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g
              className="tile"
              style={{ '--to': `${to}deg`, '--from': `${to + 90 * (1 + Math.floor(noise(i) * 3))}deg`, '--delay': `${noise(i + 99) * 0.5}s` } as React.CSSProperties}
            >
              <rect width="1" height="1" fill="none" />
              <path d="M0.98 0.98A0.94 0.94 0 0 1 0.04 0.04A0.94 0.94 0 0 1 0.98 0.98Z" fill={accent ? '#d9503f' : colors[block % colors.length]} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
