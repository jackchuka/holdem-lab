import type { IllustrationId, Option, Question, Quiz, Text } from '../types';

const tx = (ja: string, en: string): Text => ({ ja, en });
const opt = (ja: string, en: string): Option => ({ label: { ja, en } });
const picOpt = (illustration: IllustrationId, ja: string, en: string): Option => ({ illustration, label: { ja, en } });

const ACTIONS: Option[] = [
  opt('フォールド', 'Fold'),
  opt('チェック', 'Check'),
  opt('コール', 'Call'),
  opt('ベット', 'Bet'),
  opt('レイズ', 'Raise'),
];

const tableFigure = (id: 'table-order-preflop' | 'table-order-flop') =>
  ({
    kind: 'illustration',
    id,
    caption: tx('テーブルを上から見たところ。順番は時計回り', 'The table from above. Play moves clockwise'),
  }) as const;

const questions: Question[] = [
  {
    id: 'ten',
    lesson: 'cards',
    kind: 'choice',
    prompt: tx('「T」と書かれたカードの数字は？', 'What number is a card written as "T"?'),
    options: [opt('1', '1'), opt('10', '10'), opt('11', '11'), opt('13', '13')],
    answer: [1],
    why: tx(
      'T は 10 のことです。すべてのランクを1文字で書けるように、10 を T と書きます。',
      'T stands for 10. Writing it as T lets every rank fit in one character.',
    ),
  },
  {
    id: 'top-rank',
    lesson: 'cards',
    kind: 'choice',
    prompt: tx('一番強いランクは？', 'Which rank is the highest?'),
    options: [opt('K', 'K'), opt('A', 'A'), opt('2', '2'), opt('スートによって変わる', 'It depends on the suit')],
    answer: [1],
    why: tx(
      'A が一番強いランクです。スートに強さの差はありません。',
      'The ace is the highest rank. Suits have no ranking.',
    ),
  },
  {
    id: 'flush-vs-straight',
    lesson: 'hand-rankings',
    kind: 'compare',
    a: 'Kh 9h 7h 4h 2h',
    b: 'Ts 9d 8c 7d 6s',
    why: tx(
      'A はフラッシュ、B はストレートです。フラッシュはストレートより強い役です。',
      'A is a flush and B is a straight. A flush beats a straight.',
    ),
  },
  {
    id: 'trips-vs-two-pair',
    lesson: 'hand-rankings',
    kind: 'compare',
    a: 'As Ah Kd Kc 9s',
    b: '5s 5h 5d Kh 2c',
    why: tx(
      'A はツーペア、B はスリーカードです。ランクが低くても、スリーカードはツーペアより強い役です。',
      'A is two pair and B is three of a kind. Even with lower cards, three of a kind beats two pair.',
    ),
  },
  { id: 'best-flush', lesson: 'best-five', kind: 'best-hand', hole: 'Ah 6h', board: 'Kh 9h 2h 7c 8s' },
  { id: 'best-full-house', lesson: 'best-five', kind: 'best-hand', hole: '8d 3c', board: '8s 8h Kd Kc 2s' },
  {
    id: 'kicker',
    lesson: 'ties',
    kind: 'compare',
    a: 'Kd Qc',
    b: 'Ks Jh',
    board: 'Kh Ts 7d 4c 2s',
    why: tx(
      'どちらも K のワンペアです。キッカーを比べると Q が J より高いので、A の勝ちです。',
      'Both have a pair of kings. Comparing kickers, the queen beats the jack, so A wins.',
    ),
  },
  {
    id: 'board-plays',
    lesson: 'ties',
    kind: 'compare',
    a: 'Qc 2d',
    b: 'Jh 3s',
    board: '9s 9d 5c 5h Kd',
    why: tx(
      '2人とも、一番強い5枚はボードの 9、9、5、5、K のツーペアです。手札の Q と J は K より低いので使われず、引き分けになります。',
      'For both players, the best five are the board itself: 9, 9, 5, 5, K. The queen and jack are lower than the king, so they do not play, and it is a tie.',
    ),
  },
  {
    id: 'first-preflop',
    lesson: 'hand-flow',
    kind: 'choice',
    prompt: tx(
      'カードが配られました。プリフロップで最初にアクションするのは誰？',
      'The cards are dealt. Who acts first preflop?',
    ),
    figure: tableFigure('table-order-preflop'),
    options: [
      opt('ボタンの人', 'The button'),
      opt('SB の人', 'The small blind'),
      opt('BB の人', 'The big blind'),
      opt('BB の左隣の人', 'The player to the left of the big blind'),
    ],
    answer: [3],
    why: tx(
      'プリフロップは BB の左隣の人から始まり、時計回りに進みます。BB が一番最後です。',
      'Preflop starts with the player to the left of the big blind and goes clockwise. The big blind acts last.',
    ),
  },
  {
    id: 'first-flop',
    lesson: 'hand-flow',
    kind: 'choice',
    prompt: tx(
      'フロップが出ました。全員がまだハンドに残っています。最初にアクションするのは誰？',
      'The flop is out and everyone is still in the hand. Who acts first?',
    ),
    figure: tableFigure('table-order-flop'),
    options: [
      opt('ボタンの人', 'The button'),
      opt('SB の人', 'The small blind'),
      opt('BB の人', 'The big blind'),
      opt('BB の左隣の人', 'The player to the left of the big blind'),
    ],
    answer: [1],
    why: tx(
      'フロップからは、ボタンの左側で残っている一番近い人から始まります。全員残っていれば SB の人です。',
      'From the flop on, the first player still in to the left of the button starts. With everyone in, that is the small blind.',
    ),
  },
  {
    id: 'facing-bet',
    lesson: 'your-turn',
    kind: 'choice',
    prompt: tx(
      'フロップで、自分より前の人が 200 をベットしました。自分が選べるアクションは？',
      'On the flop, a player before you bets 200. Which actions can you choose?',
    ),
    options: ACTIONS,
    answer: [0, 2, 4],
    why: tx(
      'すでにベットがあるので、チェックと最初のベットはできません。選べるのはフォールド、コール、レイズです。',
      'Someone has already bet, so you cannot check or open the betting. You can fold, call or raise.',
    ),
  },
  {
    id: 'min-raise',
    lesson: 'your-turn',
    kind: 'choice',
    prompt: tx(
      'BB は 100 です。フロップで前の人が 300 をベットしました。レイズするなら、合計で最低いくら？',
      'The big blind is 100. On the flop, a player before you bets 300. If you raise, what is the smallest total you can raise to?',
    ),
    options: [opt('400', '400'), opt('500', '500'), opt('600', '600'), opt('900', '900')],
    answer: [2],
    why: tx(
      'レイズは、直前のベットで増えた 300 以上を上乗せします。300 に 300 を足して、合計 600 以上です。',
      'A raise must add at least the 300 the last bet added. 300 plus 300 makes at least 600.',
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
  {
    id: 'peek',
    lesson: 'handling-cards',
    kind: 'choice',
    prompt: tx('どの見方がいい？', 'Which is the right way to look at your cards?'),
    options: [
      picOpt('peek-bad-lift', '持ち上げて見る', 'Picking them up'),
      picOpt('peek-corner', '覆ったまま角をめくる', 'Covering them and lifting a corner'),
    ],
    answer: [1],
    why: tx(
      'テーブルに置いたまま両手で覆い、角を少しだけめくって見ます。持ち上げると隣の人から見えてしまいます。',
      'Keep the cards on the table, cover them and lift just a corner. Picking them up lets your neighbor see them.',
    ),
  },
  {
    id: 'fold',
    lesson: 'handling-cards',
    kind: 'choice',
    prompt: tx('どのフォールドがいい？', 'Which is the right way to fold?'),
    options: [
      picOpt('fold-slide', '伏せたまま前へ滑らせる', 'Sliding them forward face down'),
      picOpt('fold-bad-throw', '前へ投げる', 'Tossing them in'),
    ],
    answer: [0],
    why: tx(
      '「フォールド」と言い、2枚を伏せたままディーラーの方へ滑らせます。投げると表が見えることがあります。',
      'Say "fold" and slide both cards face down toward the dealer. Tossed cards can land face up.',
    ),
  },
  {
    id: 'string-bet',
    lesson: 'table-manners',
    kind: 'choice',
    prompt: tx(
      '前の人が 200 をベットしました。あなたは何も言わずに、まず 200 を出し、続けてさらに 400 を出しました。これは何として扱われる？',
      'A player bets 200. Without saying anything, you push in 200, then go back and add 400 more. How is this treated?',
    ),
    figure: {
      kind: 'illustration',
      id: 'chips-string-bet',
      caption: tx('チップを2回に分けて前へ出す', 'Chips brought forward in two trips'),
    },
    options: [
      opt('600 へのレイズ', 'A raise to 600'),
      opt('200 のコール', 'A call of 200'),
      opt('フォールド', 'A fold'),
    ],
    answer: [1],
    why: tx(
      'チップを分けて出すストリングベットでは、最初に出した 200 しか認められないので、コールになります。',
      'This is a string bet, so only the first 200 counts, and it is a call.',
    ),
  },
  {
    id: 'single-big-chip',
    lesson: 'table-manners',
    kind: 'choice',
    prompt: tx(
      '前の人が 200 をベットしました。あなたは何も言わずに、1000 のチップを1枚だけ出しました。これは何として扱われる？',
      'A player bets 200. Without saying anything, you put in a single 1000 chip. How is this treated?',
    ),
    options: [
      opt('1000 へのレイズ', 'A raise to 1000'),
      opt('200 のコール', 'A call of 200'),
      opt('400 へのレイズ', 'A raise to 400'),
    ],
    answer: [1],
    why: tx(
      '大きいチップを1枚だけ黙って出すと、コールとして扱われ、差額の 800 が戻ります。レイズしたいときは先に言います。',
      'A single big chip put in silently is a call, and you get 800 back. To raise, say so first.',
    ),
  },
];

export const BASICS_QUIZ: Quiz = {
  id: 'basics',
  title: { ja: '基本ルールのクイズ', en: 'Basics quiz' },
  questions,
};
