import { useEffect, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { useBlocker } from 'react-router';
import { ConfirmDialog } from './Dialog';

/** Asks before unsaved changes are left behind. `released` lets a navigation of the page's own through. */
export function LeaveGuard({ dirty, released }: { dirty: boolean; released?: RefObject<boolean> }) {
  const { t } = useTranslation();
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !released?.current && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  return blocker.state === 'blocked' ? (
    <ConfirmDialog title={t('leave.title')} text={t('leave.text')} action={t('leave.action')} busy={false} onClose={blocker.reset} onConfirm={blocker.proceed} />
  ) : null;
}
