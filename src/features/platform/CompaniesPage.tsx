import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounced } from '@/features/people/useDebounced';
import { useNumbers } from '@/shared/i18n/numbers';
import { Button } from '@/shared/ui/Button';
import { controlClass } from '@/shared/ui/Field';
import { ErrorState, Loading, Message, PageHeader } from '@/shared/ui/states';
import { CompanyRow } from './CompanyRow';
import { OpenCompanyDialog } from './CompanyDialogs';
import { useCompanies, useUsage } from './platformApi';

export function CompaniesPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [opening, setOpening] = useState(false);
  const companies = useCompanies(useDebounced(search.trim()));
  const items = companies.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <>
      <PageHeader title={t('platform.title')} text={t('platform.text')}>
        <Button onClick={() => setOpening(true)}>{t('platform.open')}</Button>
      </PageHeader>
      <Usage />
      <input type="search" className={`${controlClass} mb-4 sm:max-w-sm`} aria-label={t('platform.search')} placeholder={t('platform.search')} value={search} onChange={(event) => setSearch(event.target.value)} />
      {companies.isPending ? (
        <Loading />
      ) : companies.isError ? (
        <ErrorState error={companies.error} onRetry={() => void companies.refetch()} />
      ) : items.length === 0 ? (
        <Message title={t(search ? 'platform.noMatchTitle' : 'platform.emptyTitle')} text={t(search ? 'platform.noMatchText' : 'platform.emptyText')} />
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface px-4 sm:px-5">
          {items.map((company) => <CompanyRow key={company.id} company={company} />)}
        </ul>
      )}
      {companies.hasNextPage && (
        <Button look="secondary" className="mt-4" busy={companies.isFetchingNextPage} onClick={() => void companies.fetchNextPage()}>{t('members.more')}</Button>
      )}
      {opening && <OpenCompanyDialog onClose={() => setOpening(false)} />}
    </>
  );
}

/** The sums of all companies. Left out when they cannot be read; the list below says what is wrong. */
function Usage() {
  const { t } = useTranslation();
  const { whole } = useNumbers();
  const { data } = useUsage();
  if (!data) return null;
  const numbers = [
    { label: t('platform.companies'), value: data.companyCount, note: data.suspendedCompanyCount > 0 ? t('platform.suspendedCount', { count: data.suspendedCompanyCount }) : undefined },
    { label: t('platform.members'), value: data.memberCount },
    { label: t('platform.surveys'), value: data.surveyCount },
    { label: t('platform.responses'), value: data.responseCount },
  ];
  return (
    <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
      {numbers.map(({ label, value, note }) => (
        <div key={label}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="font-display text-2xl font-semibold">{whole(value)}</dd>
          {note && <dd className="text-sm text-muted">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
