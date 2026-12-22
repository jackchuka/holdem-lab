import { useMemo, useState } from 'react';
import { parseCards } from '@holdem-lab/engine';
import { PlayingCard } from '@holdem-lab/ui';
import { tx } from '../content/text';
import type { Practice } from '../content/types';
import { useI18n, type Translator } from '../i18n/i18n';
import { PracticeTable } from '../illustrations/practice-table';
import { replay, type Action, type Frame, type HandScript } from '../practice/script';
import { live, minRaiseTo, raiseBlock, type Legal, type TableState } from '../practice/table';
import { categoryWithRoyal, handName } from '../quiz/grade';
import type { Route } from '../route';

type Props = { practice: Practice; onFinish: (correct: number, total: number) => void; go: (r: Route) => void };

type Choice = 'fold' | 'check' | 'call' | 'raise' | 'all-in';
const CHOICES: Choice[] = ['fold', 'check', 'call', 'raise', 'all-in'];

const choiceOf = (a: Action): Choice => (a.type === 'bet' ? 'raise' : a.type);

function raiseRefusal(state: TableState, { t }: Translator): string {
  const block = raiseBlock(state);
  if (block === 'acted') return t('practice.noReraise');
  if (block === 'alone') return t('practice.noRaiseAlone');
  return state.currentBet === 0 ? t('practice.noBet', { amount: state.bb }) : t('practice.noRaise', { amount: minRaiseTo(state) });
}

function refusal(choice: Choice, legal: Legal, state: TableState, i18n: Translator): string | null {
  const { t } = i18n;
  if (choice === 'check' && !legal.check) return t('practice.noCheck', { amount: state.currentBet });
  if (choice === 'call' && legal.call === null) return t('practice.noCall');
  if (choice === 'raise' && !legal.bet && !legal.raise) return raiseRefusal(state, i18n);
  if (choice === 'all-in' && legal.allIn === null) return raiseRefusal(state, i18n);
  return null;
}

function narrate(frames: Frame[], index: number, script: HandScript, { t, locale }: Translator): string {
  const { event, state } = frames[index];
  if (!event) return t('practice.start');
  if (event.kind === 'say') return tx(event.text, locale);
  if (event.kind === 'deal') return t(`practice.deal.${state.street as 'flop' | 'turn' | 'river'}`);
  const name = tx(script.seats[event.seat].name, locale);
  const before = frames[index - 1].state;
  const added = state.committed[event.seat] - before.committed[event.seat];
  const allIn = state.allIn[event.seat];
  switch (event.action.type) {
    case 'fold':
      return t('practice.says.fold', { name });
    case 'check':
      return t('practice.says.check', { name });
    case 'call':
      return t(allIn ? 'practice.says.callAllIn' : 'practice.says.call', { name, amount: allIn ? state.committed[event.seat] : added });
    default:
      if (allIn) return t('practice.says.allIn', { name, amount: state.committed[event.seat] });
      return t(event.action.type === 'bet' ? 'practice.says.bet' : 'practice.says.raise', { name, amount: state.committed[event.seat] });
  }
}

// Once no more betting can happen, everyone still in turns their cards up before the rest is dealt.
function revealed(frame: Frame): number[] {
  if (frame.showdown) return frame.showdown.shown;
  const s = frame.state;
  const players = live(s);
  const canBet = players.filter((i) => !s.allIn[i]);
  return s.toAct === -1 && players.length > 1 && canBet.length <= 1 ? players : [];
}

const paidOut = (s: TableState, stacks: number[]): TableState => ({
  ...s,
  stacks,
  committed: stacks.map(() => 0),
  contributed: stacks.map(() => 0),
  antes: stacks.map(() => 0),
  allIn: stacks.map(() => false),
  toAct: -1,
});

export function PracticeRunner({ practice, onFinish, go }: Props) {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const { script } = practice;
  const frames = useMemo(() => replay(script), [script]);
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const frame = frames[index];
  const last = index === frames.length - 1;
  const name = (seat: number) => tx(script.seats[seat].name, locale);

  const advance = (message: string | null = null) => {
    setNotice(message);
    setIndex(index + 1);
  };
  const choose = (choice: Choice) => {
    const reason = refusal(choice, frame.legal!, frame.state, i18n);
    if (reason) setNotice(reason);
    else advance(choice === choiceOf(frame.next!) ? null : t('practice.offScript'));
  };
  const finish = () => {
    onFinish(1, 1);
    setDone(true);
  };

  const header = (
    <div className="quiz-bar">
      <button className="link-button" onClick={() => go({ page: 'toc' })}>
        {t('quiz.quit')}
      </button>
      <h2 className="quiz-title">{tx(practice.title, locale)}</h2>
    </div>
  );

  const hole = script.holes[script.hero];
  const heroHand = hole && (
    <div className="quiz-context">
      <span className="quiz-context-label">{t('practice.yourHand')}</span>
      <span className="card-row">
        {parseCards(hole).map((c, i) => (
          <PlayingCard key={i} card={c} size="sm" />
        ))}
      </span>
    </div>
  );

  if (done) {
    const end = frames[frames.length - 1].showdown!;
    const contested = end.awards.filter((a) => a.eligible.length > 1 || end.shown.length === 0);
    const potName = (k: number) =>
      contested.length === 1 ? t('practice.potName') : k === 0 ? t('practice.mainPot') : contested.length === 2 ? t('practice.sidePot') : t('practice.sidePotN', { n: k });
    const joiner = locale === 'ja' ? '・' : ', ';
    return (
      <section className="quiz practice">
        {header}
        <PracticeTable script={script} state={paidOut(frames[frames.length - 1].state, end.stacks)} reveal={end.shown} />
        <h3 className="practice-heading">{t('practice.result')}</h3>
        <ul className="practice-awards">
          {end.awards.map((a, k) => {
            if (!contested.includes(a)) return <li key={k}>{t('practice.returned', { amount: a.amount, name: name(a.eligible[0]) })}</li>;
            const winners = a.winners.map(name).join(joiner);
            const split = a.winners.length > 1 ? t('practice.splitEach', { amount: Math.floor(a.amount / a.winners.length) }) : '';
            return <li key={k}>{t('practice.award', { pot: potName(contested.indexOf(a)), amount: a.amount, winners }) + split}</li>;
          })}
        </ul>
        {end.shown.length > 0 && (
          <>
            <h3 className="practice-heading">{t('practice.hands')}</h3>
            <ul className="practice-awards">
              {end.shown.map((seat) => (
                <li key={seat}>{t('practice.hand', { name: name(seat), hand: handName(categoryWithRoyal(end.ranks[seat]!), locale) })}</li>
              ))}
            </ul>
          </>
        )}
        <button className="btn primary" onClick={() => go({ page: 'toc' })}>
          {t('quiz.toToc')}
        </button>
      </section>
    );
  }

  const event = frame.event;
  const legal = frame.legal;
  const facing = frame.state.currentBet > 0;
  const label = (c: Choice) => {
    if (c === 'call') return legal?.call ? t('practice.btn.callAmount', { amount: legal.call }) : t('practice.btn.call');
    if (c === 'raise') return t(facing ? 'practice.btn.raise' : 'practice.btn.bet');
    if (c === 'all-in') return legal?.allIn == null ? t('practice.btn.allInPlain') : t('practice.btn.allIn', { amount: legal.allIn });
    return t(c === 'fold' ? 'practice.btn.fold' : 'practice.btn.check');
  };

  return (
    <section className="quiz practice">
      {header}
      <PracticeTable script={script} state={frame.state} reveal={revealed(frame)} />
      {heroHand}
      <div className="practice-say">
        <p>{narrate(frames, index, script, i18n)}</p>
        {event?.kind === 'act' && event.note && <p>{tx(event.note, locale)}</p>}
      </div>
      {notice && (
        <div className="quiz-result practice-notice" role="status">
          {notice}
        </div>
      )}
      {legal ? (
        <>
          <p className="practice-turn">{t('practice.yourTurn')}</p>
          <div className="practice-actions">
            {CHOICES.map((c) => (
              <button key={c} className="btn" onClick={() => choose(c)}>
                {label(c)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <button className="btn primary" onClick={last ? finish : () => advance()}>
          {t(last ? 'quiz.finish' : 'quiz.next')}
        </button>
      )}
    </section>
  );
}
