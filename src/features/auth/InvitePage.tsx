import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { z } from 'zod';
import { queryClient } from '@/app/queryClient';
import { errorText } from '@/shared/api/errors';
import { useSession } from '@/shared/auth/session';
import { Button, buttonClass } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Field';
import { FormError, Loading } from '@/shared/ui/states';
import { acceptInvitation, invitationKey, previewInvitation, signIn, signOut, signUpWithInvitation, type Invitation } from './authApi';
import { AuthLayout } from './AuthLayout';
import { LoginForm } from './LoginForm';
import { meKey, useMe } from './meApi';
import { personSchema } from './schemas';

/** The token stands after the # of the link, which browsers do not send to any server. */
export function InvitePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const token = useLocation().hash.slice(1);
  const signedIn = useSession((s) => s.tokens !== null);
  const me = useMe();
  const invitation = useQuery({ queryKey: [invitationKey, token], queryFn: () => previewInvitation(token), enabled: token !== '', retry: false, staleTime: Infinity });

  const [entering, setEntering] = useState(false);

  /** Joins and goes in. Until then the page stands still: the invitation is used up and the account has changed. */
  const enter = async (join: () => Promise<string>) => {
    setEntering(true);
    try {
      const companyId = await join();
      await queryClient.invalidateQueries({ queryKey: meKey });
      useSession.getState().selectCompany(companyId);
      toast.success(t('invite.joined'));
      await navigate('/', { replace: true });
    } finally {
      setEntering(false);
    }
  };
  const accept = useMutation({ mutationFn: () => enter(() => acceptInvitation(token)) });

  if (token === '' || invitation.isError) {
    return (
      <AuthLayout title={t(token === '' ? 'invite.invalidTitle' : 'invite.failedTitle')} text={token === '' ? t('invite.invalidText') : errorText(invitation.error)}>
        <Link to="/login" className={buttonClass('secondary')}>{t('invite.goLogin')}</Link>
      </AuthLayout>
    );
  }
  if (!invitation.data || entering || (signedIn && me.isPending)) return <AuthLayout title=""><Loading /></AuthLayout>;

  const { companyName: company, email, hasAccount } = invitation.data;
  const title = t('invite.title', { company });
  const current = signedIn ? me.data?.email : undefined;

  if (current && current.toLowerCase() !== email.toLowerCase()) {
    return (
      <AuthLayout title={title} text={t('invite.otherText', { email, current })}>
        <Button onClick={() => void signOut()}>{t('invite.switch')}</Button>
      </AuthLayout>
    );
  }
  if (current) {
    return (
      <AuthLayout title={title} text={t('invite.readyText', { email })}>
        <div className="space-y-5">
          <FormError error={accept.error} />
          <Button className="w-full" busy={accept.isPending} onClick={() => accept.mutate()}>{t('invite.join')}</Button>
        </div>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title={title} text={t(hasAccount ? 'invite.existingText' : 'invite.newText', { email })}>
      {hasAccount ? (
        <LoginForm email={email} action={t('invite.login')} onSignedIn={() => enter(() => acceptInvitation(token))} />
      ) : (
        <NewAccountForm token={token} invitation={invitation.data} onSignedUp={enter} />
      )}
    </AuthLayout>
  );
}

function NewAccountForm({ token, invitation, onSignedUp }: { token: string; invitation: Invitation; onSignedUp: (join: () => Promise<string>) => Promise<void> }) {
  const { t } = useTranslation();
  const form = useForm<z.infer<typeof personSchema>>({ resolver: zodResolver(personSchema), defaultValues: { name: '', surname: '', password: '' } });
  const signUp = useMutation({
    mutationFn: async (person: z.infer<typeof personSchema>) => {
      const companyId = await signUpWithInvitation(token, person);
      await onSignedUp(async () => {
        await signIn(invitation.email, person.password);
        return companyId;
      });
    },
  });
  const { errors } = form.formState;
  return (
    <form noValidate className="space-y-5" onSubmit={form.handleSubmit((person) => signUp.mutate(person))}>
      {/* Lets password managers save the right account. */}
      <input type="email" autoComplete="username" value={invitation.email} readOnly hidden />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label={t('auth.name')} autoComplete="given-name" error={errors.name && t(errors.name.message!)} {...form.register('name')} />
        <Input label={t('auth.surname')} autoComplete="family-name" error={errors.surname && t(errors.surname.message!)} {...form.register('surname')} />
      </div>
      <Input label={t('auth.newPassword')} type="password" autoComplete="new-password" hint={t('auth.passwordHint')} error={errors.password && t(errors.password.message!)} {...form.register('password')} />
      <FormError error={signUp.error} />
      <Button type="submit" className="w-full" busy={signUp.isPending}>{t('invite.signUp')}</Button>
    </form>
  );
}
