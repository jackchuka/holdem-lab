import { CLOCK_SCREEN } from '../lessons/tournament';
import type { Option, Question, Quiz, Text } from '../types';

const tx = (ja: string, en: string): Text => ({ ja, en });
const opt = (ja: string, en: string): Option => ({ label: { ja, en } });

const questions: Question[] = [
  {
    id: 'no-chips',
    lesson: 'how-tournaments-work',
    kind: 'choice',
    prompt: tx('トーナメントでチップがなくなったらどうなる？', 'What happens when you run out of chips in a tournament?'),
    options: [
      opt('トーナメントから抜ける（脱落）', 'You are out of the tournament'),
      opt('BB の額だけもらって続ける', 'You get one big blind and keep playing'),
      opt('次のハンドだけ休んで戻る', 'You sit out one hand and come back'),
    ],
    answer: [0],
    why: tx(
      'チップがなくなった時点で脱落です。買い直して戻れる（リバイ）かは主催者が決めます。',
      'Running out of chips means you are out. Whether you can buy back in (a rebuy) is up to the host.',
    ),
  },
  {
    id: 'finishing-place',
    lesson: 'how-tournaments-work',
    kind: 'choice',
    prompt: tx(
      '6人のトーナメントで、あなたは3番目に脱落しました。順位は？',
      'In a six-player tournament, you are the third player to go out. Where do you finish?',
    ),
    options: [opt('3位', '3rd'), opt('4位', '4th'), opt('5位', '5th'), opt('6位', '6th')],
    answer: [1],
    why: tx(
      '最初に脱落した人が6位、2番目が5位なので、3番目は4位です。',
      'The first player out finishes 6th and the second 5th, so the third finishes 4th.',
    ),
  },
  {
    id: 'heads-up',
    lesson: 'how-tournaments-work',
    kind: 'choice',
    prompt: tx(
      '残りが2人になりました。ボタンの人について、正しいものは？',
      'Two players are left. Which is true for the player on the button?',
    ),
    options: [
      opt('SB を出し、プリフロップで先にアクションする', 'Posts the small blind and acts first preflop'),
      opt('BB を出し、プリフロップで後にアクションする', 'Posts the big blind and acts last preflop'),
      opt('ブラインドを出さない', 'Posts no blind'),
    ],
    answer: [0],
    why: tx(
      '2人だけのときは、ボタンの人が SB を出し、プリフロップでは先に、フロップからは後にアクションします。',
      'With two players, the button posts the small blind, acts first preflop, and acts last from the flop on.',
    ),
  },
  {
    id: 'bb-pays',
    lesson: 'blinds-go-up',
    kind: 'choice',
    prompt: tx(
      'Clock がこの画面のとき、BB の人が出すのは合わせていくら？',
      'With Clock showing this screen, how much does the big blind player put in altogether?',
    ),
    figure: CLOCK_SCREEN,
    options: [opt('200', '200'), opt('400', '400'), opt('800', '800'), opt('1200', '1200')],
    answer: [2],
    why: tx(
      'BB の 400 と、BB アンティの 400 の両方を出すので、合わせて 800 です。',
      'The big blind player puts in the big blind of 400 and the ante of 400, so 800 in all.',
    ),
  },
  {
    id: 'level-change',
    lesson: 'blinds-go-up',
    kind: 'choice',
    prompt: tx(
      'ハンドの途中で、Clock が次のレベルに変わりました。新しいブラインドになるのはいつ？',
      'In the middle of a hand, Clock moves to the next level. When do the new blinds apply?',
    ),
    options: [
      opt('すぐに。いまのハンドも新しい額にする', 'Right away, even in the current hand'),
      opt('次のハンドから', 'From the next hand'),
      opt('次の休憩のあとから', 'After the next break'),
    ],
    answer: [1],
    why: tx(
      'いまのハンドは前の額のまま最後まで続け、新しい額は次のハンドからです。',
      'The current hand finishes at the old amounts. The new blinds start with the next hand.',
    ),
  },
  {
    id: 'short-call',
    lesson: 'all-in',
    kind: 'choice',
    prompt: tx(
      '前の人が 1000 をベットしました。あなたのチップは 300 しかありません。選べるのは？',
      'A player bets 1000. You have only 300 chips. What can you do?',
    ),
    options: [
      opt('フォールド', 'Fold'),
      opt('300 を全部出して、オールインでコール', 'Put in all 300 and call all-in'),
      opt('1000 に足りないので、コールはできない', 'You cannot call, because you do not have 1000'),
    ],
    answer: [0, 1],
    why: tx(
      '足りなくても、残りを全部出せばオールインでコールできます。もちろんフォールドもできます。',
      'Even when you are short, you can call all-in with everything you have. Folding is also allowed.',
    ),
  },
  {
    id: 'all-in-max',
    lesson: 'all-in',
    kind: 'choice',
    prompt: tx(
      'B が 1500 をベットし、チップが 400 しかない A は、オールインでコールしました。2人だけの勝負で、ブラインドは考えないものとします。A が勝ったら、A がもらえるのはいくら？',
      'B bets 1500, and A, who has only 400, calls all-in. Only the two of them are in, and ignore the blinds. If A wins, how much does A get?',
    ),
    options: [opt('400', '400'), opt('800', '800'), opt('1500', '1500'), opt('1900', '1900')],
    answer: [1],
    why: tx(
      'A が B からもらえるのは、自分が賭けた 400 までです。自分の 400 と合わせて 800 で、B の残りの 1100 は B に戻ります。',
      "A can win only 400 from B, the amount A put in. With A's own 400 that makes 800, and B's other 1100 goes back to B.",
    ),
  },
  {
    id: 'side-pot',
    lesson: 'side-pots',
    kind: 'choice',
    prompt: tx(
      'A は 100 でオールインし、B と C は 300 ずつ賭けました。ショーダウンで、役は A が一番強く、次が B、一番弱いのが C でした。誰がいくらもらえる？',
      'A is all-in for 100, and B and C each put in 300. At showdown A has the best hand, B the second best and C the worst. Who gets what?',
    ),
    figure: {
      kind: 'illustration',
      id: 'side-pot',
      caption: tx('メインポット 300 と、サイドポット 400', 'A main pot of 300 and a side pot of 400'),
    },
    options: [
      opt('A が 700', 'A gets 700'),
      opt('A が 300、B が 400', 'A gets 300 and B gets 400'),
      opt('A が 300、B と C が 200 ずつ', 'A gets 300, and B and C get 200 each'),
      opt('B が 700', 'B gets 700'),
    ],
    answer: [1],
    why: tx(
      'A はメインポットの 300 だけをもらえます。サイドポットの 400 は、B と C のうち強い B のものです。',
      'A can win only the main pot of 300. The side pot of 400 goes to B, the better hand of B and C.',
    ),
  },
];

export const TOURNAMENT_QUIZ: Quiz = {
  id: 'tournament',
  title: { ja: 'トーナメントのクイズ', en: 'Tournament quiz' },
  questions,
};
