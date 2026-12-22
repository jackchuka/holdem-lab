import type { Block, IllustrationId, Lesson } from '../types';

const h = (ja: string, en: string): Block => ({ kind: 'heading', text: { ja, en } });
const p = (ja: string, en: string): Block => ({ kind: 'paragraph', text: { ja, en } });
const note = (ja: string, en: string): Block => ({ kind: 'callout', text: { ja, en } });
const cards = (c: string, ja: string, en: string): Block => ({ kind: 'cards', cards: c, caption: { ja, en } });
const pic = (id: IllustrationId, ja: string, en: string): Block => ({ kind: 'illustration', id, caption: { ja, en } });
const row = (c: string, name: [string, string], text: [string, string]): Block => ({
  kind: 'hand-row',
  name: { ja: name[0], en: name[1] },
  note: { ja: text[0], en: text[1] },
  cards: c,
});

const cardsLesson: Lesson = {
  id: 'cards',
  title: { ja: 'カードの基本', en: 'The cards' },
  blocks: [
    p(
      'テキサスホールデムは、ジョーカーを除いた52枚のトランプで遊びます。',
      "Texas Hold'em is played with a standard 52-card deck, without jokers.",
    ),
    h('4つのスート', 'Four suits'),
    p(
      'カードの模様をスートといいます。スペード（♠）、ハート（♥）、ダイヤ（♦）、クラブ（♣）の4種類があり、それぞれ13枚ずつです。',
      'The symbol on a card is its suit. There are four suits: spades (♠), hearts (♥), diamonds (♦) and clubs (♣), with 13 cards in each.',
    ),
    cards('As Ah Ad Ac', '左から、スペード、ハート、ダイヤ、クラブの A', 'The ace of spades, hearts, diamonds and clubs'),
    h('ランクの並び', 'Ranks'),
    p(
      'カードに書かれた数字や文字をランクといいます。強い順に、A、K、Q、J、10、9、8、7、6、5、4、3、2 です。A が一番強く、2 が一番弱いランクです。',
      'The number or letter on a card is its rank. From highest to lowest: A, K, Q, J, 10, 9, 8, 7, 6, 5, 4, 3, 2. The ace is the highest rank and the 2 is the lowest.',
    ),
    p(
      'A はエース、K はキング、Q はクイーン、J はジャックと読みます。K、Q、J の3つは人の絵が描かれているので、絵札と呼びます。',
      'A is the ace, K the king, Q the queen and J the jack. The king, queen and jack have pictures on them, so they are called face cards.',
    ),
    cards('As Ks Qs Js Ts', '左から A、K、Q、J、10', 'Ace, king, queen, jack and 10'),
    p(
      'ポーカーの本やアプリでは、10 を T の1文字で書くことがあります。T は10のことです。',
      'Poker books and apps often write the 10 as T, so that every rank is a single character. T means 10.',
    ),
    note(
      'A は 2 の下にもなります。5、4、3、2、A と続く5枚は、一番低いストレート（ランクが5つ続いた5枚の組み合わせ。次のレッスンで説明します）として使えます。',
      'The ace can also sit below the 2. The run 5, 4, 3, 2, A counts as the lowest straight (five ranks in a row; covered in the next lesson).',
    ),
    cards('5d 4c 3h 2s Ad', '5 から A までのストレート', 'A straight from 5 down to the ace'),
    note(
      'スートにも、赤と黒の色にも、強さの差はありません。スペードの A とハートの A は同じ強さです。',
      'Suits and colors have no ranking. The ace of spades and the ace of hearts are exactly equal.',
    ),
  ],
};

const handRankings: Lesson = {
  id: 'hand-rankings',
  title: { ja: '役の強さ', en: 'Hand rankings' },
  blocks: [
    p(
      '5枚のカードの組み合わせを役といいます。役は10種類あり、強い役を作った人が勝ちます。',
      'Five cards together make a hand. There are ten kinds of hands, and the higher one wins.',
    ),
    p('上にあるほど強い役です。', 'They are listed from strongest to weakest.'),
    row('As Ks Qs Js Ts', ['ロイヤルフラッシュ', 'Royal flush'], [
      '同じスートの A、K、Q、J、10。一番強い役です',
      'A, K, Q, J and 10 of one suit. The best possible hand',
    ]),
    row('9h 8h 7h 6h 5h', ['ストレートフラッシュ', 'Straight flush'], [
      '同じスートで、ランクが5つ続いている',
      'Five ranks in a row, all of one suit',
    ]),
    row('Qs Qh Qd Qc 7s', ['フォーカード', 'Four of a kind'], ['同じランクが4枚', 'Four cards of the same rank']),
    row('Kh Kd Kc 4s 4d', ['フルハウス', 'Full house'], [
      '同じランクの3枚と、別の同じランクの2枚',
      'Three of one rank and two of another',
    ]),
    row('Ad Jd 8d 6d 3d', ['フラッシュ', 'Flush'], [
      '同じスートが5枚。ランクは続いていなくてよい',
      'Five cards of one suit, in any order',
    ]),
    row('Ts 9d 8c 7h 6s', ['ストレート', 'Straight'], [
      'ランクが5つ続いている。スートはばらばらでよい',
      'Five ranks in a row, in any mix of suits',
    ]),
    row('7s 7h 7d Kc 2d', ['スリーカード', 'Three of a kind'], ['同じランクが3枚', 'Three cards of the same rank']),
    row('Js Jd 5c 5h As', ['ツーペア', 'Two pair'], [
      '同じランク2枚の組が2つ',
      'Two different pairs',
    ]),
    row('Ts Th Ac 8d 4s', ['ワンペア', 'One pair'], ['同じランク2枚の組が1つ', 'Two cards of the same rank']),
    row('Ah Js 8d 5c 3s', ['ハイカード', 'High card'], [
      'ペアなどの組み合わせが何もない。一番強いカードで比べる',
      'No pair or other combination. The highest card counts',
    ]),
    note(
      'フラッシュはストレートより強い役です。名前が似ていて取り違えやすいので、気をつけてください。',
      'A flush beats a straight. The two are easy to mix up, so take a second look.',
    ),
    note(
      'フルハウスはフラッシュより強く、スリーカードはツーペアより強い役です。',
      'A full house beats a flush, and three of a kind beats two pair.',
    ),
    note(
      'ロイヤルフラッシュは、A から 10 までのストレートフラッシュのことです。ストレートフラッシュの中で一番強いので、別の名前が付いています。',
      'A royal flush is simply the ace-high straight flush. It gets its own name because it is the highest one.',
    ),
  ],
};

const bestFive: Lesson = {
  id: 'best-five',
  title: { ja: '7枚から5枚を選ぶ', en: 'The best five of seven' },
  blocks: [
    p(
      'テキサスホールデムでは、各プレイヤーにカードが2枚ずつ伏せて配られます。この2枚を手札といい、自分だけが見られます。',
      'Each player is dealt two cards face down. These are your hole cards, and only you get to see them.',
    ),
    p(
      'テーブルの真ん中には、全員で共有するカードが最大5枚、表向きに並びます。この共有のカードをボードといいます。',
      'Up to five cards are dealt face up in the middle of the table. They belong to everyone and are called the board.',
    ),
    p(
      '役を作るときは、手札2枚とボード5枚の合わせて7枚から、一番強くなる5枚を選びます。残りの2枚は勝負に関係しません。',
      'Your hand is the best five cards you can make from seven: your two hole cards plus the five on the board. The other two cards play no part.',
    ),
    p(
      '手札は2枚とも使っても、1枚だけでも、まったく使わなくてもかまいません。',
      'You can use both hole cards, just one, or none at all.',
    ),
    h('例1：手札を2枚とも使う', 'Example 1: using both hole cards'),
    cards('Js Jd', '手札', 'Hole cards'),
    cards('Jc 8h 8s 3d Kc', 'ボード', 'Board'),
    p(
      '一番強い5枚は、J、J、J、8、8 のフルハウスです。手札の J を2枚とも使っています。',
      'The best five are J, J, J, 8, 8: a full house. Both jacks from your hand are in it.',
    ),
    h('例2：手札を1枚だけ使う', 'Example 2: using one hole card'),
    cards('Kd 3c', '手札', 'Hole cards'),
    cards('Ks Qh 8d 6c 5s', 'ボード', 'Board'),
    p(
      '一番強い5枚は、K、K、Q、8、6 のワンペアです。手札の 3 は、ボードのどのカードより弱いので使いません。',
      'The best five are K, K, Q, 8, 6: one pair of kings. Your 3 is lower than every board card, so it is left out.',
    ),
    h('例3：手札を使わない', 'Example 3: using no hole cards'),
    cards('9c 2d', '手札', 'Hole cards'),
    cards('As Kh Qd Jc Ts', 'ボード', 'Board'),
    p(
      'ボードだけで A から 10 までのストレートができています。手札を足しても、これより強い5枚にはなりません。',
      'The board alone is a straight from ace down to 10. Neither of your cards can improve it.',
    ),
    note(
      'ボードの5枚がそのまま一番強い役になるときは、ほかのプレイヤーも同じ5枚を使えます。そのときは引き分けになることがあります（次のレッスンで説明します）。',
      'When the five board cards are the best hand, every other player can use them too, so the hand may end in a tie. The next lesson explains ties.',
    ),
  ],
};

const ties: Lesson = {
  id: 'ties',
  title: { ja: '同じ役どうしの勝ち負け', en: 'When hands are the same kind' },
  blocks: [
    p(
      '2人とも同じ種類の役のときは、役を作っているカードのランクが高いほうが勝ちます。',
      'When two players have the same kind of hand, the one built from higher-ranked cards wins.',
    ),
    cards('Ks Kd 8c 5h 2s', 'K のワンペア', 'A pair of kings'),
    cards('9h 9c Ad Jc 4s', '9 のワンペア', 'A pair of nines'),
    p(
      'どちらもワンペアですが、K は 9 より高いので、上の K のワンペアが勝ちます。',
      'Both are one pair, but kings outrank nines, so the pair of kings wins.',
    ),
    p(
      'ストレートとフラッシュは、一番高いカードから順に比べます。フルハウスは3枚の組のランクで比べ、同じなら2枚の組で比べます。ツーペアは高いほうのペアから比べます。',
      'Straights and flushes are compared from the highest card down. A full house is compared by its three matching cards first, then by its pair. Two pair is compared by the higher pair first.',
    ),
    h('キッカー', 'Kickers'),
    p(
      '役もランクも同じなら、役に入っていない残りのカードで比べます。この残りのカードをキッカーといいます。',
      'If the hands are also the same rank, the leftover cards that are not part of the hand decide it. Those cards are called kickers.',
    ),
    cards('Ac 9d 6c 4s 2h', 'ボード', 'Board'),
    cards('As Kd', 'プレイヤー1の手札。一番強い5枚は A、A、K、9、6', "Player 1's hole cards. Best five: A, A, K, 9, 6"),
    cards('Ad Qh', 'プレイヤー2の手札。一番強い5枚は A、A、Q、9、6', "Player 2's hole cards. Best five: A, A, Q, 9, 6"),
    p(
      '2人とも A のワンペアです。キッカーを高い順に比べると、K が Q より高いので、プレイヤー1が勝ちます。',
      'Both players have a pair of aces. Comparing kickers from the top, the king beats the queen, so player 1 wins.',
    ),
    h('引き分け', 'Ties'),
    p(
      '5枚のランクが完全に同じなら引き分けです。ポーカーではお金の代わりにチップを賭けます。引き分けのときは、ポット（その勝負で賭けられたチップの合計）を等分します。',
      'If all five cards match in rank, it is a tie. Poker is played with chips instead of money, and the pot is all the chips bet on that deal. In a tie, the players split it.',
    ),
    cards('Ts Jh Qd Kh 3c', 'ボード', 'Board'),
    cards('Ac 4d', 'プレイヤー1の手札', "Player 1's hole cards"),
    cards('Ad 7s', 'プレイヤー2の手札', "Player 2's hole cards"),
    p(
      '2人とも A から 10 までのストレートです。5枚のランクが同じなので引き分けになり、ポットを半分ずつ分けます。',
      'Both players have a straight from ace down to 10. The five ranks are identical, so they split the pot in half.',
    ),
    note(
      '比べるのは5枚までです。6枚目のカードの強さは関係ありません。また、スートで勝ち負けが決まることもありません。',
      'Only five cards count, so a sixth card never breaks a tie. Suits never break a tie either.',
    ),
  ],
};

const handFlow: Lesson = {
  id: 'hand-flow',
  title: { ja: '1ハンドの流れ', en: 'How a hand plays out' },
  blocks: [
    p(
      'カードを配ってから、ポットを誰がもらうか決まるまでの1回を、ハンドと呼びます。ポーカーはこのハンドをくり返して遊びます。',
      'One deal, from the cards going out to someone winning the pot, is also called a hand. A game is one hand after another.',
    ),
    h('ディーラーボタン', 'The dealer button'),
    p(
      'ディーラーボタン（略してボタン）は、順番の基準になる席を示す丸い目印です。1ハンドが終わるたびに、左隣の席へ1つずつ動きます。',
      'The dealer button, or just the button, is a small disc that marks the seat everyone counts from. After each hand it moves one seat to the left.',
    ),
    h('ブラインド', 'Blinds'),
    p(
      'カードを配る前に、ボタンの左隣の人と、そのさらに左隣の人が、決められた額のチップを出します。自分の手札を見る前に出すので、ブラインドといいます。',
      'Before any cards are dealt, the two players to the left of the button must put in a set amount of chips. They pay before seeing their cards, which is why these are called blinds.',
    ),
    p(
      'ボタンの左隣が出す少ないほうをスモールブラインド（SB）、その左隣が出す多いほうをビッグブラインド（BB）といいます。SB は BB の半分にすることが多いです。',
      'The first player to the left posts the smaller amount, the small blind (SB). The next player posts the larger amount, the big blind (BB). The small blind is usually half the big blind.',
    ),
    p(
      'ブラインドがあるのは、毎ハンド必ず取り合うチップがあるようにするためです。誰も何も出さなければ、強い手札が来るまで降り続ければよく、ゲームが進みません。ブラインドは毎ハンド左隣へ移るので、全員が順番に同じだけ払います。',
      'Blinds make sure there is always something to win in every hand. Without them, you could just fold until you got a great hand and the game would go nowhere. The blinds move one seat to the left each hand, so everyone pays the same in turn.',
    ),
    pic(
      'table-order',
      'テーブルを上から見たところ。順番は時計回り、つまり左隣の人へ回ります。',
      'The table from above. Play moves clockwise, always to the player on your left.',
    ),
    h('4回の賭け', 'Four betting rounds'),
    p(
      '1ハンドの中で、全員が順番に賭けるかどうかを決める回が、最大4回あります。',
      'Each hand has up to four betting rounds, where every player in turn decides what to do.',
    ),
    p(
      'プリフロップ：各プレイヤーに手札が2枚ずつ配られたあとの、最初の賭けです。まだボードにカードはありません。',
      'Preflop: the first round, right after everyone gets two hole cards. The board is still empty.',
    ),
    p(
      'フロップ：ボードに3枚のカードが同時に表向きで出て、2回目の賭けをします。',
      'Flop: three board cards are turned face up at once, then the second round of betting.',
    ),
    p(
      'ターン：ボードに4枚目のカードが出て、3回目の賭けをします。',
      'Turn: a fourth board card, then the third round of betting.',
    ),
    p(
      'リバー：ボードに5枚目、最後のカードが出て、4回目の賭けをします。',
      'River: the fifth and last board card, then the final round of betting.',
    ),
    cards(
      'Qh 8c 3d 7s Kd',
      '左の3枚がフロップ、4枚目がターン、5枚目がリバー',
      'The first three are the flop, the fourth is the turn, the fifth is the river',
    ),
    h('誰から始まるか', 'Who goes first'),
    p(
      'プリフロップでは、BB の左隣の人から始まり、時計回りに進みます。ブラインドの2人は最後に順番が来て、BB が一番最後です。',
      'Preflop, the player to the left of the big blind goes first, and play moves clockwise. The blinds act last, with the big blind at the very end.',
    ),
    p(
      'フロップ、ターン、リバーでは、ボタンの左側で、まだハンドに残っている一番近い人から始まります。ボタンの人が残っていれば、ボタンが最後です。',
      'On the flop, turn and river, the first player still in the hand to the left of the button goes first. If the button is still in, the button acts last.',
    ),
    note(
      'プリフロップだけは BB の左隣から、フロップからはボタンの左側で残っている人から始まります。',
      'Preflop starts left of the big blind. From the flop on, it starts with the first player still in to the left of the button.',
    ),
    h('ショーダウン', 'Showdown'),
    p(
      'リバーの賭けが終わって2人以上残っていたら、手札を表にして役を比べます。これをショーダウンといいます。一番強い役の人がポットをもらいます。',
      'If two or more players are left after the river betting, they turn their cards face up and compare hands. This is the showdown. The best hand wins the pot.',
    ),
    p(
      '途中で、ほかの全員がハンドから降りて1人だけになったら、その人がその場でポットをもらいます。このとき手札を見せる必要はありません。降りることをフォールドといい、次のレッスンで説明します。',
      'If everyone else drops out before then, the last player left wins the pot right away and does not have to show their cards. Dropping out is called folding, covered in the next lesson.',
    ),
    p(
      'ポットの行き先が決まったらハンドは終わりです。ボタンが左隣へ1つ動いて、次のハンドが始まります。',
      'Once the pot is awarded, the hand is over. The button moves one seat to the left and the next hand begins.',
    ),
  ],
};

const yourTurn: Lesson = {
  id: 'your-turn',
  title: { ja: '自分の番にできること', en: 'What you can do on your turn' },
  blocks: [
    p(
      '自分の番にすることをアクションといいます。アクションは、フォールド、チェック、コール、ベット、レイズの5つです。',
      'What you do on your turn is called your action. There are five: fold, check, call, bet and raise.',
    ),
    p(
      'どれを選べるかは、その回の賭けで、自分より前に誰かがチップを賭けているかどうかで決まります。',
      'Which ones you can choose depends on whether anyone has already put chips in during the current betting round.',
    ),
    h('誰も賭けていないとき', 'When no one has bet yet'),
    p(
      'チェック：チップを出さずに、次の人に番を回します。その回でまだ誰も賭けていないときだけ選べます。',
      'Check: pass to the next player without putting in any chips. You can only check when no one has bet in this round.',
    ),
    p(
      'ベット：その回で最初にチップを賭けます。ベットの最低額は BB と同じ額です。',
      'Bet: be the first to put chips in this round. The smallest bet allowed is the size of the big blind.',
    ),
    cards(
      'Kc 7d 2s',
      'フロップが出て、まだ誰も賭けていない。このときはチェックかベットを選べる',
      'The flop is out and no one has bet. You can check or bet',
    ),
    h('誰かが賭けているとき', 'When someone has bet'),
    p(
      'コール：いま賭けられている額にそろえます。すでに出しているチップがあれば、足りない分だけを出します。',
      'Call: match the current bet. If you already have chips in, you only add the difference.',
    ),
    p(
      'レイズ：いま賭けられている額より多くして、賭ける額を引き上げます。',
      'Raise: put in more than the current bet, so everyone else has to match the higher amount.',
    ),
    p(
      'レイズでは、直前のベットやレイズで増えた額と同じか、それ以上を上乗せします。',
      'A raise must go up by at least as much as the last bet or raise did.',
    ),
    p(
      '例えば BB が 100 で、プレイヤー1が 300 をベットしたとします。プレイヤー2がレイズするなら、300 以上を上乗せして、合計 600 以上にします。',
      'Say the big blind is 100 and player 1 bets 300. If player 2 raises, they must add at least 300 more, making it at least 600 in total.',
    ),
    p(
      'プレイヤー2が 600 にレイズしたあと、さらにプレイヤー3がレイズするなら、プレイヤー2が上乗せした 300 以上を足して、合計 900 以上にします。',
      'If player 2 raises to 600 and player 3 raises again, player 3 must add at least the 300 that player 2 added, making it at least 900.',
    ),
    p(
      'プリフロップでは、BB がすでに賭けられているものとして扱います。BB が 100 なら、コールは 100、レイズは合計 200 以上です。',
      'Preflop, the big blind counts as a bet that has already been made. With a big blind of 100, a call is 100 and a raise must make it at least 200.',
    ),
    h('フォールド', 'Fold'),
    p(
      'フォールド：手札を捨てて、そのハンドから降ります。自分の番なら、いつでも選べます。それまでに出したチップは戻りません。',
      'Fold: give up your cards and drop out of the hand. You can fold on any turn, but the chips you have already put in stay in the pot.',
    ),
    note(
      'プリフロップで誰もレイズせずに BB まで回ってきたら、BB はチェックかレイズを選べます。ほかの人は BB と同じ額をそろえただけで、BB はまだ一度もアクションしていないからです。',
      'Preflop, if no one raised by the time it gets back to the big blind, the big blind may check or raise, because everyone else has only matched the big blind and the big blind has not acted yet.',
    ),
    note(
      'その回の賭けは、残っている全員が同じ額をそろえ、全員が1回以上アクションしたら終わり、次のカードに進みます。全員がチェックしたときも同じです。',
      'A betting round ends when everyone still in has put in the same amount and everyone has had a turn, or when everyone has checked. Then the next card comes.',
    ),
  ],
};

const allIn: Lesson = {
  id: 'all-in',
  title: { ja: 'オールイン', en: 'All-in' },
  blocks: [
    p(
      '持っているチップを全部賭けることを、オールインといいます。自分の番なら、ベットやレイズやコールの代わりに、基本的にいつでもオールインできます。',
      'Betting every chip you have is called going all-in. On your turn, you can usually go all-in instead of betting, raising or calling.',
    ),
    p(
      '「オールイン」と声に出して言えば、チップの額を数えて言わなくてもかまいません。',
      'Just say "all-in". You do not need to count out the amount first.',
    ),
    p(
      'オールインした人は、そのハンドではもうアクションしません。チップを足すことも降りることもなく、最後まで残ります。',
      'Once you are all-in, you take no more actions in that hand. You cannot add chips or fold; you simply stay in until the end.',
    ),
    h('コールに足りないとき', 'When you cannot cover the bet'),
    p(
      '賭けられている額に手持ちのチップが足りなくても、残りを全部出せば、オールインでコールできます。',
      'Even if you have fewer chips than the bet, you can still call by putting in everything you have. That is an all-in call.',
    ),
    p(
      'ただし、勝ってもらえるのは自分が賭けた額までです。相手1人につき、自分が賭けた額と同じだけをもらえます。',
      'But you can only win as much as you put in: from each opponent, the same amount you bet yourself.',
    ),
    h('例', 'Example'),
    p(
      'わかりやすくするため、ブラインドは考えないことにします。プレイヤー1が 1000 をベットしました。プレイヤー2のチップは 300 しかありませんが、300 を全部出して、オールインでコールしました。',
      'To keep it simple, ignore the blinds. Player 1 bets 1000. Player 2 has only 300, but puts in all 300 and calls all-in.',
    ),
    cards('Qd 8s 6h 3c 2d', 'ボード', 'Board'),
    cards('Ah Ks', 'プレイヤー1の手札', "Player 1's hole cards"),
    cards('Tc Td', 'プレイヤー2の手札。オールインしている', "Player 2's hole cards. Player 2 is all-in"),
    p(
      'プレイヤー2が 10 のワンペアで勝ちました。プレイヤー2がもらえるのは、自分の 300 と、プレイヤー1の 1000 のうちの 300 で、合わせて 600 です。プレイヤー1の残りの 700 は、プレイヤー1に戻ります。',
      "Player 2 wins with a pair of tens. Player 2 gets their own 300 plus 300 of player 1's 1000, for 600 in total. The other 700 goes back to player 1.",
    ),
    note(
      'オールインした人がいて、もう誰も賭けられなくなったら、残っている全員が手札を表にしてから、残りのボードを配ります。',
      'When someone is all-in and no more betting can happen, everyone still in turns their cards face up, and then the rest of the board is dealt.',
    ),
  ],
};

const sidePots: Lesson = {
  id: 'side-pots',
  title: { ja: 'サイドポット', en: 'Side pots' },
  blocks: [
    p(
      'オールインした人がいて、ほかの人がそれより多く賭けたときは、ポットを2つに分けます。',
      'When one player is all-in and others bet more than that, the pot is split in two.',
    ),
    p(
      '全員が参加できるポットをメインポット、オールインした人が参加できないポットをサイドポットといいます。',
      'The pot everyone can win is the main pot. The pot the all-in player cannot win is the side pot.',
    ),
    h('例', 'Example'),
    p(
      '3人が勝負しています。A はチップが 100 しかなく、100 でオールインしました。B と C は 300 ずつ賭けました。',
      'Three players are in the hand. A has only 100 and goes all-in for 100. B and C each put in 300.',
    ),
    pic(
      'side-pot',
      'A のオールインの額で線を引いて、ポットを2つに分ける',
      "Draw a line at A's all-in amount and split the pot in two",
    ),
    p(
      'メインポット：A の 100 に合わせて、3人から 100 ずつ集めた 300 です。A、B、C の3人で争います。',
      "Main pot: 100 from each of the three players, matching A's 100, for 300. A, B and C can all win it.",
    ),
    p(
      'サイドポット：B と C が 100 を超えて賭けた 200 ずつを集めた 400 です。A は参加できず、B と C の2人で争います。',
      'Side pot: the 200 each that B and C bet beyond 100, for 400. A cannot win it; only B and C play for it.',
    ),
    h('ショーダウンでは', 'At showdown'),
    p(
      'メインポットは、3人の中で一番強い役の人がもらいます。サイドポットは、B と C のうち強い役の人がもらいます。',
      'The main pot goes to the best hand of the three. The side pot goes to the better hand of B and C.',
    ),
    p(
      '例えば B の役が一番強ければ、B がメインポットとサイドポットの両方をもらい、合わせて 700 になります。',
      'For example, if B has the best hand, B wins both pots, 700 in total.',
    ),
    note(
      'A が一番強い役でも、もらえるのはメインポットだけです。前のレッスンのとおり、オールインした人は自分が賭けた額までしかもらえません。',
      'Even with the best hand, A wins only the main pot. As in the last lesson, an all-in player can only win up to what they put in.',
    ),
    note(
      'オールインした人が2人以上いると、サイドポットが2つ以上になることもあります。分け方の考え方は同じです。',
      'With two or more all-in players there can be more than one side pot. They are split the same way.',
    ),
  ],
};

const handlingCards: Lesson = {
  id: 'handling-cards',
  title: { ja: '手札の扱い方', en: 'Handling your cards' },
  blocks: [
    p(
      '手札は自分だけが見るカードです。ほかの人に見えないように扱うのが決まりです。',
      'Your hole cards are for your eyes only. Keep them hidden from everyone else.',
    ),
    h('手札の見方', 'Looking at your cards'),
    p(
      '配られた手札はテーブルに置いたまま、両手で覆います。',
      'Leave your cards flat on the table and cover them with both hands.',
    ),
    pic('peek-cover', '伏せた2枚を両手で覆う', 'Both hands covering the two face-down cards'),
    p(
      '覆ったまま、カードの角を少しだけめくって見ます。手の陰になるので、自分にだけ見えます。',
      'Keep them covered and lift just a corner to see the rank and suit. Your hands block the view, so only you can see.',
    ),
    pic('peek-corner', '親指で角を少しだけめくって見る', 'The thumb lifts one corner just enough to peek'),
    p(
      'カードをテーブルから持ち上げてはいけません。隣の人から中身が見えてしまいます。',
      'Do not pick your cards up off the table. The player next to you could see them.',
    ),
    pic('peek-bad-lift', '持ち上げると隣から見える', 'Lifting the cards lets the neighbor see them'),
    h('見たあと', 'After you look'),
    p(
      '見たあとの手札は、伏せたまま自分の手元に置いておきます。',
      'After looking, leave your cards face down in front of you.',
    ),
    p(
      '手札の上にチップを1枚載せておく人もいます。これをカードプロテクターといいます。必須ではありませんが、まだハンドに残っている目印になり、ほかのカードと混ざるのを防げます。',
      'Some players rest a single chip on top of them. This is a card protector. It is optional, but it shows you are still in the hand and keeps your cards from getting mixed up with others.',
    ),
    pic('protector', '伏せた手札の上にチップを1枚', 'One chip resting on the face-down cards'),
    h('フォールドのしかた', 'How to fold'),
    p(
      'フォールドするのは、自分の番が来てからです。「フォールド」と言い、2枚を伏せたまま、ディーラー（カードを配る人）の方へ滑らせます。',
      'Wait until it is your turn. Say "fold" and slide both cards face down toward the dealer, the person dealing the cards.',
    ),
    pic('fold-slide', '2枚を伏せたまま前へ滑らせる', 'Sliding both cards forward, face down'),
    p(
      'カードを投げてはいけません。表が見えてしまうことがあります。',
      'Never toss your cards. One might flip face up.',
    ),
    pic('fold-bad-throw', '投げると表が見えてしまう', 'Thrown cards can land face up'),
    p(
      'ボードのカードの上に重ねてもいけません。どれがボードのカードかわからなくなります。',
      'Do not drop them on top of the board either, or no one can tell which cards are the board.',
    ),
    note(
      '一度手放したカードは、取り消せません。フォールドしたら、そのハンドには戻れません。',
      'Once you let go of your cards, you cannot take them back. A fold is final.',
    ),
    note(
      'チェックできる場面ではフォールドせず、チェックします。チップを出さずに残れる場面で降りると、まだ残っているほかの人の判断に影響するためです。',
      'If you can check, check instead of folding. Folding when you could stay in for free affects the players who are still in.',
    ),
    h('ショーダウンでは', 'At showdown'),
    p(
      'ショーダウンでは、手札を2枚とも表にしてテーブルに置きます。役はカードで決まるので、口で役を言うだけでは足りません。',
      'At showdown, turn both cards face up on the table. The cards decide who wins, so announcing your hand is not enough.',
    ),
  ],
};

const tableManners: Lesson = {
  id: 'table-manners',
  title: { ja: 'テーブルでの約束', en: 'Table etiquette' },
  blocks: [
    h('自分の番まで動かない', 'Wait for your turn'),
    p(
      '自分の番が来るまで、アクションをしたり、チップに手を伸ばしたりしません。先に動くと、自分より前の人の判断に影響してしまいます。',
      "Do not act or reach for your chips until it is your turn. Moving early can change the decisions of players who act before you.",
    ),
    h('声に出して言う', 'Say what you are doing'),
    p(
      '「チェック」「コール」「600 にレイズ」のように、やることを声に出して言います。レイズの額は、上乗せ分ではなく合計で言います。声に出したアクションは、その通りに行わなければなりません。',
      'Say your action out loud: "check", "call", "raise to 600". Give a raise as the new total, not the amount added. What you say is binding, so you must do what you announced.',
    ),
    h('降りたハンドの話をしない', "Don't talk about a hand you folded"),
    p(
      'ハンドが続いている間は、自分がフォールドした手札の中身を話したり見せたりしません。まだ残っている人の判断が変わってしまいます。',
      'While a hand is still going, do not say or show what you folded. It would change the decisions of the players still in.',
    ),
    h('チップは一度に出す', 'Put your chips in all at once'),
    p(
      'ベットやレイズのチップは、まとめて一度に前へ出します。',
      'When you bet or raise, push all the chips forward in one move.',
    ),
    pic('chips-one-motion', '出す額のチップを一度に前へ出す', 'All the chips go forward in one move'),
    p(
      'チップを何回かに分けて前へ出すことを、ストリングベットといいます。ストリングベットをすると、最初に出した分しか認められません。',
      'Bringing chips forward in more than one trip is called a string bet. Only the first trip counts.',
    ),
    pic('chips-string-bet', '2回に分けて出すと、1回目の分だけになる', 'Two trips: only the first one counts'),
    p(
      '分けて出すのが認められないのは、ほかの人の反応を見てから額を増やせてしまうからです。',
      'The rule exists so no one can push some chips, watch how others react, and then add more.',
    ),
    p(
      '先に「600 にレイズ」のように額を声に出して言えば、チップは何回かに分けて出してもかまいません。',
      'If you say the amount first, such as "raise to 600", you may then bring the chips in as many trips as you like.',
    ),
    h('大きいチップ1枚はコール', 'One big chip is a call'),
    p(
      '前の人が 200 をベットしたところに、1000 のチップを1枚だけ黙って出すと、レイズではなくコールとして扱われます。差額の 800 は戻ってきます。',
      'If someone bets 200 and you silently put in a single 1000 chip, it counts as a call, not a raise. You get 800 back in change.',
    ),
    pic('chips-single-big', '200 のベットに 1000 のチップを黙って1枚出すと、コール', 'A single 1000 chip put in silently against a bet of 200 is a call'),
    note(
      'レイズしたいときは、チップを出す前に「レイズ」と言い、できれば額も一緒に言います。',
      'To raise, say "raise" before your chips go in, and the amount too if you can.',
    ),
  ],
};

export const BASICS: Lesson[] = [
  cardsLesson,
  handRankings,
  bestFive,
  ties,
  handFlow,
  yourTurn,
  allIn,
  sidePots,
  handlingCards,
  tableManners,
];
