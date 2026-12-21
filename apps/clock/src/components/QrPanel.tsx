import { useEffect, useState } from 'react';
import { renderSVG } from 'uqr';
import { useI18n } from '../i18n/i18n';
import { URL_WARN_LENGTH } from '../share';

export function QrPanel({
  url,
  revision,
  fullscreen,
  onClose,
}: {
  url: string;
  revision: number;
  fullscreen: boolean;
  onClose?: () => void;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    setCopied(false);
    setFallback(false);
  }, [url]);
  const copy = () => {
    const write = navigator.clipboard?.writeText;
    if (!write) {
      setFallback(true);
      return;
    }
    navigator.clipboard.writeText(url).then(
      () => {
        setFallback(false);
        setCopied(true);
      },
      () => setFallback(true),
    );
  };
  return (
    <div className={fullscreen ? 'qr qr-full' : 'qr'}>
      <div className="qr-revision">{t('qr.revision', { n: revision })}</div>
      <div
        className="qr-code"
        data-testid={fullscreen ? 'qr-full' : 'qr'}
        data-url={url}
        dangerouslySetInnerHTML={{ __html: renderSVG(url, { ecc: 'L', border: 2 }) }}
      />
      <div className="muted">{t('qr.hint')}</div>
      {url.length > URL_WARN_LENGTH && <div className="qr-warn">{t('qr.warn')}</div>}
      <div className="qr-actions">
        <button className="btn" onClick={copy}>
          {copied ? t('qr.copied') : t('qr.copy')}
        </button>
        {fullscreen && onClose && (
          <button className="btn primary" onClick={onClose}>
            {t('qr.close')}
          </button>
        )}
      </div>
      {fallback && (
        <textarea
          className="setup-text qr-fallback"
          aria-label={t('setup.copyFallback')}
          readOnly
          value={url}
          autoFocus
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}
