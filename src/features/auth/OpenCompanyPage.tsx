import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import type { z } from 'zod';
import { errorText } from '@/shared/api/errors';
import { useSession } from '@/shared/auth/session';
import { Button, buttonClass } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Field';
import { FormError, Loading } from '@/shared/ui/states';
import { linkKey, openCompany, previewSignUp, signIn } from './authApi';
import { AuthLayout } from './AuthLayout';
import { companySchema } from './schemas';

/** Reached from the mail that proves the address; its token stands after the #. */
export function OpenCompanyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const token = useLocation().hash.slice(1);
  const link = useQuery({ queryKey: [linkKey, 'open-company', token], queryFn: () => previewSignUp(token), enabled: token !== '', retry: false, staleTime: Infinity });
  const form = useForm<z.infer<typeof companySchema>>({
    resolver: zodResolver(companySchema),
    defaultValues: { companyName: '', name: '', surname: '', password: '' },
  });
  const open = useMutation({
    mutationFn: async (input: z.infer<typeof companySchema>) => {
      const { companyId, email } = await openCompany(token, input);
      await signIn(email, input.password);
      useSession.getState().selectCompany(companyId);
    },
    onSuccess: () => navigate('/', { replace: true }),
  });
  const { errors } = form.formState;

  if (token === '' || link.isError) {
    return (
      <AuthLayout title={t('auth.linkFailed')} text={token === '' ? t('auth.linkIncomplete') : errorText(link.error)}>
        <Link to="/sign-up" className={buttonClass('secondary')}>{t('auth.newLink')}</Link>
      </AuthLayout>
    );
  }
  if (!link.data) return <AuthLayout title=""><Loading /></AuthLayout>;

  return (
    <AuthLayout title={t('auth.signUpTitle')} text={t('auth.confirmed', { email: link.data })}>
      <form noValidate className="space-y-5" onSubmit={form.handleSubmit((input) => open.mutate(input))}>
        {/* Lets password managers save the right account. */}
        <input type="email" autoComplete="username" value={link.data} readOnly hidden />
        <Input label={t('auth.companyName')} autoComplete="organization" error={errors.companyName && t(errors.companyName.message!)} {...form.register('companyName')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label={t('auth.name')} autoComplete="given-name" error={errors.name && t(errors.name.message!)} {...form.register('name')} />
          <Input label={t('auth.surname')} autoComplete="family-name" error={errors.surname && t(errors.surname.message!)} {...form.register('surname')} />
        </div>
        <Input label={t('auth.newPassword')} type="password" autoComplete="new-password" hint={t('auth.passwordHint')} error={errors.password && t(errors.password.message!)} {...form.register('password')} />
        <FormError error={open.error} />
        <Button type="submit" className="w-full" busy={open.isPending}>{t('auth.signUp')}</Button>
      </form>
    </AuthLayout>
  );
}
