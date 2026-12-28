import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { z } from 'zod';
import { errorText, statusOf } from '@/shared/api/errors';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Field';
import { FormError } from '@/shared/ui/states';
import { signIn } from './authApi';
import { loginSchema } from './schemas';

/** @param email Fixed by an invitation; otherwise the person types it. */
export function LoginForm({ email, action, onSignedIn }: { email?: string; action: string; onSignedIn: () => Promise<void> | void }) {
  const { t } = useTranslation();
  const form = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema), defaultValues: { email: email ?? '', password: '' } });
  const login = useMutation({
    mutationFn: async (input: z.infer<typeof loginSchema>) => {
      await signIn(input.email, input.password);
      await onSignedIn();
    },
  });
  const { errors } = form.formState;
  const isWrong = statusOf(login.error) === 400;

  return (
    <form noValidate className="space-y-5" onSubmit={form.handleSubmit((input) => login.mutate(input))}>
      <Input label={t('auth.email')} type="email" autoComplete="username" readOnly={!!email} error={errors.email && t(errors.email.message!)} {...form.register('email')} />
      <Input label={t('auth.password')} type="password" autoComplete="current-password" error={errors.password && t(errors.password.message!)} {...form.register('password')} />
      <FormError error={login.error && (isWrong ? t('auth.wrong') : errorText(login.error))} />
      <Button type="submit" className="w-full" busy={login.isPending}>{action}</Button>
    </form>
  );
}
