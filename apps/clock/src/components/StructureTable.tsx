import { useI18n, type Translator } from '../i18n/i18n';
import type { Item, StructureIssue } from '../structure';

export function itemLabel(items: Item[], index: number): { type: 'level' | 'break'; n: number } {
  const type = items[index]?.type === 'break' ? 'break' : 'level';
  return { type, n: items.slice(0, index + 1).filter((it) => (it?.type === 'break') === (type === 'break')).length };
}

export function issueMessage(t: Translator['t'], items: Item[], issue: StructureIssue): string {
  const reason = (() => {
    switch (issue.code) {
      case 'sb':
      case 'bb':
        return t('issue.positive');
      case 'ante':
        return t('issue.nonNegative');
      default:
        return t(`issue.${issue.code}`);
    }
  })();
  if (issue.index !== null) {
    const { type, n } = itemLabel(items, issue.index);
    return t(type === 'break' ? 'issue.break' : 'issue.level', { n, field: issue.field, reason });
  }
  return issue.field ? t('issue.top', { field: issue.field, reason }) : t('issue.reasonOnly', { reason });
}

const num = (v: string) => (v.trim() === '' ? 0 : Number(v));

export function StructureTable({
  items,
  issues,
  onChange,
}: {
  items: Item[];
  issues: StructureIssue[];
  onChange: (items: Item[]) => void;
}) {
  const { t } = useI18n();
  const patch = (i: number, p: Partial<Item>) => onChange(items.map((it, j) => (j === i ? ({ ...it, ...p } as Item) : it)));
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const addLevel = () => {
    const last = [...items].reverse().find((it) => it.type === 'level');
    onChange([...items, last ? { ...last } : { type: 'level', minutes: 20, sb: 100, bb: 200, ante: 0 }]);
  };
  const addBreak = () => onChange([...items, { type: 'break', minutes: 10 }]);
  const bad = (i: number, field: string) => issues.some((x) => x.index === i && x.field === field);

  return (
    <div className="stable">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>{t('setup.colMinutes')}</th>
            <th>SB</th>
            <th>BB</th>
            <th>ANTE</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => {
            const n = i + 1;
            const levelNo = itemLabel(items, i).n;
            const invalid = issues.some((x) => x.index === i);
            const cell = (field: 'sb' | 'bb' | 'ante', label: string) => {
              if (it.type !== 'level') return null;
              return (
                <input
                  type="number"
                  inputMode="numeric"
                  aria-label={`${n} ${label}`}
                  aria-invalid={bad(i, field) || undefined}
                  value={it[field] ?? ''}
                  onChange={(e) => patch(i, { [field]: num(e.target.value) })}
                />
              );
            };
            return (
              <tr key={i} aria-invalid={invalid || undefined} className={invalid ? 'row-bad' : undefined}>
                <td className="stable-no">{it.type === 'break' ? t('clock.break') : levelNo}</td>
                <td>
                  <input
                    type="number"
                    inputMode="numeric"
                    aria-label={t('setup.minutes', { n })}
                    aria-invalid={bad(i, 'minutes') || undefined}
                    value={it.minutes}
                    onChange={(e) => patch(i, { minutes: num(e.target.value) })}
                  />
                </td>
                {it.type === 'level' ? (
                  <>
                    <td>{cell('sb', 'SB')}</td>
                    <td>{cell('bb', 'BB')}</td>
                    <td>{cell('ante', 'ANTE')}</td>
                  </>
                ) : (
                  <td colSpan={3} />
                )}
                <td className="row-actions">
                  <button aria-label={t('setup.up', { n })} disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button aria-label={t('setup.down', { n })} disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </button>
                  <button aria-label={t('setup.remove', { n })} onClick={() => remove(i)}>
                    ×
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="setup-actions">
        <button className="btn" onClick={addLevel}>
          {t('setup.addLevel')}
        </button>
        <button className="btn" onClick={addBreak}>
          {t('setup.addBreak')}
        </button>
      </div>
    </div>
  );
}
