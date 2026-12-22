import { useState } from 'react';
import { Question } from '../quiz/Question';
import { categoryWithRoyal, compareRanks, correctAnswer, handName, isCorrect, rankOfHand } from '../quiz/grade';
import * as realContent from '../content';
import type { Content } from '../content';
import { tx } from '../content/text';
import type { Question as QuestionData, Quiz } from '../content/types';
import { useI18n, type Translator } from '../i18n/i18n';
import type { Route } from '../route';

type Props = {
  quiz: Quiz;
  onFinish: (correct: number, total: number) => void;
  go: (r: Route) => void;
  content?: Content;
};

function reason(q: QuestionData, { t, locale }: Translator): string {
  if (q.kind === 'choice') return tx(q.why, locale);
  if (q.kind === 'compare') {
    if (q.why) return tx(q.why, locale);
    const [a, b] = compareRanks(q);
    return t('quiz.compareWhy', {
      a: handName(categoryWithRoyal(a), locale),
      b: handName(categoryWithRoyal(b), locale),
      result: t(a > b ? 'quiz.compareA' : a < b ? 'quiz.compareB' : 'quiz.compareTie'),
    });
  }
  return t('quiz.bestWhy', { name: handName(categoryWithRoyal(rankOfHand(`${q.hole} ${q.board}`)), locale) });
}

export function QuizRunner({ quiz, onFinish, go, content = realContent }: Props) {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);

  const total = quiz.questions.length;
  const q = quiz.questions[index];

  const lessonRoute = (lessonId: string): { title: string; route: Route } | undefined => {
    for (const section of content.SECTIONS) {
      const lesson = section.lessons.find((l) => l.id === lessonId);
      if (lesson) return { title: tx(lesson.title, locale), route: { page: 'read', section: section.id, lesson: lesson.id } };
    }
    return undefined;
  };

  const header = (
    <div className="quiz-bar">
      <button className="link-button" onClick={() => go({ page: 'toc' })}>
        {t('quiz.quit')}
      </button>
      <h2 className="quiz-title">{tx(quiz.title, locale)}</h2>
      <span className="quiz-dots" aria-label={done ? undefined : t('quiz.progress', { n: index + 1, total })}>
        {quiz.questions.map((_, n) => (
          <span key={n} className={`quiz-dot${n < results.length || (done && n < total) ? ' quiz-dot--done' : n === index ? ' quiz-dot--now' : ''}`} aria-hidden="true" />
        ))}
      </span>
    </div>
  );

  if (done) {
    const correct = results.filter(Boolean).length;
    const missed = [
      ...new Set(quiz.questions.filter((_, n) => !results[n]).map((x) => x.lesson)),
    ].flatMap((id) => lessonRoute(id) ?? []);
    return (
      <section className="quiz">
        {header}
        <div className="quiz-summary">
          <p className="quiz-score">{t('quiz.score', { correct, total })}</p>
          {missed.length > 0 && (
            <>
              <p className="quiz-hint">{t('quiz.review')}</p>
              <ul className="quiz-review">
                {missed.map((m) => (
                  <li key={m.title}>
                    <button className="link-button" onClick={() => go(m.route)}>
                      {m.title}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button className="btn primary" onClick={() => go({ page: 'toc' })}>
            {t('quiz.toToc')}
          </button>
        </div>
      </section>
    );
  }

  if (!q) return null;

  const multi = q.kind === 'choice' && q.answer.length > 1;
  const right = correctAnswer(q);

  const submit = (picked: number[]) => {
    setSelected(picked);
    setAnswered(true);
    setResults((r) => [...r, isCorrect(q, picked)]);
  };
  const pick = (i: number) => {
    if (answered) return;
    if (multi) setSelected((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
    else submit([i]);
  };
  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1);
      setSelected([]);
      setAnswered(false);
    } else {
      onFinish(results.filter(Boolean).length, total);
      setDone(true);
    }
  };

  const ok = answered && results[index];
  const lesson = answered ? lessonRoute(q.lesson) : undefined;

  return (
    <section className="quiz">
      {header}
      <Question q={q} selected={selected} answered={answered} right={right} onPick={pick} />
      {multi && !answered && (
        <button className="btn primary" disabled={selected.length === 0} onClick={() => submit(selected)}>
          {t('quiz.confirm')}
        </button>
      )}
      {answered && (
        <>
          <div className={`quiz-result ${ok ? 'quiz-result--ok' : 'quiz-result--ng'}`} role="status">
            <b>{t(ok ? 'quiz.correct' : 'quiz.wrong')}</b> {reason(q, i18n)}
          </div>
          {lesson && (
            <button className="link-button quiz-reread" onClick={() => go(lesson.route)}>
              {t('quiz.reread', { title: lesson.title })}
            </button>
          )}
          <button className="btn primary" onClick={next}>
            {t(index + 1 < total ? 'quiz.next' : 'quiz.finish')}
          </button>
        </>
      )}
    </section>
  );
}
