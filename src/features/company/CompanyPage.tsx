import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Field';
import { FormError, PageHeader } from '@/shared/ui/states';
import { useCompany, useRenameCompany } from './companyApi';

export function CompanyPage() {
  const { t } = useTranslation();
  const { data } = useCompany();
  const [typed, setTyped] = useState<string>();
  const rename = useRenameCompany();
  const name = typed ?? data?.name ?? '';
  const clean = name.trim();

  return (
    <>
      <PageHeader title={t('company.title')} text={t('company.text')} />
      <form
        className="max-w-md space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          rename.mutate(clean, {
            onSuccess: () => {
              setTyped(undefined);
              toast.success(t('common.saved'));
            },
          });
        }}
      >
        <Input label={t('auth.companyName')} value={name} maxLength={64} onChange={(event) => setTyped(event.target.value)} />
        <FormError error={rename.error} />
        <Button type="submit" busy={rename.isPending} disabled={clean.length < 2 || clean === data?.name}>{t('common.save')}</Button>
      </form>
    </>
  );
}
