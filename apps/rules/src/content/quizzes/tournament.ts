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
];

export const TOURNAMENT_QUIZ: Quiz = {
  id: 'tournament',
  title: { ja: 'トーナメントのクイズ', en: 'Tournament quiz' },
  questions,
};
