import type { Action, ScriptEvent } from '../practice/script';
import type { Practice, Text } from './types';

const name = (ja: string, en: string): Text => ({ ja, en });
const say = (ja: string, en: string): ScriptEvent => ({ kind: 'say', text: { ja, en } });
const deal = (cards: string): ScriptEvent => ({ kind: 'deal', cards });
const act = (seat: number, action: Action, note?: [string, string]): ScriptEvent =>
  note ? { kind: 'act', seat, action, note: { ja: note[0], en: note[1] } } : { kind: 'act', seat, action };

const YOU = name('あなた', 'You');

const basicHand: Practice = {
  id: 'basic-hand',
  title: { ja: '基本の1ハンド', en: 'A basic hand' },
  script: {
    seats: [
      { name: YOU, stack: 5000 },
      { name: name('ケン', 'Ken'), stack: 5000 },
      { name: name('ユイ', 'Yui'), stack: 5000 },
      { name: name('ソウタ', 'Sota'), stack: 5000 },
    ],
    hero: 0,
    button: 1,
    sb: 50,
    bb: 100,
    holes: ['Ah Qd', null, 'Qc Jc', null],
    events: [
      say(
        'ボタンはケンです。左隣のユイが SB の 50、その左隣のソウタが BB の 100 を出しました。プリフロップは BB の左隣、あなたから始まります。',
        'Ken has the button. Yui, on his left, posts the small blind of 50, and Sota, next to her, posts the big blind of 100. Preflop starts with the player left of the big blind: you.',
      ),
      say(
        'BB の 100 がすでに賭けられているものとして扱うので、チェックはできません。レイズするなら合計 200 以上です。',
        'The big blind counts as a bet of 100, so you cannot check. A raise must make it at least 200 in total.',
      ),
      act(0, { type: 'raise', to: 300 }),
      act(1, { type: 'fold' }),
      act(2, { type: 'call' }, [
        'ユイは SB の 50 をすでに出しているので、足りない 250 だけを足します。',
        'Yui already has the 50 small blind in, so she adds only the 250 she is short.',
      ]),
      act(3, { type: 'call' }, ['ソウタは BB の 100 に 200 を足してそろえます。', 'Sota adds 200 to his 100 big blind to match.']),
      deal('Qs 8h 3c'),
      say(
        'フロップでは、ボタンの左側で残っている一番近い人から始めます。ケンは降りたので、ユイからです。',
        'From the flop on, the first player still in to the left of the button goes first. Ken folded, so Yui starts.',
      ),
      act(2, { type: 'check' }),
      act(3, { type: 'check' }),
      say(
        'まだ誰も賭けていないので、チェックかベットを選べます。ベットの最低額は BB と同じ 100 です。',
        'No one has bet yet, so you can check or bet. The smallest bet is the big blind, 100.',
      ),
      act(0, { type: 'bet', to: 400 }),
      act(2, { type: 'call' }),
      act(3, { type: 'fold' }),
      deal('5d'),
      act(2, { type: 'check' }, ['ターン。ユイはチェックしました。', 'The turn. Yui checks.']),
      act(0, { type: 'check' }),
      deal('2h'),
      act(2, { type: 'bet', to: 600 }, [
        'リバー。ユイが 600 をベットしました。賭けがあるので、チェックはできません。',
        'The river. Yui bets 600. There is a bet now, so checking is not an option.',
      ]),
      act(0, { type: 'call' }),
      say(
        'ショーダウンです。2人とも Q のワンペアですが、残りの1枚目（キッカー）が A のあなたが、J のユイに勝ちます。',
        'Showdown. You both have a pair of queens, but your next card, the kicker, is an ace, which beats her jack.',
      ),
    ],
  },
};

const tournamentHand: Practice = {
  id: 'tournament-hand',
  title: { ja: 'トーナメントの1ハンド', en: 'A tournament hand' },
  script: {
    seats: [
      { name: YOU, stack: 6000 },
      { name: name('ハル', 'Haru'), stack: 1600 },
      { name: name('メイ', 'Mei'), stack: 8000 },
    ],
    hero: 0,
    button: 0,
    sb: 200,
    bb: 400,
    bbAnte: 400,
    holes: ['Kh Qh', 'Ah As', 'Jc Jd'],
    events: [
      say(
        'ブラインドは 200 / 400、アンティ 400 のレベルです。ボタンはあなた。ハルが SB の 200、メイが BB の 400 と、BB アンティの 400 を出しました。アンティはそのままポットに入ります。',
        'The level is 200 / 400 with an ante of 400. You have the button. Haru posts the small blind of 200, and Mei posts the big blind of 400 plus the big blind ante of 400. The ante goes straight into the pot.',
      ),
      say(
        'アンティは BB とは別なので、コールに必要なのは BB の 400 だけです。3人なので、プリフロップは BB の左隣のあなたから。',
        'The ante is separate from the big blind, so a call is still just 400. With three players, preflop starts left of the big blind, with you.',
      ),
      act(0, { type: 'raise', to: 2000 }),
      act(1, { type: 'call' }, [
        'ハルは 1600 しか持っていないので、残りを全部出してオールインでコールします。',
        'Haru has only 1600, so she puts in everything she has and calls all-in.',
      ]),
      act(2, { type: 'call' }),
      say(
        'ハルの 1600 で線を引きます。3人から 1600 ずつとアンティを合わせた 5200 がメインポット、あなたとメイが 1600 を超えて出した 400 ずつがサイドポットです。',
        "Draw a line at Haru's 1600. The main pot is 1600 from each of the three plus the ante, 5200. The 400 each that you and Mei put in beyond that starts a side pot.",
      ),
      deal('Kd 9h 4c'),
      say(
        'ハルはオールインなので、もうアクションしません。フロップはボタンの左側でまだアクションできるメイからです。',
        'Haru is all-in and takes no more actions. On the flop, Mei, the first player left of the button who can still act, goes first.',
      ),
      act(2, { type: 'bet', to: 2000 }, [
        'メイの 2000 のベットは、ハルが参加できないサイドポットに入ります。',
        "Mei's bet of 2000 goes into the side pot, which Haru cannot win.",
      ]),
      act(0, { type: 'call' }),
      deal('7s'),
      act(2, { type: 'check' }),
      act(0, { type: 'check' }),
      deal('2d'),
      act(2, { type: 'check' }),
      act(0, { type: 'check' }),
      say(
        'ショーダウンです。メインポットは3人で争い、A のワンペアのハルがもらいます。サイドポットはあなたとメイで争い、K のワンペアのあなたが J のワンペアのメイに勝ちます。',
        'Showdown. All three play for the main pot, and Haru wins it with a pair of aces. Only you and Mei play for the side pot, and your pair of kings beats her pair of jacks.',
      ),
    ],
  },
};

export const PRACTICES: Practice[] = [basicHand, tournamentHand];
