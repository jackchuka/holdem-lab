import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { aiPrompt } from '../prompt';
import { DEFAULT_STRUCTURE, SAMPLE_STRUCTURE, formatStructure, type Structure } from '../structure';
import { Setup } from './Setup';

const writeText = vi.fn();
beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
});
afterEach(cleanup);

function setup(draft: Structure | null = null) {
  const onDraft = vi.fn();
  const onStart = vi.fn();
  render(<Setup draft={draft} onDraft={onDraft} onStart={onStart} />);
  return { onDraft, onStart };
}

const paste = (text: string) => {
  fireEvent.click(screen.getByRole('tab', { name: '貼り付け' }));
  fireEvent.change(screen.getByLabelText('JSON'), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: '取り込む' }));
};

const rows = () => screen.getAllByRole('row').slice(1);
const start = () => screen.getByRole<HTMLButtonElement>('button', { name: 'この内容で始める' });

const badBb: Structure = {
  ...SAMPLE_STRUCTURE,
  levels: [
    { type: 'level', minutes: 15, sb: 100, bb: 200 },
    { type: 'level', minutes: 15, sb: 200, bb: 400 },
    { type: 'break', minutes: 10 },
    { type: 'level', minutes: 15, sb: 50, bb: 100 },
  ],
};

describe('Setup', () => {
  it('imports the sample and shows four rows', () => {
    const { onDraft } = setup();
    paste(formatStructure(SAMPLE_STRUCTURE));
    expect(rows()).toHaveLength(4);
    expect(onDraft).toHaveBeenCalledWith(SAMPLE_STRUCTURE);
  });

  it('reports a rule violation with its position', () => {
    const { onDraft } = setup();
    paste(JSON.stringify(badBb));
    expect(screen.getByText('LEVEL 3 の bb：前のレベルより小さい')).toBeTruthy();
    expect(onDraft).not.toHaveBeenCalled();
  });

  it('reports a syntax error', () => {
    const { onDraft } = setup();
    paste('{ nope');
    expect(screen.getByText(/JSON として読めませんでした/)).toBeTruthy();
    expect(onDraft).not.toHaveBeenCalled();
  });

  it('blocks starting while a row is invalid, then starts once fixed', () => {
    const { onStart } = setup(SAMPLE_STRUCTURE);
    fireEvent.click(screen.getByRole('tab', { name: '表で編集' }));
    expect(start().disabled).toBe(false);
    fireEvent.change(screen.getByLabelText('4 BB'), { target: { value: '100' } });
    expect(rows()[3].getAttribute('aria-invalid')).toBe('true');
    expect(start().disabled).toBe(true);
    fireEvent.click(within(rows()[3]).getByRole('button', { name: '4 を削除' }));
    expect(start().disabled).toBe(false);
    fireEvent.click(start());
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(onStart.mock.calls[0][0].levels).toHaveLength(3);
  });

  it('adds and moves rows', () => {
    setup(SAMPLE_STRUCTURE);
    fireEvent.click(screen.getByRole('button', { name: 'レベルを追加' }));
    fireEvent.click(screen.getByRole('button', { name: '休憩を追加' }));
    expect(rows()).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: '6 を上へ' }));
    expect(rows()[4].textContent).toContain('休憩');
  });

  it('uses the default structure', () => {
    const { onDraft } = setup();
    fireEvent.click(screen.getByRole('button', { name: '既定のストラクチャーを使う' }));
    expect(onDraft).toHaveBeenCalledWith(DEFAULT_STRUCTURE);
    expect(rows()).toHaveLength(19);
  });

  it('copies the AI prompt, falling back to a selected textarea', async () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'AI 用の指示をコピー' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(aiPrompt('ja')));
    expect(screen.queryByLabelText('コピー用テキスト')).toBeNull();
    writeText.mockRejectedValue(new Error('denied'));
    fireEvent.click(screen.getByRole('button', { name: 'AI 用の指示をコピー' }));
    const area = await screen.findByLabelText<HTMLTextAreaElement>('コピー用テキスト');
    expect(area.value).toBe(aiPrompt('ja'));
    expect(area.selectionEnd - area.selectionStart).toBe(area.value.length);
  });

  it('exports the JSON', async () => {
    const names: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download);
    });
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    setup(SAMPLE_STRUCTURE);
    fireEvent.click(screen.getByRole('button', { name: 'JSON を書き出す' }));
    expect(names).toEqual([`${SAMPLE_STRUCTURE.name}.json`]);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(formatStructure(SAMPLE_STRUCTURE)));
  });
});
