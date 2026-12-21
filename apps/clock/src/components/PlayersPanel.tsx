import { useI18n } from '../i18n/i18n';
import { addEntry, averageStack, eliminate, remaining, removeEntry, undoEliminate, type Players } from '../players';

export function PlayersPanel({
  players,
  startingStack,
  onChange,
}: {
  players: Players;
  startingStack: number;
  onChange: (p: Players) => void;
}) {
  const { t, locale } = useI18n();
  const fmt = (n: number) => n.toLocaleString(locale);
  const avg = averageStack(players, startingStack);
  return (
    <section className="players-panel">
      <div className="players-stats">
        <span className="face-remaining">
          {t('players.remaining', { r: fmt(remaining(players)), e: fmt(players.entries) })}
        </span>
        {avg !== null && <span className="muted">{t('players.average', { avg: fmt(avg) })}</span>}
      </div>
      <div className="players-actions">
        <button className="btn" disabled={remaining(players) === 0} onClick={() => onChange(eliminate(players))}>
          {t('players.eliminate')}
        </button>
        <button className="btn" disabled={players.eliminated === 0} onClick={() => onChange(undoEliminate(players))}>
          {t('players.undo')}
        </button>
        <button className="btn" onClick={() => onChange(addEntry(players))}>
          {t('players.addEntry')}
        </button>
        <button className="btn" disabled={players.entries <= players.eliminated} onClick={() => onChange(removeEntry(players))}>
          {t('players.removeEntry')}
        </button>
      </div>
    </section>
  );
}
