import { useEffect, useState } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixture } from '../fixture.test-util';
import { I18nProvider, createTranslator } from '../i18n/i18n';
import { parseRoute, type Route } from '../route';
import { QuizRunner } from './QuizRunner';

afterEach(() => {
  cleanup();
  location.hash = '';
});

const quiz = fixture.QUIZZES[0];

const renderQuiz = (onFinish = vi.fn(), go = vi.fn()) => {
  render(
    <I18nProvider value={createTranslator('ja')}>
      <QuizRunner quiz={quiz} onFinish={onFinish} go={go} content={fixture} />
    </I18nProvider>,
  );
  return { onFinish, go };
};

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('QuizRunner', () => {
  it('grades a compare question with the engine and explains it', () => {
    renderQuiz();
    expect(screen.getByText('どっちが強い？')).toBeTruthy();
    click(/^A/);
    expect(screen.getByText('正解！')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('A はスリーカード、B はツーペア');
    expect(screen.getByRole('button', { name: '📖 hを読み直す' })).toBeTruthy();
  });

  it('marks a wrong answer', () => {
    renderQuiz();
    click(/^B/);
    expect(screen.getByText('残念！')).toBeTruthy();
  });

  it('opens the lesson to re-read', () => {
    const { go } = renderQuiz();
    click(/^A/);
    click('📖 hを読み直す');
    expect(go).toHaveBeenCalledWith({ page: 'read', section: 'basics', lesson: 'hand-rankings' });
  });

  it('hides the verdict on illustration options until answered', () => {
    renderQuiz();
    click(/^A/);
    click('次へ');
    expect(screen.getByText('Which is right?')).toBeTruthy();
    expect(screen.queryByText(/良い例|悪い例/)).toBeNull();
    for (const img of screen.getAllByRole('img')) expect(img.getAttribute('aria-label') ?? '').not.toMatch(/良い例|悪い例/);
    click(/Covered/);
    expect(screen.getByText('Cover the cards.')).toBeTruthy();
    expect(screen.getAllByRole('img').some((i) => /良い例/.test(i.getAttribute('aria-label') ?? ''))).toBe(true);
  });

  it("shows a question's figure in the current language", () => {
    renderQuiz();
    click(/^A/);
    click('次へ');
    expect(screen.getByRole('img', { name: '問題の図' }).getAttribute('src')).toBe(`${import.meta.env.BASE_URL}q-ja.png`);
  });

  it('confirms a multi-answer question with the confirm button', () => {
    renderQuiz();
    click(/^A/);
    click('次へ');
    click(/Covered/);
    click('次へ');
    click(/One/);
    click(/Three/);
    expect(screen.queryByText('正解！')).toBeNull();
    click('決定');
    expect(screen.getByText('正解！')).toBeTruthy();
  });

  it('rejects a multi-answer with one missing', () => {
    renderQuiz();
    for (const step of [/^A/, '次へ', /Covered/, '次へ']) click(step);
    click(/One/);
    click('決定');
    expect(screen.getByText('残念！')).toBeTruthy();
  });

  it('finishes once with a score and links to the missed lessons', () => {
    const { onFinish, go } = renderQuiz();
    click(/^A/);
    click('次へ');
    click(/Lifted/);
    click('次へ');
    click(/One/);
    click(/Three/);
    click('決定');
    click('次へ');
    expect(screen.getByText('手札')).toBeTruthy();
    click('ロイヤルフラッシュ');
    expect(screen.getByRole('status').textContent).toContain('ロイヤルフラッシュ');
    expect(onFinish).not.toHaveBeenCalled();
    click('結果を見る');
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish).toHaveBeenCalledWith(3, 4);
    expect(screen.getByText('4 問中 3 問正解')).toBeTruthy();
    click('b');
    expect(go).toHaveBeenCalledWith({ page: 'read', section: 'basics', lesson: 'betting' });
    click('目次へ戻る');
    expect(go).toHaveBeenLastCalledWith({ page: 'toc' });
  });

  it('quits to the contents', () => {
    const { go } = renderQuiz();
    click('× やめる');
    expect(go).toHaveBeenCalledWith({ page: 'toc' });
  });

  it('going back mid-quiz discards its progress', () => {
    function Harness() {
      const [route, setRoute] = useState<Route>(() => parseRoute(location.hash, fixture));
      useEffect(() => {
        const f = () => setRoute(parseRoute(location.hash, fixture));
        window.addEventListener('hashchange', f);
        return () => window.removeEventListener('hashchange', f);
      }, []);
      return (
        <I18nProvider value={createTranslator('ja')}>
          {route.page === 'quiz' ? (
            <QuizRunner quiz={quiz} onFinish={() => {}} go={() => {}} content={fixture} />
          ) : (
            <p>toc</p>
          )}
        </I18nProvider>
      );
    }
    const change = (hash: string) =>
      act(() => {
        location.hash = hash;
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
    location.hash = '#/quiz/basics';
    render(<Harness />);
    click(/^A/);
    click('次へ');
    expect(screen.getByText('Which is right?')).toBeTruthy();
    change('#/');
    expect(screen.getByText('toc')).toBeTruthy();
    change('#/quiz/basics');
    expect(screen.getByText('どっちが強い？')).toBeTruthy();
  });
});
