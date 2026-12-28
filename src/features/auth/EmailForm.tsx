import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Field';
import { FormError } from '@/shared/ui/states';
import { email } from './schemas';

const schema = z.object({ email });

/** Asks for the address a link is sent to. */
export function EmailForm({ initial, send, onSent }: { initial: string; send: (email: string) => Promise<unknown>; onSent: (email: string) => void }) {
  const { t } = useTranslation();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: initial } });
  const request = useMutation({ mutationFn: (input: z.infer<typeof schema>) => send(input.email), onSuccess: (_, input) => onSent(input.email) });
  const { errors } = form.formState;
  return (
    <form noValidate className="space-y-5" onSubmit={form.handleSubmit((input) => request.mutate(input))}>
      <Input label={t('auth.email')} type="email" autoComplete="username" error={errors.email && t(errors.email.message!)} {...form.register('email')} />
      <FormError error={request.error} />
      <Button type="submit" className="w-full" busy={request.isPending}>{t('auth.sendLink')}</Button>
    </form>
  );
}
