import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fullName } from '@/shared/domain/people';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Field';
import { ErrorState, Loading } from '@/shared/ui/states';
import { useMembers, type Member } from './peopleApi';
import { useDebounced } from './useDebounced';

interface Props {
  chosen: string[];
  onChange: (chosen: string[]) => void;
  /** Leaves out those who are in already. */
  isIn: (member: Member) => boolean;
}

export function MemberPicker({ chosen, onChange, isIn }: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const members = useMembers({ filter: useDebounced(search.trim()) || undefined });
  const candidates = members.data?.pages.flatMap((page) => page.items).filter((member) => !isIn(member));

  return (
    <>
      <Input label={t('members.search')} type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      <div className="mt-4 h-64 overflow-y-auto border-y border-line">
        {members.isError ? (
          <ErrorState error={members.error} onRetry={() => void members.refetch()} />
        ) : !candidates ? (
          <div className="py-4"><Loading /></div>
        ) : candidates.length === 0 && !members.hasNextPage ? (
          <p className="py-8 text-center text-muted">{t('teams.noMatch')}</p>
        ) : (
          <ul>
            {candidates.map((member) => (
              <li key={member.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded px-2 py-2.5 hover:bg-cobalt-50">
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 accent-cobalt-700"
                    checked={chosen.includes(member.id)}
                    onChange={(event) => onChange(event.target.checked ? [...chosen, member.id] : chosen.filter((id) => id !== member.id))}
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{fullName(member)}</span>
                    <span className="block truncate text-sm text-muted">{member.email}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
        {members.hasNextPage && (
          <Button look="quiet" className="w-full" busy={members.isFetchingNextPage} onClick={() => void members.fetchNextPage()}>{t('members.more')}</Button>
        )}
      </div>
    </>
  );
}
