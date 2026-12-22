import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixture } from '../fixture.test-util';
import { I18nProvider, createTranslator } from '../i18n/i18n';
import { emptyProgress, type Progress } from '../progress';
import { Toc } from './Toc';

afterEach(cleanup);

const renderToc = (progress: Progress, go = vi.fn()) => {
  render(
    <I18nProvider value={createTranslator('ja')}>
      <Toc progress={progress} go={go} content={fixture} />
    </I18nProvider>,
  );
  return go;
};

const sectionOf = (name: string) => screen.getByRole('region', { name });

describe('Toc', () => {
  it('shows read counts per section', () => {
    renderToc({ ...emptyProgress(), read: ['hand-rankings'] });
    expect(sectionOf('b').textContent).toContain('1 / 2 読んだ');
    expect(sectionOf('t').textContent).toContain('0 / 1 読んだ');
  });

  it('ticks read lessons and flags only the next one', () => {
    renderToc({ ...emptyProgress(), read: ['hand-rankings'] });
    expect(screen.getAllByText('✓')).toHaveLength(1);
    expect(screen.getAllByText('続きから')).toHaveLength(1);
    expect(within(screen.getByRole('button', { name: /続きから/ })).getByText('続きから')).toBeTruthy();
  });

  it('opens a lesson', () => {
    const go = renderToc(emptyProgress());
    fireEvent.click(screen.getByRole('button', { name: /続きから/ }));
    expect(go).toHaveBeenCalledWith({ page: 'read', section: 'basics', lesson: 'hand-rankings' });
  });

  it('lists quizzes and practices with finished scores', () => {
    const go = renderToc({ ...emptyProgress(), quizzes: { basics: { correct: 7, total: 9 } } });
    expect(screen.getByRole('button', { name: /q/ }).textContent).toContain('7 / 9');
    fireEvent.click(screen.getByRole('button', { name: /q/ }));
    expect(go).toHaveBeenCalledWith({ page: 'quiz', quiz: 'basics' });
    fireEvent.click(screen.getByRole('button', { name: /p/ }));
    expect(go).toHaveBeenCalledWith({ page: 'practice', practice: 'first-hand' });
  });

  it('shows no next marker once everything is read', () => {
    renderToc({ ...emptyProgress(), read: ['hand-rankings', 'betting', 'blinds'] });
    expect(screen.queryByText('続きから')).toBeNull();
  });
});
