import { useEffect } from 'react';
import { useI18n } from '../i18n/i18n';

export function ConfirmDialog({ message, onOk, onCancel }: { message: string; onOk: () => void; onCancel: () => void }) {
  const { t } = useI18n();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="dialog" aria-modal="true" aria-label={message}>
        <p className="dialog-message">{message}</p>
        <div className="dialog-actions">
          <button className="btn" onClick={onCancel}>
            {t('ctl.cancel')}
          </button>
          <button className="btn primary" autoFocus onClick={onOk}>
            {t('ctl.ok')}
          </button>
        </div>
      </div>
    </div>
  );
}
