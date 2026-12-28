import type { ReactNode } from 'react';
import { TilePattern } from './TilePattern';

/** The head of a page that people arrive at, not of every page. */
export const Banner = ({ title, children }: { title: string; children?: ReactNode }) => (
  <header className="relative overflow-hidden rounded-2xl bg-cobalt-900 text-white">
    <div className="absolute inset-y-0 right-0 hidden w-[34%] sm:block"><TilePattern /></div>
    <div className="relative p-6 sm:w-[66%] sm:p-9">
      <h1 className="text-3xl leading-tight font-semibold break-words sm:text-4xl">{title}</h1>
      {children}
    </div>
  </header>
);
