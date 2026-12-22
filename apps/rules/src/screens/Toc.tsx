import * as realContent from '../content';
import type { Content } from '../content';
import { tx } from '../content/text';
import { useI18n } from '../i18n/i18n';
import { nextLesson, type Progress } from '../progress';
import type { Route } from '../route';

type Props = { progress: Progress; go: (r: Route) => void; content?: Content };

export function Toc({ progress, go, content = realContent }: Props) {
  const { t, locale } = useI18n();
  const next = nextLesson(progress, content);
  const score = (id: string) => {
    const s = progress.quizzes[id];
    return s ? `${s.correct} / ${s.total}` : null;
  };

  return (
    <div className="toc">
      <div className="hero">
        <h2>{t('toc.title')}</h2>
        <p>{t('toc.subtitle')}</p>
      </div>
      {content.SECTIONS.map((section) => {
        const read = section.lessons.filter((l) => progress.read.includes(l.id)).length;
        const headId = `toc-${section.id}`;
        return (
          <section key={section.id} className="toc-section" aria-labelledby={headId}>
            <div className="toc-head">
              <span id={headId}>{tx(section.title, locale)}</span>
              <small>{t('toc.read', { read, total: section.lessons.length })}</small>
            </div>
            <ul>
              {section.lessons.map((lesson, i) => (
                <li key={lesson.id}>
                  <button
                    className={`toc-item${progress.read.includes(lesson.id) ? ' done' : ''}`}
                    onClick={() => go({ page: 'read', section: section.id, lesson: lesson.id })}
                  >
                    <span className="mark">{progress.read.includes(lesson.id) ? '✓' : i + 1}</span>
                    <span className="toc-item-title">{tx(lesson.title, locale)}</span>
                    {next?.lesson === lesson.id && <span className="next-badge">{t('toc.next')}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <section className="toc-section" aria-labelledby="toc-quizzes">
        <div className="toc-head">
          <span id="toc-quizzes">{t('toc.quizzes')}</span>
          <small>{t('toc.afterReading')}</small>
        </div>
        <ul>
          {content.QUIZZES.map((quiz) => (
            <li key={quiz.id}>
              <button className="toc-item" onClick={() => go({ page: 'quiz', quiz: quiz.id })}>
                <span className="mark">?</span>
                <span className="toc-item-title">{tx(quiz.title, locale)}</span>
                {score(quiz.id) && <span className="score">{score(quiz.id)}</span>}
              </button>
            </li>
          ))}
          {content.PRACTICES.map((practice) => (
            <li key={practice.id}>
              <button className="toc-item" onClick={() => go({ page: 'practice', practice: practice.id })}>
                <span className="mark">▶</span>
                <span className="toc-item-title">{tx(practice.title, locale)}</span>
                {score(practice.id) && <span className="score">{score(practice.id)}</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
