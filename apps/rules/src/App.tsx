import { useCallback, useEffect, useMemo, useState } from 'react';
import { HomeLink } from '@holdem-lab/ui';
import { SettingsPanel } from './components/SettingsPanel';
import { Sheet } from './components/Sheet';
import { PRACTICES, QUIZZES, SECTIONS } from './content';
import { I18nProvider, createTranslator } from './i18n/i18n';
import { emptyProgress, loadProgress, markRead, recordQuiz, saveProgress } from './progress';
import { loadSettings, saveSettings } from './settings';
import { PracticeRunner } from './screens/PracticeRunner';
import { QuizRunner } from './screens/QuizRunner';
import { Reader } from './screens/Reader';
import { Toc } from './screens/Toc';
import type { Route } from './route';
import { useRoute } from './useRoute';

export function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [route, go] = useRoute();
  const [progress, setProgress] = useState(loadProgress);
  const [sheet, setSheet] = useState(false);
  const translator = useMemo(() => createTranslator(settings.locale), [settings.locale]);
  const { t } = translator;
  const onRead = useCallback((id: string) => setProgress((p) => markRead(p, id)), []);
  const onFinish = useCallback((quiz: string, correct: number, total: number) => setProgress((p) => recordQuiz(p, quiz, correct, total)), []);
  const closeSheet = useCallback(() => setSheet(false), []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.locale;
    root.dataset.theme = settings.theme;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => saveProgress(progress), [progress]);

  return (
    <I18nProvider value={translator}>
      <div className="app">
        <header className="app-header">
          <HomeLink href={__HOME_LINK__} />
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" />
          <h1>Rules</h1>
          <span className="spacer" />
          <button className="icon-button" aria-label={t('header.settings')} onClick={() => setSheet(true)}>
            ⋯
          </button>
        </header>
        <main className="main" data-page={route.page}>
          {route.page === 'toc' && <Toc progress={progress} go={go} />}
          {route.page === 'quiz' && <QuizScreen route={route} onFinish={onFinish} go={go} />}
          {route.page === 'read' && <ReadScreen route={route} onRead={onRead} go={go} />}
          {route.page === 'practice' && <PracticeScreen route={route} onFinish={onFinish} go={go} />}
        </main>
      </div>
      {sheet && (
        <Sheet label={t('settings.title')} onClose={closeSheet}>
          <SettingsPanel settings={settings} onChange={setSettings} onReset={() => setProgress(emptyProgress())} />
        </Sheet>
      )}
    </I18nProvider>
  );
}

function ReadScreen({ route, onRead, go }: { route: Extract<Route, { page: 'read' }>; onRead: (id: string) => void; go: (r: Route) => void }) {
  const section = SECTIONS.find((s) => s.id === route.section);
  const lesson = section?.lessons.find((l) => l.id === route.lesson);
  if (!section || !lesson) return null;
  return <Reader section={section} lesson={lesson} onRead={onRead} go={go} />;
}

function QuizScreen({ route, onFinish, go }: { route: Extract<Route, { page: 'quiz' }>; onFinish: (quiz: string, correct: number, total: number) => void; go: (r: Route) => void }) {
  const quiz = QUIZZES.find((q) => q.id === route.quiz);
  if (!quiz) return null;
  return <QuizRunner key={quiz.id} quiz={quiz} onFinish={(c, t) => onFinish(quiz.id, c, t)} go={go} />;
}

function PracticeScreen({ route, onFinish, go }: { route: Extract<Route, { page: 'practice' }>; onFinish: (id: string, correct: number, total: number) => void; go: (r: Route) => void }) {
  const practice = PRACTICES.find((p) => p.id === route.practice);
  if (!practice) return null;
  return <PracticeRunner key={practice.id} practice={practice} onFinish={(c, t) => onFinish(practice.id, c, t)} go={go} />;
}
