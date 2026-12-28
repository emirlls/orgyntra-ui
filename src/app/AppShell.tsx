import { Building2, ChartColumn, ClipboardList, Home, Network, ScrollText, Settings2, UserRound, UsersRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMe } from '@/features/auth/meApi';
import { useCan, useCompany } from '@/features/company/companyApi';
import { useSession } from '@/shared/auth/session';
import { Permissions } from '@/shared/domain/permissions';
import { Shell } from './Shell';

/** Inside a company. */
export function AppShell() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const { data: company } = useCompany();
  const viewPeople = useCan(Permissions.viewPeople);
  const manageSurveys = useCan(Permissions.manageSurveys);
  const viewReports = useCan(Permissions.viewReports);
  const manageCompany = useCan(Permissions.manageCompany);
  const viewAuditLog = useCan(Permissions.viewAuditLog);

  const items = [
    { to: '/', icon: Home, label: t('nav.home'), end: true, show: true },
    { to: '/surveys', icon: ClipboardList, label: t('nav.surveys'), show: manageSurveys },
    { to: '/reports', icon: ChartColumn, label: t('nav.reports'), show: viewReports },
    { to: '/members', icon: UserRound, label: t('nav.members'), show: viewPeople },
    { to: '/teams', icon: UsersRound, label: t('nav.teams'), show: viewPeople },
    { to: '/departments', icon: Network, label: t('nav.departments'), show: viewPeople },
    { to: '/company', icon: Building2, label: t('nav.company'), show: manageCompany },
    { to: '/audit-log', icon: ScrollText, label: t('nav.auditLog'), show: viewAuditLog },
    { to: '/platform', icon: Settings2, label: t('nav.platform'), show: me?.isPlatformAdmin ?? false },
  ].filter((item) => item.show);

  return <Shell heading={<CompanyName name={company?.name} />} items={items} />;
}

/** A choice only for an account that works in more than one company. */
function CompanyName({ name }: { name?: string }) {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const companyId = useSession((s) => s.companyId);
  const selectCompany = useSession((s) => s.selectCompany);
  const open = me?.companies.filter((c) => !c.isSuspended) ?? [];
  if (open.length < 2) return <p className="truncate px-3 font-display text-lg font-semibold">{name}</p>;
  return (
    <select
      aria-label={t('nav.switchCompany')}
      className="w-full rounded-md border border-white/30 bg-cobalt-900 px-3 py-2 font-medium text-white"
      value={companyId ?? ''}
      onChange={(event) => selectCompany(event.target.value)}
    >
      {open.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  );
}
