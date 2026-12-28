import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCan } from '@/features/company/companyApi';
import { Permissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { ErrorState, Loading, Message, PageHeader } from '@/shared/ui/states';
import { useUnits, type Unit } from './peopleApi';
import { DeleteUnitDialog, UnitNameDialog } from './UnitDialogs';

export function DepartmentsPage() {
  const { t } = useTranslation();
  const manage = useCan(Permissions.managePeople);
  const departments = useUnits('departments');
  const [naming, setNaming] = useState<{ unit?: Unit }>();
  const [deleting, setDeleting] = useState<Unit>();
  const create = manage && <Button onClick={() => setNaming({})}>{t('departments.create')}</Button>;

  return (
    <>
      <PageHeader title={t('departments.title')} text={t('departments.text')}>{departments.data?.length ? create : null}</PageHeader>
      {departments.isPending ? (
        <Loading />
      ) : departments.isError ? (
        <ErrorState error={departments.error} onRetry={() => void departments.refetch()} />
      ) : departments.data.length === 0 ? (
        <Message title={t('departments.emptyTitle')} text={t('departments.emptyText')}>{create}</Message>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface px-4 sm:px-5">
          {departments.data.map((unit) => (
            <li key={unit.id} className="flex items-center gap-2 py-2.5">
              <span className="min-w-0 flex-1 truncate font-medium">{unit.name}</span>
              <span className="px-2 text-muted">{t('members.count', { count: unit.memberCount })}</span>
              {manage && (
                <>
                  <Button look="quiet" className="px-3" aria-label={t('departments.renameOf', { name: unit.name })} onClick={() => setNaming({ unit })}><Pencil className="size-5" aria-hidden /></Button>
                  <Button look="quiet" className="px-3" aria-label={t('departments.deleteOf', { name: unit.name })} onClick={() => setDeleting(unit)}><Trash2 className="size-5" aria-hidden /></Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {naming && <UnitNameDialog kind="departments" unit={naming.unit} onClose={() => setNaming(undefined)} />}
      {deleting && <DeleteUnitDialog kind="departments" unit={deleting} onClose={() => setDeleting(undefined)} />}
    </>
  );
}
