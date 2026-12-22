import { elapsedAt, itemStarts, positionAt, type ClockState } from '../clock';
import { useI18n } from '../i18n/i18n';
import { itemLabel } from './StructureTable';

const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export function StructureList({ clock, now }: { clock: ClockState; now: number }) {
  const { t, locale } = useI18n();
  const fmt = (n: number) => n.toLocaleString(locale);
  const items = clock.structure.levels;
  const current = positionAt(clock.structure, elapsedAt(clock, now)).index;
  const starts = itemStarts(clock, now);
  // An unscheduled clock has no start yet; projecting from "now" would make the times drift every second.
  const timed = clock.running || clock.elapsedMs > 0;

  return (
    <table className="slist">
      <thead>
        <tr>
          <th>#</th>
          {timed && <th>{t('list.start')}</th>}
          <th>{t('list.blinds')}</th>
          <th>{t('list.ante')}</th>
          <th>{t('list.minutes')}</th>
        </tr>
      </thead>
      <tbody>
        {items.map((it, i) => (
          <tr
            key={i}
            aria-current={i === current ? 'step' : undefined}
            className={i < current ? 'slist-past' : it.type === 'break' ? 'slist-break' : undefined}
          >
            <td>{it.type === 'break' ? t('clock.break') : itemLabel(items, i).n}</td>
            {timed && <td>{hhmm(starts[i])}</td>}
            {it.type === 'level' ? (
              <>
                <td>{`${fmt(it.sb)} / ${fmt(it.bb)}`}</td>
                <td>{it.ante ? fmt(it.ante) : '-'}</td>
              </>
            ) : (
              <td colSpan={2} />
            )}
            <td>{it.minutes}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
