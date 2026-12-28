import { useTranslation } from 'react-i18next';
import { useNumbers } from '@/shared/i18n/numbers';
import type { Report } from './reportApi';

export function DepartmentTable({ departments: { groups, topics } }: { departments: NonNullable<Report['departments']> }) {
  const { t } = useTranslation();
  const { score } = useNumbers();
  return (
    <div className="overflow-x-auto" role="region" aria-label={t('reports.departments')} tabIndex={0}>
      <table className="w-full text-left">
        <thead className="border-b border-line align-bottom">
          <tr>
            <th scope="col" className="min-w-40 py-2 pr-4 text-sm font-medium text-muted">{t('surveys.topic')}</th>
            {groups.map(({ name, responseCount }) => (
              <th key={name ?? ''} scope="col" className="min-w-28 py-2 pl-4 text-right font-semibold">
                {name ?? t('reports.otherDepartments')}
                <span className="block text-sm font-normal text-muted">{t('reports.people', { count: responseCount })}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {topics.map(({ topic, averages }) => (
            <tr key={topic}>
              <th scope="row" className="py-2.5 pr-4 font-medium">{t(`surveys.topics.${topic}`)}</th>
              {averages.map((average, index) => <td key={index} className="py-2.5 pl-4 text-right tabular-nums">{score(average)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
