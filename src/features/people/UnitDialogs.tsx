import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { errorText } from '@/shared/api/errors';
import { Button } from '@/shared/ui/Button';
import { ConfirmDialog, Dialog, DialogActions } from '@/shared/ui/Dialog';
import { Input } from '@/shared/ui/Field';
import { FormError } from '@/shared/ui/states';
import { useDeleteUnit, useSaveUnit, type Unit, type UnitKind } from './peopleApi';

/** Names a new department or team, or renames one. */
export function UnitNameDialog({ kind, unit, onClose, onSaved }: { kind: UnitKind; unit?: Unit; onClose: () => void; onSaved?: (id: string) => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState(unit?.name ?? '');
  const save = useSaveUnit(kind);
  return (
    <Dialog title={t(unit ? `${kind}.renameTitle` : `${kind}.createTitle`)} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ id: unit?.id, name: name.trim() }, {
            onSuccess: (id) => {
              onClose();
              onSaved?.(id);
            },
          });
        }}
      >
        <Input label={t('common.name')} value={name} maxLength={80} autoFocus autoComplete="off" onChange={(event) => setName(event.target.value)} />
        <FormError error={save.error} />
        <DialogActions>
          <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" busy={save.isPending} disabled={name.trim() === ''}>{t(unit ? 'common.save' : `${kind}.create`)}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export function DeleteUnitDialog({ kind, unit, onClose, onDeleted }: { kind: UnitKind; unit: Unit; onClose: () => void; onDeleted?: () => void }) {
  const { t } = useTranslation();
  const remove = useDeleteUnit(kind);
  return (
    <ConfirmDialog
      title={t(`${kind}.deleteTitle`, { name: unit.name })}
      text={t(`${kind}.deleteText`)}
      action={t('common.delete')}
      busy={remove.isPending}
      onClose={onClose}
      onConfirm={() =>
        remove.mutate(unit.id, {
          onSuccess: () => {
            toast.success(t(`${kind}.deleted`));
            onClose();
            onDeleted?.();
          },
          onError: (error) => toast.error(errorText(error)),
        })
      }
    />
  );
}
