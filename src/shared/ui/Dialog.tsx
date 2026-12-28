import * as Radix from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';

interface Props {
  title: string;
  text?: string;
  onClose: () => void;
  children: ReactNode;
}

/** Shown as long as it is rendered. */
export function Dialog({ title, text, onClose, children }: Props) {
  const { t } = useTranslation();
  return (
    <Radix.Root open onOpenChange={(open) => !open && onClose()}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-40 bg-cobalt-900/45" />
        <Radix.Content
          {...(text ? {} : { 'aria-describedby': undefined })}
          className="appear fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-white p-6 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[30rem] sm:-translate-1/2 sm:rounded-2xl"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Radix.Title className="text-xl font-semibold">{title}</Radix.Title>
              {text && <Radix.Description className="mt-1.5 text-muted">{text}</Radix.Description>}
            </div>
            <Radix.Close className="-mt-1 -mr-2 rounded-md p-2 text-muted hover:bg-glaze" aria-label={t('common.close')}>
              <X className="size-5" aria-hidden />
            </Radix.Close>
          </div>
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}

interface ConfirmProps {
  title: string;
  text: string;
  action: string;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ title, text, action, busy, onConfirm, onClose }: ConfirmProps) {
  const { t } = useTranslation();
  return (
    <Dialog title={title} text={text} onClose={onClose}>
      <DialogActions>
        <Button look="secondary" onClick={onClose}>{t('common.cancel')}</Button>
        <Button look="danger" busy={busy} onClick={onConfirm}>{action}</Button>
      </DialogActions>
    </Dialog>
  );
}

export const DialogActions = ({ children }: { children: ReactNode }) => <div className="mt-6 flex justify-end gap-3">{children}</div>;
