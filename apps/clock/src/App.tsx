import { useCallback, useEffect, useMemo, useState } from 'react';
import { HomeLink } from '@holdem-lab/ui';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Organizer } from './components/Organizer';
import { Participant } from './components/Participant';
import { Setup } from './components/Setup';
import { SettingsPanel } from './components/SettingsPanel';
import { Sheet } from './components/Sheet';
import { I18nProvider, createTranslator } from './i18n/i18n';
import { newClock } from './clock';
import { loadSettings, saveSettings } from './settings';
import { decodeShared } from './share';
import { loadSaved, saveSaved, type Saved } from './store';
import type { Structure } from './structure';
import { NO_PLAYERS } from './players';

function Home({ saved, setSaved, sound }: { saved: Saved; setSaved: (s: Saved) => void; sound: boolean }) {
  if (saved.clock) {
    return (
      <Organizer
        clock={saved.clock}
        players={saved.players}
        sound={sound}
        onClock={(clock) => setSaved({ ...saved, clock })}
        onPlayers={(players) => setSaved({ ...saved, players })}
        onReset={() => setSaved({ ...saved, clock: null, players: NO_PLAYERS })}
      />
    );
  }
  const onStart = (s: Structure) => setSaved({ ...saved, draft: s, clock: newClock(s) });
  return <Setup draft={saved.draft} onDraft={(draft) => setSaved({ ...saved, draft })} onStart={onStart} />;
}

export function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [saved, setSavedState] = useState(loadSaved);
  const setSaved = useCallback((s: Saved) => {
    setSavedState(s);
    saveSaved(s);
  }, []);
  const [sheet, setSheet] = useState(false);
  const translator = useMemo(() => createTranslator(settings.locale), [settings.locale]);
  const { t } = translator;
  const [hash, setHash] = useState(() => location.hash);
  const closeSheet = useCallback(() => setSheet(false), []);
  const [takingOver, setTakingOver] = useState(false);

  const takeOver = () => {
    setTakingOver(false);
    decodeShared(hash).then(
      ({ clock, players }) => {
        setSaved({ draft: clock.structure, clock, players: players ?? NO_PLAYERS });
        history.replaceState(null, '', location.pathname + location.search);
        setHash('');
      },
      () => {},
    );
  };

  useEffect(() => {
    const onHash = () => setHash(location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.locale;
    root.dataset.theme = settings.theme;
    saveSettings(settings);
  }, [settings]);

  return (
    <I18nProvider value={translator}>
      <div className="app">
        <header className="app-header">
          <HomeLink href={__HOME_LINK__} />
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" />
          <h1>Clock</h1>
          <span className="spacer" />
          <button className="icon-button" aria-label={t('header.settings')} onClick={() => setSheet(true)}>
            ⋯
          </button>
        </header>
        <main className="main">{hash ? <Participant token={hash} sound={settings.sound} /> : <Home saved={saved} setSaved={setSaved} sound={settings.sound} />}</main>
      </div>
      {sheet && (
        <Sheet label={t('settings.title')} onClose={closeSheet}>
          <SettingsPanel settings={settings} onChange={setSettings} />
          {hash && (
            <button
              className="btn takeover"
              onClick={() => {
                setSheet(false);
                setTakingOver(true);
              }}
            >
              {t('takeover.button')}
            </button>
          )}
        </Sheet>
      )}
      {takingOver && (
        <ConfirmDialog
          message={t(saved.clock ? 'takeover.confirmReplace' : 'takeover.confirm')}
          onOk={takeOver}
          onCancel={() => setTakingOver(false)}
        />
      )}
    </I18nProvider>
  );
}
