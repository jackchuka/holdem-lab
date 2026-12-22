import { useCallback, useEffect, useState } from 'react';
import { useChime, useWakeLock } from '../alerts';
import { elapsedAt, positionAt, type ClockState } from '../clock';
import { useI18n } from '../i18n/i18n';
import { decodeShare } from '../share';
import { useNow } from '../useNow';
import { ClockFace } from './ClockFace';
import { Sheet } from './Sheet';
import { StructureList } from './StructureList';

type Loaded = { state: ClockState; readAt: string } | 'error';

const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

export function Participant({ token, now, sound = true }: { token: string; now?: number; sound?: boolean }) {
  const { t } = useI18n();
  const tick = useNow();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [showList, setShowList] = useState(false);
  const closeList = useCallback(() => setShowList(false), []);
  const at = now ?? tick;
  const index = loaded && loaded !== 'error' ? positionAt(loaded.state.structure, elapsedAt(loaded.state, at)).index : -1;
  const chime = useChime(index, sound);
  useWakeLock(true);

  useEffect(() => {
    let live = true;
    setLoaded(null);
    decodeShare(token).then(
      (state) => live && setLoaded({ state, readAt: hhmm(new Date()) }),
      () => live && setLoaded('error'),
    );
    return () => {
      live = false;
    };
  }, [token]);

  if (loaded === null) return null;
  if (loaded === 'error') return <p className="participant-error">{t('participant.rescan')}</p>;
  return (
    <div className="participant">
      <ClockFace clock={loaded.state} now={at} size="phone" />
      <div className="participant-note">
        <div>
          {t('participant.revision', { n: loaded.state.revision })} · {t('participant.readAt', { time: loaded.readAt })}
        </div>
        <div>{t('participant.rescanHint')}</div>
        <button className="btn" onClick={() => setShowList(true)}>
          {t('ctl.structure')}
        </button>
        {sound && !unlocked && (
          <button
            className="btn"
            onClick={() => {
              chime.unlock();
              setUnlocked(true);
            }}
          >
            {t('sound.enable')}
          </button>
        )}
      </div>
      {showList && (
        <Sheet label={t('ctl.structure')} onClose={closeList}>
          <StructureList clock={loaded.state} now={at} />
        </Sheet>
      )}
    </div>
  );
}
