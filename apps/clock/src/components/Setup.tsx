import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/i18n';
import { aiPrompt } from '../prompt';
import {
  DEFAULT_STRUCTURE,
  extractJson,
  formatStructure,
  parseStructure,
  validateStructure,
  type Item,
  type Structure,
  type StructureIssue,
} from '../structure';
import { StructureTable, issueMessage } from './StructureTable';

type Tab = 'paste' | 'table';

function download(name: string, text: string) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    return;
  }
}

function rawItems(text: string): Item[] {
  try {
    const levels = (JSON.parse(extractJson(text)) as { levels?: unknown }).levels;
    return Array.isArray(levels) ? (levels as Item[]) : [];
  } catch {
    return [];
  }
}

export function Setup({
  draft,
  onDraft,
  onStart,
}: {
  draft: Structure | null;
  onDraft: (s: Structure | null) => void;
  onStart: (s: Structure) => void;
}) {
  const { t, locale } = useI18n();
  const [work, setWork] = useState<Structure | null>(draft);
  const [tab, setTab] = useState<Tab>(draft ? 'table' : 'paste');
  const [text, setText] = useState('');
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [copyText, setCopyText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fallback = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (copyText !== null) fallback.current?.select();
  }, [copyText]);

  const issues: StructureIssue[] = useMemo(() => {
    if (!work) return [];
    const v = validateStructure(work);
    return v.ok ? [] : v.issues;
  }, [work]);

  const update = (next: Structure) => {
    setWork(next);
    const v = validateStructure(next);
    if (v.ok) onDraft(v.structure);
  };

  const doImport = () => {
    const r = parseStructure(text);
    if ('syntaxError' in r) {
      setImportErrors([t('setup.syntaxError', { message: r.syntaxError })]);
      return;
    }
    if (!r.ok) {
      setImportErrors(r.issues.map((i) => issueMessage(t, rawItems(text), i)));
      return;
    }
    setImportErrors([]);
    setWork(r.structure);
    onDraft(r.structure);
    setTab('table');
  };

  const useDefault = () => {
    setImportErrors([]);
    setWork(DEFAULT_STRUCTURE);
    onDraft(DEFAULT_STRUCTURE);
    setTab('table');
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyText(null);
      setCopied(true);
    } catch {
      setCopied(false);
      setCopyText(value);
    }
  };

  const exportJson = () => {
    if (!work) return;
    const json = formatStructure(work);
    download(work.name, json);
    void copy(json);
  };

  const canStart = work !== null && issues.length === 0;

  return (
    <div className="setup">
      <div className="setup-tabs" role="tablist">
        {(['paste', 'table'] as const).map((id) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className="chip"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
          >
            {t(id === 'paste' ? 'setup.tabPaste' : 'setup.tabTable')}
          </button>
        ))}
      </div>

      <div className="setup-panes">
        <section className="setup-pane" data-active={tab === 'paste'}>
          <p className="muted">{t('setup.pasteHint')}</p>
          <textarea
            className="setup-text"
            aria-label={t('setup.json')}
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
          />
          <div className="setup-actions">
            <button className="btn primary" onClick={doImport}>
              {t('setup.import')}
            </button>
            <button className="btn" onClick={() => void copy(aiPrompt(locale))}>
              {t('setup.copyPrompt')}
            </button>
            <button className="btn" onClick={useDefault}>
              {t('setup.useDefault')}
            </button>
          </div>
          {importErrors.length > 0 && (
            <ul className="setup-errors" role="alert">
              {importErrors.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="setup-pane" data-active={tab === 'table'}>
          {work ? (
            <>
              <div className="setup-meta">
                <label>
                  {t('setup.name')}
                  <input
                    type="text"
                    value={work.name}
                    aria-invalid={issues.some((i) => i.field === 'name') || undefined}
                    onChange={(e) => update({ ...work, name: e.target.value })}
                  />
                </label>
                <label>
                  {t('setup.stack')}
                  <input
                    type="number"
                    inputMode="numeric"
                    value={work.startingStack}
                    aria-invalid={issues.some((i) => i.field === 'startingStack') || undefined}
                    onChange={(e) => update({ ...work, startingStack: Number(e.target.value) })}
                  />
                </label>
              </div>
              <StructureTable
                items={work.levels}
                issues={issues}
                onChange={(levels: Item[]) => update({ ...work, levels })}
              />
              {issues.length > 0 && (
                <ul className="setup-errors" role="alert">
                  {issues.map((i, k) => (
                    <li key={k}>{issueMessage(t, work.levels, i)}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="muted">{t('setup.empty')}</p>
          )}
        </section>
      </div>

      {copyText !== null && (
        <textarea
          ref={fallback}
          className="setup-text"
          aria-label={t('setup.copyFallback')}
          readOnly
          value={copyText}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      {copied && copyText === null && <p className="muted">{t('setup.copied')}</p>}

      <div className="setup-actions setup-footer">
        <button className="btn" disabled={!work} onClick={exportJson}>
          {t('setup.export')}
        </button>
        <button className="btn primary" disabled={!canStart} onClick={() => work && onStart(work)}>
          {t('setup.start')}
        </button>
      </div>
    </div>
  );
}
