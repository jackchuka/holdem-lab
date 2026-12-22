import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Practice } from '../content/types';
import { I18nProvider, createTranslator } from '../i18n/i18n';
import { PracticeRunner } from './PracticeRunner';

afterEach(cleanup);

const t = (s: string) => ({ ja: s, en: s });

const practice: Practice = {
  id: 'p',
  title: t('Practice'),
  script: {
    seats: [
      { name: { ja: 'あなた', en: 'You' }, stack: 1000 },
      { name: t('Villain'), stack: 1000 },
    ],
    hero: 0,
    button: 0,
    sb: 50,
    bb: 100,
    holes: ['Ah Kd', 'Qs Qc'],
    events: [
      { kind: 'say', text: t('Your turn first') },
      { kind: 'act', seat: 0, action: { type: 'call' } },
      { kind: 'act', seat: 1, action: { type: 'check' }, note: t('Villain checks back') },
      { kind: 'deal', cards: '2c 7d 9h' },
      { kind: 'act', seat: 1, action: { type: 'bet', to: 100 } },
      { kind: 'act', seat: 0, action: { type: 'call' } },
      { kind: 'deal', cards: '3s' },
      { kind: 'act', seat: 1, action: { type: 'check' } },
      { kind: 'act', seat: 0, action: { type: 'bet', to: 200 } },
      { kind: 'act', seat: 1, action: { type: 'call' } },
      { kind: 'deal', cards: '4s' },
      { kind: 'act', seat: 1, action: { type: 'check' } },
      { kind: 'act', seat: 0, action: { type: 'check' } },
    ],
  },
};

const renderRunner = (locale: 'ja' | 'en' = 'ja', p: Practice = practice) => {
  const onFinish = vi.fn();
  const go = vi.fn();
  render(
    <I18nProvider value={createTranslator(locale)}>
      <PracticeRunner practice={p} onFinish={onFinish} go={go} />
    </I18nProvider>,
  );
  return { onFinish, go };
};

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const actions = () => screen.queryAllByRole('button', { name: /^(フォールド|チェック|コール|ベット|レイズ|オールイン)/ });

const checksToRiver = (first: number, second: number, third?: number): Practice['script']['events'] =>
  ['2c 7d 9h', '3s', 'Jd'].flatMap((cards) => [
    { kind: 'deal' as const, cards },
    ...[first, second, third].flatMap((seat) => (seat === undefined ? [] : [{ kind: 'act' as const, seat, action: { type: 'check' as const } }])),
  ]);

const three = (stacks: number[], holes: string[], events: Practice['script']['events'], hero: number): Practice => ({
  id: 'p3',
  title: t('Three'),
  script: {
    seats: stacks.map((stack, i) => ({ name: i === hero ? { ja: 'あなた', en: 'You' } : t(`P${i}`), stack })),
    hero,
    button: 0,
    sb: 50,
    bb: 100,
    holes,
    events,
  },
});

describe('PracticeRunner', () => {
  it('waits for 次へ until it is the hero’s turn, then shows all five actions', () => {
    renderRunner();
    expect(actions()).toHaveLength(0);
    click('次へ');
    expect(screen.getByText('Your turn first')).toBeTruthy();
    expect(actions().map((b) => b.textContent)).toEqual(['フォールド', 'チェック', 'コール 50', 'レイズ', 'オールイン 950']);
  });

  it('explains why an action is not allowed and lets the hero choose again', () => {
    renderRunner();
    click('次へ');
    click('チェック');
    expect(screen.getByRole('status').textContent).toBe('いまは 100 が賭けられているので、チェックはできません。');
    expect(actions()).toHaveLength(5);
    click(/^コール/);
    expect(screen.getByText('あなた：50 をコール')).toBeTruthy();
  });

  it('a legal choice that is off the script plays the script’s choice', () => {
    renderRunner();
    click('次へ');
    click('フォールド');
    expect(screen.getByRole('status').textContent).toBe('今回は流れを見るために台本どおり進めます');
    expect(screen.getByText('あなた：50 をコール')).toBeTruthy();
    expect(actions()).toHaveLength(0);
  });

  it('the scripted choice plays on without a notice', () => {
    renderRunner();
    click('次へ');
    click(/^コール/);
    expect(screen.queryByRole('status')).toBeNull();
    click('次へ');
    expect(screen.getByText('Villain：チェック')).toBeTruthy();
    expect(screen.getByText('Villain checks back')).toBeTruthy();
  });

  it('a bet shows the scripted amount once chosen', () => {
    renderRunner();
    click('次へ');
    click(/^コール/);
    for (let i = 0; i < 3; i++) click('次へ');
    click(/^コール/);
    click('次へ');
    click('次へ');
    expect(button('ベット')).toBeTruthy();
    click('ベット');
    expect(screen.getByText('あなた：200 をベット')).toBeTruthy();
  });

  it('shows who won the pot and finishes once', () => {
    const { onFinish, go } = renderRunner();
    click('次へ');
    click(/^コール/);
    for (let i = 0; i < 3; i++) click('次へ');
    click(/^コール/);
    click('次へ');
    click('次へ');
    click('ベット');
    click('次へ');
    click('次へ');
    click('次へ');
    click('チェック');
    expect(onFinish).not.toHaveBeenCalled();
    click('結果を見る');
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish).toHaveBeenCalledWith(1, 1);
    expect(screen.getByText('ポット 800：Villain')).toBeTruthy();
    expect(screen.getByText(/Villain：ワンペア/)).toBeTruthy();
    click('目次へ戻る');
    expect(go).toHaveBeenLastCalledWith({ page: 'toc' });
  });

  it('explains that a short all-in does not let a player who already acted raise', () => {
    const p = three(
      [1000, 250, 1000],
      ['Ah Kd', 'Qs Qc', '8h 8d'],
      [
        { kind: 'act', seat: 0, action: { type: 'raise', to: 200 } },
        { kind: 'act', seat: 1, action: { type: 'all-in' } },
        { kind: 'act', seat: 2, action: { type: 'call' } },
        { kind: 'act', seat: 0, action: { type: 'call' } },
        ...checksToRiver(2, 0),
      ],
      0,
    );
    renderRunner('ja', p);
    click('レイズ');
    click('次へ');
    click('次へ');
    click('レイズ');
    expect(screen.getByRole('status').textContent).toBe('レイズ額に届かないオールインのあとは、すでにアクションした人はレイズできません。');
    click('オールイン');
    expect(screen.getByRole('status').textContent).toBe('レイズ額に届かないオールインのあとは、すでにアクションした人はレイズできません。');
    click(/^コール 50/);
    expect(screen.getByText('あなた：50 をコール')).toBeTruthy();
  });

  it('says bet, not raise, when nothing is bet and the stack is under the big blind', () => {
    const p = three(
      [1000, 1000, 150],
      ['Ah Kd', 'Qs Qc', '8h 8d'],
      [
        { kind: 'act', seat: 0, action: { type: 'call' } },
        { kind: 'act', seat: 1, action: { type: 'call' } },
        { kind: 'act', seat: 2, action: { type: 'check' } },
        ...checksToRiver(1, 2, 0),
      ],
      2,
    );
    renderRunner('ja', p);
    click('次へ');
    click('次へ');
    click('チェック');
    click('次へ');
    click('次へ');
    click('ベット');
    expect(screen.getByRole('status').textContent).toBe('ベットは 100 以上にする決まりですが、チップが足りないのでベットはできません。');
  });

  it('quits to the contents', () => {
    const { go } = renderRunner();
    click('× やめる');
    expect(go).toHaveBeenCalledWith({ page: 'toc' });
  });

  it('speaks English', () => {
    renderRunner('en');
    click('Next');
    click('Check');
    expect(screen.getByRole('status').textContent).toBe('You cannot check: there is a bet of 100.');
    click('Fold');
    expect(screen.getByRole('status').textContent).toBe('This time we will follow the script so you can see how the hand plays out.');
    expect(screen.getByText('You: call 50')).toBeTruthy();
  });
});
