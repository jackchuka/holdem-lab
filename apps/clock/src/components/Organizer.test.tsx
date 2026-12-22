import { Blob as NodeBlob } from 'node:buffer';
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, createTranslator } from '../i18n/i18n';
import { elapsedAt, newClock, positionAt, startsAt, type ClockState } from '../clock';
import type { Players } from '../players';
import { decodeShare, decodeShared } from '../share';
import { SAMPLE_STRUCTURE } from '../structure';
import { Organizer } from './Organizer';

const MIN = 60_000;
const fresh = () => newClock(SAMPLE_STRUCTURE);
const breakClock = (): ClockState => ({ ...fresh(), elapsedMs: 31 * MIN });

type Spy = { clock: ClockState[]; players: Players[]; reset: number };

function Harness({ initial, initialPlayers, spy }: { initial: ClockState; initialPlayers: Players; spy: Spy }) {
  const [clock, setClock] = useState(initial);
  const [players, setPlayers] = useState(initialPlayers);
  return (
    <I18nProvider value={createTranslator('ja')}>
      <Organizer
        clock={clock}
        players={players}
        sound={false}
        onClock={(c) => {
          spy.clock.push(c);
          setClock(c);
        }}
        onPlayers={(p) => {
          spy.players.push(p);
          setPlayers(p);
        }}
        onReset={() => {
          spy.reset++;
        }}
      />
    </I18nProvider>
  );
}

async function setup(initial = fresh(), players: Players = { entries: 15, eliminated: 0 }) {
  const spy: Spy = { clock: [], players: [], reset: 0 };
  render(<Harness initial={initial} initialPlayers={players} spy={spy} />);
  await act(async () => {});
  await vi.waitFor(() => expect(screen.getByTestId('qr').getAttribute('data-url')).toBeTruthy());
  return spy;
}

const btn = (name: string) => screen.getByRole('button', { name });
const qrUrl = () => screen.getByTestId('qr').getAttribute('data-url');
const confirm = () => fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'OK' }));

beforeEach(() => {
  vi.stubGlobal('Blob', NodeBlob);
  vi.stubGlobal('requestAnimationFrame', (f: () => void) => setTimeout(f, 0));
  document.documentElement.requestFullscreen = vi.fn(() => Promise.resolve());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Organizer', () => {
  it('starts the clock, bumps the revision and changes the QR url', async () => {
    const spy = await setup();
    const before = qrUrl();
    fireEvent.click(btn('開始'));
    expect(spy.clock).toHaveLength(1);
    expect(spy.clock[0].running).toBe(true);
    expect(spy.clock[0].revision).toBe(2);
    await vi.waitFor(() => expect(qrUrl()).not.toBe(before));
    expect(screen.getByText('更新 #2')).toBeTruthy();
  });

  it('pauses and shows resume', async () => {
    const spy = await setup({ ...fresh(), running: true, anchorAt: Date.now(), elapsedMs: 1000 });
    fireEvent.click(btn('一時停止'));
    expect(spy.clock[0].running).toBe(false);
    expect(btn('再開')).toBeTruthy();
  });

  it('offers break extension only during a break', async () => {
    await setup();
    expect(screen.queryByRole('button', { name: '+5分' })).toBeNull();
    cleanup();
    const spy = await setup(breakClock());
    fireEvent.click(btn('+5分'));
    expect(spy.clock[0].structure.levels[2]).toEqual({ type: 'break', minutes: 15 });
  });

  it('goes to the next item only after confirming', async () => {
    const spy = await setup();
    fireEvent.click(btn('次のレベルへ'));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'キャンセル' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(spy.clock).toHaveLength(0);
    fireEvent.click(btn('次のレベルへ'));
    confirm();
    const c = spy.clock[0];
    expect(positionAt(c.structure, elapsedAt(c, Date.now())).index).toBe(1);
  });

  it('eliminates a player and shows remaining and average', async () => {
    const spy = await setup();
    expect(screen.getByText('残り 15 / 15 人')).toBeTruthy();
    fireEvent.click(btn('−1 脱落'));
    expect(spy.players[0]).toEqual({ entries: 15, eliminated: 1 });
    expect(screen.getByText('残り 14 / 15 人')).toBeTruthy();
    expect(screen.getByText('平均 21,429')).toBeTruthy();
  });

  it('space toggles once even when a button has focus', async () => {
    const spy = await setup();
    const prev = btn('前のレベルへ');
    prev.focus();
    expect(fireEvent.keyDown(prev, { key: ' ', code: 'Space' })).toBe(false);
    expect(fireEvent.keyUp(prev, { key: ' ', code: 'Space' })).toBe(false);
    expect(spy.clock).toHaveLength(1);
    expect(spy.clock[0].running).toBe(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('ignores keys while another dialog is open', async () => {
    const spy = await setup();
    const sheet = document.createElement('div');
    sheet.setAttribute('role', 'dialog');
    const chip = document.createElement('button');
    sheet.append(chip);
    document.body.append(sheet);
    chip.focus();
    expect(fireEvent.keyDown(chip, { key: ' ', code: 'Space' })).toBe(true);
    fireEvent.keyDown(chip, { key: 'ArrowRight' });
    sheet.remove();
    expect(spy.clock).toHaveLength(0);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows the revision that belongs to the displayed url', async () => {
    await setup();
    fireEvent.click(btn('開始'));
    await vi.waitFor(() => expect(screen.getByText('更新 #2')).toBeTruthy());
    const state = await decodeShare(new URL(qrUrl()!).hash);
    expect(state.revision).toBe(2);
  });

  it('ignores space inside a textarea', async () => {
    const spy = await setup();
    const area = document.createElement('textarea');
    document.body.append(area);
    area.focus();
    fireEvent.keyDown(area, { key: ' ', code: 'Space' });
    area.remove();
    expect(spy.clock).toHaveLength(0);
  });

  it('asks before moving with the arrow keys', async () => {
    const spy = await setup();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(window, { key: ' ' });
    expect(spy.clock).toHaveLength(0);
    confirm();
    expect(spy.clock).toHaveLength(1);
  });

  it('resets after confirming', async () => {
    const spy = await setup();
    fireEvent.click(btn('メニュー'));
    fireEvent.click(btn('リセット'));
    expect(spy.reset).toBe(0);
    confirm();
    expect(spy.reset).toBe(1);
  });

  it('display mode hides the controls and follows player changes', async () => {
    await setup();
    fireEvent.click(btn('表示用'));
    expect(document.documentElement.requestFullscreen).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: '開始' })).toBeNull();
    expect(screen.getByText('残り 15 / 15 人')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(btn('開始')).toBeTruthy();
  });

  it('display mode ignores the arrow keys', async () => {
    await setup();
    fireEvent.click(btn('表示用'));
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('does not toggle again while space auto-repeats', async () => {
    const spy = await setup();
    fireEvent.keyDown(window, { key: ' ' });
    fireEvent.keyDown(window, { key: ' ', repeat: true });
    fireEvent.keyDown(window, { key: ' ', repeat: true });
    expect(spy.clock).toHaveLength(1);
  });

  it('display mode updates when players change', async () => {
    const props = { clock: fresh(), sound: false, onClock() {}, onPlayers() {}, onReset() {} };
    const ui = (players: Players) => (
      <I18nProvider value={createTranslator('ja')}>
        <Organizer {...props} players={players} />
      </I18nProvider>
    );
    const view = render(ui({ entries: 15, eliminated: 0 }));
    await act(async () => {});
    fireEvent.click(btn('表示用'));
    expect(screen.getByText('残り 15 / 15 人')).toBeTruthy();
    view.rerender(ui({ entries: 15, eliminated: 3 }));
    expect(screen.getByText('残り 12 / 15 人')).toBeTruthy();
  });

  it('shows the QR fullscreen on request', async () => {
    await setup();
    fireEvent.click(btn('QR を表示'));
    expect(screen.getByTestId('qr-full')).toBeTruthy();
    fireEvent.click(btn('QR を閉じる'));
    expect(screen.queryByTestId('qr-full')).toBeNull();
  });

  it('closes the fullscreen QR with Escape', async () => {
    await setup();
    fireEvent.click(btn('QR を表示'));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('qr-full')).toBeNull();
  });

  describe('scheduled start', () => {
    const hhmm = (ms: number) => {
      const d = new Date(ms);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    const later = () => hhmm(Date.now() + 2 * 60 * MIN);

    it('schedules a start time and counts down to it', async () => {
      const spy = await setup();
      const at = later();
      fireEvent.change(screen.getByLabelText('開始時刻'), { target: { value: at } });
      fireEvent.click(btn('予約'));
      const scheduled = spy.clock.at(-1)!;
      expect(startsAt(scheduled, Date.now())).toBeGreaterThan(Date.now());
      expect(screen.getAllByText(`${at} 開始`).length).toBeGreaterThan(0);
      expect(screen.getByText('開始まで')).toBeTruthy();
      expect(btn('今すぐ開始')).toBeTruthy();
      expect(screen.queryByLabelText('開始時刻')).toBeNull();
    });

    it('cancels the schedule back to not started', async () => {
      const spy = await setup();
      fireEvent.change(screen.getByLabelText('開始時刻'), { target: { value: later() } });
      fireEvent.click(btn('予約'));
      fireEvent.click(btn('予約を取り消す'));
      expect(spy.clock.at(-1)).toMatchObject({ running: false, elapsedMs: 0 });
      expect(screen.getAllByText('開始前').length).toBeGreaterThan(0);
      expect(btn('開始')).toBeTruthy();
    });

    it('starts right away on request', async () => {
      const spy = await setup();
      fireEvent.change(screen.getByLabelText('開始時刻'), { target: { value: later() } });
      fireEvent.click(btn('予約'));
      fireEvent.click(btn('今すぐ開始'));
      expect(startsAt(spy.clock.at(-1)!, Date.now())).toBeNull();
      expect(btn('一時停止')).toBeTruthy();
    });
  });

  it('puts the player counts in the shared url', async () => {
    await setup(fresh(), { entries: 15, eliminated: 3 });
    const shared = await decodeShared(new URL(qrUrl()!).hash);
    expect(shared.players).toEqual({ entries: 15, eliminated: 3 });
  });
});
