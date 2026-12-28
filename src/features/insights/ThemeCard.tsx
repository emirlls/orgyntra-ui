import { Rosette } from '@/shared/ui/Rosette';
import type { Theme } from './insightApi';
import { sentimentFills, ThemeSubject } from './ThemeSubject';

type Shown = Pick<Theme, 'topic' | 'sentiment' | 'commentCount' | 'title' | 'summary'>;

/** What several people wrote, in a few words: a petal for each of them, then the summary. */
export const ThemeCard = ({ theme }: { theme: Shown }) => (
  <div className="flex h-full items-start gap-4 rounded-2xl bg-surface p-5 sm:gap-5">
    <Rosette count={theme.commentCount} fill={sentimentFills[theme.sentiment]} className="mt-0.5 size-14 sm:size-16" />
    <div className="min-w-0">
      <h3 className="text-lg leading-snug font-semibold break-words">{theme.title}</h3>
      <p className="mt-1.5 max-w-2xl break-words">{theme.summary}</p>
      <div className="mt-3"><ThemeSubject theme={theme} /></div>
    </div>
  </div>
);
