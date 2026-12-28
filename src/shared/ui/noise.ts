/** Repeatable "random", so every visit and every screenshot shows the same picture. */
export const noise = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
