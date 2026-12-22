import { useEffect, useRef } from 'react';
import { renderBlock } from '../reader/Blocks';
import { tx } from '../content/text';
import type { Lesson, Section } from '../content/types';
import { useI18n } from '../i18n/i18n';
import type { Route } from '../route';

type Props = { section: Section; lesson: Lesson; onRead: (lessonId: string) => void; go: (r: Route) => void };

export function Reader({ section, lesson, onRead, go }: Props) {
  const { t, locale } = useI18n();
  const end = useRef<HTMLDivElement>(null);
  const onReadRef = useRef(onRead);
  onReadRef.current = onRead;

  const index = section.lessons.findIndex((l) => l.id === lesson.id);
  const prev = section.lessons[index - 1];
  const next = section.lessons[index + 1];
  const open = (l: Lesson): Route => ({ page: 'read', section: section.id, lesson: l.id });

  useEffect(() => {
    end.current?.closest('.main')?.scrollTo?.({ top: 0 });
    window.scrollTo?.(0, 0);
  }, [lesson.id]);

  useEffect(() => {
    const target = end.current;
    if (!target) return;
    let done = false;
    const observer = new IntersectionObserver((entries) => {
      if (done || !entries.some((e) => e.isIntersecting)) return;
      done = true;
      observer.disconnect();
      onReadRef.current(lesson.id);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [lesson.id]);

  return (
    <article className="reader">
      <div className="reader-bar">
        <button className="link-button" onClick={() => go({ page: 'toc' })}>
          {t('reader.back')}
        </button>
        <h2 className="reader-title">{tx(lesson.title, locale)}</h2>
        <span className="reader-position">
          {index + 1} / {section.lessons.length}
        </span>
      </div>
      <div className="reader-body">{lesson.blocks.map((b, i) => renderBlock(b, locale, i))}</div>
      <div ref={end} className="reader-end" aria-hidden="true" />
      <nav className="pager" aria-label={t('reader.nav')}>
        {prev ? (
          <button className="link-button" onClick={() => go(open(prev))}>
            {t('reader.prev', { title: tx(prev.title, locale) })}
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button className="link-button pager-next" onClick={() => go(open(next))}>
            {t('reader.next', { title: tx(next.title, locale) })}
          </button>
        )}
      </nav>
    </article>
  );
}
