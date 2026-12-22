import { useCallback, useEffect, useState } from 'react';
import { useChime, useWakeLock } from '../alerts';
import {
  elapsedAt,
  extendBreak,
  jump,
  nextTime,
  pause,
  positionAt,
  resume,
  schedule,
  startNow,
  startsAt,
  type ClockState,
} from '../clock';
import { useI18n } from '../i18n/i18n';
import type { Players } from '../players';
import { encodeShare, shareUrl } from '../share';
import { useNow } from '../useNow';
import { ClockFace } from './ClockFace';
import { ConfirmDialog } from './ConfirmDialog';
import { PlayersPanel } from './PlayersPanel';
import { QrPanel } from './QrPanel';
import { Sheet } from './Sheet';
import { StructureList } from './StructureList';

type Pending = 'prev' | 'next' | 'reset';

const IGNORED_TARGET = 'input, textarea, select, [contenteditable]';
const dialogOpen = () => document.querySelector('[role="dialog"]') !== null;
const ignoreTarget = (t: EventTarget | null) => t instanceof Element && t.closest(IGNORED_TARGET) !== null;

export function Organizer({
  clock,
  players,
  sound,
  onClock,
  onPlayers,
  onReset,
}: {
  clock: ClockState;
  players: Players;
  sound: boolean;
  onClock: (c: ClockState) => void;
  onPlayers: (p: Players) => void;
  onReset: () => void;
}) {
  const { t } = useI18n();
  const now = useNow();
  const [shared, setShared] = useState<{ url: string; revision: number } | 'error' | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [menu, setMenu] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [showList, setShowList] = useState(false);
  const closeList = useCallback(() => setShowList(false), []);
  const [display, setDisplay] = useState(false);
  const [startTime, setStartTime] = useState('');

  const pos = positionAt(clock.structure, elapsedAt(clock, now));
  const onBreak = pos.item.type === 'break';
  const scheduledAt = startsAt(clock, now);
  const started = clock.running || clock.elapsedMs > 0;
  const chime = useChime(pos.index, sound);
  useWakeLock(clock.running);

  useEffect(() => {
    let live = true;
    const base = new URL(import.meta.env.BASE_URL, location.origin).href;
    encodeShare(clock, players).then(
      (token) => live && setShared({ url: shareUrl(base, token), revision: clock.revision }),
      () => live && setShared('error'),
    );
    return () => {
      live = false;
    };
  }, [clock, players]);

  const toggle = useCallback(() => {
    chime.unlock();
    const at = Date.now();
    if (startsAt(clock, at) !== null) onClock(startNow(clock, at));
    else onClock(clock.running ? pause(clock, at) : resume(clock, at));
  }, [clock, onClock, chime.unlock]);

  const confirmed = () => {
    const what = pending;
    setPending(null);
    setMenu(false);
    if (what === 'reset') onReset();
    else if (what) onClock(jump(clock, Date.now(), what === 'next' ? 1 : -1));
  };

  const enterDisplay = () => {
    setDisplay(true);
    document.documentElement.requestFullscreen?.()?.catch(() => {});
  };
  const exitDisplay = useCallback(() => {
    setDisplay(false);
    if (document.fullscreenElement) document.exitFullscreen?.()?.catch(() => {});
  }, []);

  useEffect(() => {
    if (!display) return;
    const onChange = () => {
      if (!document.fullscreenElement) setDisplay(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [display]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (dialogOpen() || ignoreTarget(e.target)) return;
      if (e.key === 'Escape') {
        if (display) exitDisplay();
        setShowQr(false);
      }
      else if (e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) toggle();
      } else if (display) return;
      else if (e.key === 'ArrowLeft') setPending('prev');
      else if (e.key === 'ArrowRight') setPending('next');
    };
    // Firefox activates a focused button on keyup, so swallow it as well to avoid a second toggle.
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' && !dialogOpen() && !ignoreTarget(e.target)) e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [display, toggle, exitDisplay]);

  if (display) {
    return (
      <div className="display" onClick={exitDisplay}>
        <button
          className="display-close btn"
          onClick={(e) => {
            e.stopPropagation();
            exitDisplay();
          }}
        >
          {t('ctl.exitDisplay')}
        </button>
        <ClockFace clock={clock} now={now} size="wall" players={players} />
      </div>
    );
  }

  const mainLabel =
    scheduledAt !== null ? t('ctl.startNow') : clock.running ? t('ctl.pause') : started ? t('ctl.resume') : t('ctl.start');
  const scheduleAt = () => {
    const at = nextTime(startTime, Date.now());
    if (at !== null) onClock(schedule(clock, Date.now(), at));
  };
  return (
    <div className="organizer">
      <div className="org-clock">
        <ClockFace clock={clock} now={now} size="phone" />
      </div>
      <div className="org-side">
        <div className="controls">
          <button
            className="btn"
            title={t('ctl.prev')}
            aria-label={t('ctl.prev')}
            onClick={() => {
              chime.unlock();
              setPending('prev');
            }}
          >
            ⏮
          </button>
          <button className="btn primary main-toggle" onClick={toggle}>
            {mainLabel}
          </button>
          <button
            className="btn"
            title={t('ctl.next')}
            aria-label={t('ctl.next')}
            onClick={() => {
              chime.unlock();
              setPending('next');
            }}
          >
            ⏭
          </button>
        </div>
        {!started && (
          <div className="controls schedule">
            <label className="schedule-label">
              {t('ctl.startTime')}
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </label>
            <button className="btn" disabled={nextTime(startTime, now) === null} onClick={scheduleAt}>
              {t('ctl.schedule')}
            </button>
          </div>
        )}
        {scheduledAt !== null && (
          <div className="controls">
            <button className="btn" onClick={() => onClock(pause(clock, Date.now()))}>
              {t('ctl.cancelSchedule')}
            </button>
          </div>
        )}
        {onBreak && (
          <div className="controls">
            <button className="btn" onClick={() => onClock(extendBreak(clock, Date.now(), 1))}>
              {t('ctl.plus1')}
            </button>
            <button className="btn" onClick={() => onClock(extendBreak(clock, Date.now(), 5))}>
              {t('ctl.plus5')}
            </button>
          </div>
        )}
        <PlayersPanel players={players} startingStack={clock.structure.startingStack} onChange={onPlayers} />
        <div className="controls secondary">
          <button className="btn qr-open" onClick={() => setShowQr(true)}>
            {t('ctl.qr')}
          </button>
          <button className="btn" onClick={() => setShowList(true)}>
            {t('ctl.structure')}
          </button>
          <button className="btn" onClick={enterDisplay}>
            {t('ctl.display')}
          </button>
          <button className="btn" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {t('ctl.menu')}
          </button>
        </div>
        {menu && (
          <div className="controls">
            <button className="btn danger" onClick={() => setPending('reset')}>
              {t('ctl.reset')}
            </button>
          </div>
        )}
        <div className="qr-inline">
          {shared === 'error' ? (
            <div className="qr-warn">{t('qr.error')}</div>
          ) : (
            shared && <QrPanel url={shared.url} revision={shared.revision} fullscreen={false} />
          )}
        </div>
      </div>
      {showQr && shared && (
        <div className="qr-overlay">
          {shared === 'error' ? (
            <div className="qr">
              <div className="qr-warn">{t('qr.error')}</div>
              <button className="btn primary" onClick={() => setShowQr(false)}>
                {t('qr.close')}
              </button>
            </div>
          ) : (
            <QrPanel url={shared.url} revision={shared.revision} fullscreen onClose={() => setShowQr(false)} />
          )}
        </div>
      )}
      {showList && (
        <Sheet label={t('ctl.structure')} onClose={closeList}>
          <StructureList clock={clock} now={now} />
        </Sheet>
      )}
      {pending && (
        <ConfirmDialog message={t(`confirm.${pending}`)} onOk={confirmed} onCancel={() => setPending(null)} />
      )}
    </div>
  );
}
