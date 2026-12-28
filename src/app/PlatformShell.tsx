import { ArrowLeft, Building2, ScrollText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMe } from '@/features/auth/meApi';
import { Shell } from './Shell';

/** For the platform administrator, outside of every company. */
export function PlatformShell() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const items = [
    { to: '/platform', icon: Building2, label: t('nav.companies'), end: true },
    { to: '/platform/audit-log', icon: ScrollText, label: t('nav.auditLog') },
    ...(me?.companies.some((c) => !c.isSuspended) ? [{ to: '/', icon: ArrowLeft, label: t('nav.backToCompany'), end: true }] : []),
  ];
  return <Shell heading={<p className="px-3 font-display text-lg font-semibold">{t('nav.platform')}</p>} items={items} />;
}
