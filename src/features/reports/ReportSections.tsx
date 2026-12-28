import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/ui/cx';

export interface ReportSection {
  id: string;
  /** Its short name among the links. */
  label: string;
  title: string;
  text?: string;
  /** Set apart from what is only counted. */
  highlighted?: boolean;
  content: ReactNode;
}

/** The parts of a report below each other, with links to them that stay in sight. */
export function ReportSections({ sections }: { sections: ReportSection[] }) {
  const { t } = useTranslation();
  const current = useCurrent(sections.map((section) => section.id).join(' '));
  return (
    <>
      <nav data-jump aria-label={t('reports.sections')} className="sticky top-0 z-20 -mx-4 mt-6 overflow-x-auto border-b border-line bg-glaze/95 px-4 backdrop-blur sm:-mx-8 sm:px-8">
        <ul className="flex gap-6">
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={current === id ? 'location' : undefined}
                className={cx('block border-b-3 py-3.5 font-semibold whitespace-nowrap transition-colors', current === id ? 'border-cobalt-700 text-cobalt-900' : 'border-transparent text-muted hover:text-ink')}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {sections.map(({ id, title, text, highlighted, content }) => (
        <section key={id} id={id} className={cx('scroll-mt-20', highlighted ? 'mt-12 rounded-2xl bg-cobalt-100 p-5 sm:p-8' : 'mt-10')}>
          <h2 className="text-2xl font-semibold">{title}</h2>
          {text && <p className={cx('mt-1 max-w-2xl', highlighted ? 'text-ink/80' : 'text-muted')}>{text}</p>}
          {content && <div className="mt-5">{content}</div>}
        </section>
      ))}
    </>
  );
}

/** The section that is being read: the last one that has reached the upper part of the window. */
function useCurrent(ids: string) {
  const [current, setCurrent] = useState(ids.split(' ')[0]);
  useEffect(() => {
    const all = ids.split(' ');
    const update = () => {
      const reached = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.3;
      setCurrent(all.findLast(reached) ?? all[0]);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [ids]);
  return current;
}
