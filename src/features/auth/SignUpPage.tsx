import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import type { z } from 'zod';
import { useSession } from '@/shared/auth/session';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Field';
import { FormError } from '@/shared/ui/states';
import { isSignUpOpen, openCompany, signIn } from './authApi';
import { AuthLayout } from './AuthLayout';
import { signUpSchema } from './schemas';

export function SignUpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const status = useQuery({ queryKey: ['sign-up'], queryFn: isSignUpOpen });
  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { companyName: '', name: '', surname: '', email: '', password: '' },
  });
  const signUp = useMutation({
    mutationFn: async (input: z.infer<typeof signUpSchema>) => {
      const companyId = await openCompany(input);
      await signIn(input.email, input.password);
      useSession.getState().selectCompany(companyId);
    },
    onSuccess: () => navigate('/', { replace: true }),
  });
  const { errors } = form.formState;

  return (
    <AuthLayout title={t('auth.signUpTitle')} text={status.data === false ? t('auth.closed') : t('auth.signUpText')}>
      {status.data !== false && (
        <form noValidate className="space-y-5" onSubmit={form.handleSubmit((input) => signUp.mutate(input))}>
          <Input label={t('auth.companyName')} autoComplete="organization" error={errors.companyName && t(errors.companyName.message!)} {...form.register('companyName')} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label={t('auth.name')} autoComplete="given-name" error={errors.name && t(errors.name.message!)} {...form.register('name')} />
            <Input label={t('auth.surname')} autoComplete="family-name" error={errors.surname && t(errors.surname.message!)} {...form.register('surname')} />
          </div>
          <Input label={t('auth.email')} type="email" autoComplete="username" error={errors.email && t(errors.email.message!)} {...form.register('email')} />
          <Input label={t('auth.newPassword')} type="password" autoComplete="new-password" hint={t('auth.passwordHint')} error={errors.password && t(errors.password.message!)} {...form.register('password')} />
          <FormError error={signUp.error} />
          <Button type="submit" className="w-full" busy={signUp.isPending}>{t('auth.signUp')}</Button>
        </form>
      )}
      <p className="mt-8 text-muted">
        {t('auth.haveAccount')} <Link to="/login" className="font-semibold text-cobalt-700 underline underline-offset-4">{t('auth.login')}</Link>
      </p>
    </AuthLayout>
  );
}
