import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { z } from 'zod';
import { statusOf } from '@/shared/api/errors';
import { Button, buttonClass } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Field';
import { FormError } from '@/shared/ui/states';
import { requestPasswordReset, resetPassword, signOut } from './authApi';
import { AuthLayout } from './AuthLayout';
import { CheckMail } from './CheckMail';
import { EmailForm } from './EmailForm';
import { passwordSchema } from './schemas';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  if (sent) return <CheckMail text={t('auth.resetSent', { email })} onBack={() => setSent(false)} />;
  return (
    <AuthLayout title={t('auth.forgotTitle')} text={t('auth.forgotText')}>
      <EmailForm
        initial={email}
        send={requestPasswordReset}
        onSent={(address) => {
          setEmail(address);
          setSent(true);
        }}
      />
      <p className="mt-8"><Link to="/login" className="font-semibold text-cobalt-700 underline underline-offset-4">{t('invite.goLogin')}</Link></p>
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const token = useLocation().hash.slice(1);
  const form = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema), defaultValues: { password: '' } });
  const reset = useMutation({
    mutationFn: async ({ password }: z.infer<typeof passwordSchema>) => {
      await resetPassword(token, password);
      await signOut();
    },
    onSuccess: () => {
      toast.success(t('auth.resetDone'));
      return navigate('/login', { replace: true });
    },
  });
  const { errors } = form.formState;
  const isUsed = statusOf(reset.error) === 410;

  if (token === '') {
    return (
      <AuthLayout title={t('auth.linkFailed')} text={t('auth.linkIncomplete')}>
        <Link to="/forgot-password" className={buttonClass('secondary')}>{t('auth.newLink')}</Link>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title={t('auth.resetTitle')} text={t('auth.resetText')}>
      <form noValidate className="space-y-5" onSubmit={form.handleSubmit((input) => reset.mutate(input))}>
        <Input label={t('auth.newPassword')} type="password" autoComplete="new-password" hint={t('auth.passwordHint')} error={errors.password && t(errors.password.message!)} {...form.register('password')} />
        <FormError error={reset.error} />
        {isUsed ? (
          <Link to="/forgot-password" className={buttonClass('secondary', 'w-full')}>{t('auth.newLink')}</Link>
        ) : (
          <Button type="submit" className="w-full" busy={reset.isPending}>{t('auth.reset')}</Button>
        )}
      </form>
    </AuthLayout>
  );
}
