import { elapsedAt, formatClock, positionAt, startsAt, type ClockState } from '../clock';
import { useI18n } from '../i18n/i18n';
import { averageStack, remaining, totalChips, type Players } from '../players';
import type { Level } from '../structure';

const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export function ClockFace({
  clock,
  now,
  size,
  players,
}: {
  clock: ClockState;
  now: number;
  size: 'phone' | 'wall';
  players?: Players;
}) {
  const { t, locale } = useI18n();
  const fmt = (n: number) => n.toLocaleString(locale);
  const pos = positionAt(clock.structure, elapsedAt(clock, now));
  const isBreak = pos.item.type === 'break';
  const blinds = (l: Level) => `${fmt(l.sb)} / ${fmt(l.bb)}`;
  const ante = (l: Level) => (l.ante ? t('clock.ante', { n: fmt(l.ante) }) : null);
  const current = pos.item.type === 'level' ? pos.item : null;
  const upcoming = pos.next?.level ?? null;
  const shown = current ?? upcoming;
  const scheduledAt = startsAt(clock, now);
  const avg = players && players.entries > 0 ? averageStack(players, clock.structure.startingStack) : null;

  return (
    <div className={`face face-${size}`}>
      <div className="face-title">
        <span>{clock.structure.name}</span>
        {scheduledAt !== null ? (
          <span className="face-paused">{t('clock.startsAt', { time: hhmm(scheduledAt) })}</span>
        ) : (
          !clock.running && (
            <span className="face-paused">{t(clock.elapsedMs === 0 ? 'clock.notStarted' : 'clock.paused')}</span>
          )
        )}
      </div>
      {isBreak ? (
        <div className="face-pill">{t('clock.break')}</div>
      ) : (
        <div className="face-level">
          {t('clock.level', { n: pos.levelNumber ?? 0 })}
          {pos.final && <span className="face-final">{t('clock.final')}</span>}
        </div>
      )}
      <div className="face-time">{formatClock(pos.remainingMs)}</div>
      {shown && (
        <div className="face-blinds">
          {isBreak && pos.next && (
            <div className="face-sub">{t('clock.afterBreak', { n: pos.next.levelNumber })}</div>
          )}
          <div className="face-main">{blinds(shown)}</div>
          {ante(shown) && <div className="face-sub">{ante(shown)}</div>}
        </div>
      )}
      {current && upcoming && (
        <div className="face-next">
          <span className="muted">{t('clock.next')}</span>
          <b>{[blinds(upcoming), ante(upcoming)].filter(Boolean).join(' · ')}</b>
        </div>
      )}
      {scheduledAt !== null && (
        <div className="face-next">
          <span className="muted">{t('clock.untilStart')}</span>
          <b>{formatClock(scheduledAt - now)}</b>
        </div>
      )}
      {pos.untilBreakMs !== null && (
        <div className="face-next">
          <span className="muted">{t('clock.untilBreak')}</span>
          <b>{formatClock(pos.untilBreakMs)}</b>
        </div>
      )}
      {players && players.entries > 0 && (
        <div className="face-players">
          <span className="face-remaining">
            {t('players.remaining', { r: fmt(remaining(players)), e: fmt(players.entries) })}
          </span>
          <span>{t('players.total', { total: fmt(totalChips(players, clock.structure.startingStack)) })}</span>
          {avg !== null && <span>{t('players.average', { avg: fmt(avg) })}</span>}
        </div>
      )}
    </div>
  );
}
