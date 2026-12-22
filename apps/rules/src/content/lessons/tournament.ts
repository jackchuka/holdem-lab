import type { Block, IllustrationId, Lesson } from '../types';

const h = (ja: string, en: string): Block => ({ kind: 'heading', text: { ja, en } });
const p = (ja: string, en: string): Block => ({ kind: 'paragraph', text: { ja, en } });
const note = (ja: string, en: string): Block => ({ kind: 'callout', text: { ja, en } });
const cards = (c: string, ja: string, en: string): Block => ({ kind: 'cards', cards: c, caption: { ja, en } });
const pic = (id: IllustrationId, ja: string, en: string): Block => ({ kind: 'illustration', id, caption: { ja, en } });

export const CLOCK_SCREEN: Extract<Block, { kind: 'image' }> = {
  kind: 'image',
  src: { ja: 'clock-participant-ja.png', en: 'clock-participant-en.png' },
  width: 702,
  height: 781,
  alt: {
    ja: 'Clock の参加者画面。LEVEL 2、残り時間 11:24、ブラインド 200 / 400、アンティ 400。次は 300 / 600・アンティ 600、次の休憩まで 26:24',
    en: 'The Clock participant screen: LEVEL 2, 11:24 left, blinds 200 / 400, ante 400. Next: 300 / 600 with ante 600. Until break: 26:24',
  },
};

const howTournamentsWork: Lesson = {
  id: 'how-tournaments-work',
  title: { ja: 'トーナメントの仕組み', en: 'How a tournament works' },
  blocks: [
    p(
      'トーナメントでは、参加者全員が同じ数のチップを受け取って始めます。この最初のチップの数を開始スタックといいます。スタックとは、そのとき自分が持っているチップのことです。',
      'In a tournament, everyone starts with the same number of chips. That amount is the starting stack. Your stack is simply the chips you have in front of you.',
    ),
    p(
      'ハンドをくり返すうちに、勝った人のチップは増え、負けた人のチップは減っていきます。トーナメントのチップはその中だけで使うもので、途中でお金に換えることはできません。',
      'As hands are played, winners gain chips and losers lose them. Tournament chips only count inside the tournament; you cannot cash them in partway through.',
    ),
    h('チップがなくなったら', 'When your chips run out'),
    p(
      'チップが1枚もなくなった人は、そこでトーナメントから抜けます。これを脱落といいます。',
      'A player with no chips left is out of the tournament. This is called being eliminated, or busting out.',
    ),
    note(
      '脱落した人がチップを買い直して戻れるか（リバイ）は、主催者が決めます。わからなければ、始まる前に聞いておきましょう。',
      'Whether an eliminated player may buy chips again and come back (a rebuy) is up to the host. If you are not sure, ask before the start.',
    ),
    h('優勝と順位', 'Winning and finishing places'),
    p(
      '最後に1人だけ残った人が優勝です。そのとき、その人はテーブルのチップを全部持っています。',
      'The last player with chips wins. By then, that player holds every chip on the table.',
    ),
    p(
      '順位は、脱落した順番で決まります。先に脱落した人ほど順位が下です。6人のトーナメントなら、最初に脱落した人が6位、2番目に脱落した人が5位です。',
      'Places are decided by the order players go out: the earlier you go out, the lower you finish. In a six-player tournament, the first player out finishes sixth and the second finishes fifth.',
    ),
    p(
      '同じハンドで2人以上が脱落したときは、そのハンドが始まったときにチップを多く持っていた人が上の順位になります。',
      'If two or more players go out in the same hand, the one who had more chips at the start of that hand finishes higher.',
    ),
    h('最後の2人', 'The last two players'),
    p(
      '残りが2人になっても、どちらかのチップがなくなるまで続けます。最後のハンドの例です。',
      'With two players left, play goes on until one of them runs out of chips. Here is an example of a final hand.',
    ),
    cards('Qc 9s 2d 7h 4c', 'ボード', 'Board'),
    cards(
      'Ah Kh',
      'プレイヤー1の手札。持っているチップを全部賭けている',
      "Player 1's hole cards. Player 1 has bet every last chip",
    ),
    cards('Jd Jc', 'プレイヤー2の手札', "Player 2's hole cards"),
    p(
      'プレイヤー2が J のワンペアで勝ちました。プレイヤー1はチップがなくなったので2位、プレイヤー2が優勝です。',
      'Player 2 wins with a pair of jacks. Player 1 has no chips left and finishes second, and player 2 wins the tournament.',
    ),
    h('2人だけのときの順番', 'Blinds and order with two players'),
    p(
      '2人だけになると、ブラインドの出し方と順番が少し変わります。ボタンの人がスモールブラインド（SB）を出し、もう1人がビッグブラインド（BB）を出します。',
      'With only two players, the blinds and the order change slightly. The player on the button posts the small blind (SB), and the other player posts the big blind (BB).',
    ),
    p(
      'プリフロップでは、ボタンの人が先にアクションします。フロップ、ターン、リバーでは BB の人が先にアクションし、ボタンの人が後です。',
      'Preflop, the button acts first. On the flop, turn and river, the big blind acts first and the button acts last.',
    ),
    note(
      '3人以上のときは、ボタンの左隣の人が SB を出します。ボタンの人が SB を出すのは、2人だけのときです。',
      'With three or more players, the player to the left of the button posts the small blind. The button posts it only when two players are left.',
    ),
  ],
};

const blindsGoUp: Lesson = {
  id: 'blinds-go-up',
  title: { ja: 'ブラインドが上がる', en: 'The blinds go up' },
  blocks: [
    p(
      'トーナメントでは、時間がたつにつれてブラインドの額が上がっていきます。ブラインドが同じ額の期間をレベルといいます。',
      'In a tournament, the blinds get bigger as time goes on. Each stretch of time with the same blinds is called a level.',
    ),
    p(
      'レベルの長さは、15分や20分のように時間で決まっています。時間になると次のレベルに進み、ブラインドが上がります。こうして少しずつ脱落する人が出て、トーナメントがほどよい時間で終わるようになっています。',
      'Each level lasts a set time, such as 15 or 20 minutes. When time is up, the next level starts with higher blinds. This way players go out little by little, and the tournament ends in a reasonable time.',
    ),
    p(
      'ハンドの途中でレベルが変わったときは、そのハンドは前の額のまま最後まで続けます。新しい額になるのは次のハンドからです。',
      'If the level changes in the middle of a hand, that hand finishes at the old amounts. The new blinds start with the next hand.',
    ),
    h('アンティ', 'Antes'),
    p(
      'レベルによっては、ブラインドのほかにアンティが加わります。アンティは、カードを配る前にポットへ入れる追加のチップで、そのハンドに勝った人のものになります。',
      'Some levels add an ante on top of the blinds. The ante is extra chips put into the pot before the cards are dealt, and it goes to whoever wins the hand.',
    ),
    p(
      '最近のトーナメントでは、BB の人がテーブル全員分のアンティをまとめて払う形がよく使われます。これを BB アンティといいます。Clock もこの形です。BB アンティの額は BB と同じにすることが多く、BB の人は BB とアンティの両方を出します。',
      "Most tournaments today use a big blind ante: the player in the big blind pays the whole table's ante in one go. Clock works this way too. The ante is often the same size as the big blind, so the big blind player puts in both the big blind and the ante.",
    ),
    p(
      'アンティは BB とは別に数えます。BB アンティを出しても、BB の人が賭けている額は BB のままで、ほかの人がコールする額も BB と同じです。',
      'The ante is counted separately from the big blind. It does not add to the big blind, so calling still costs the size of the big blind.',
    ),
    p(
      '全員が毎ハンド少しずつアンティを払う、昔ながらの形もあります。',
      'There is also the traditional form, where every player pays a small ante each hand.',
    ),
    h('休憩', 'Breaks'),
    p(
      '何レベルかごとに休憩があります。休憩中はハンドを止め、チップは自分の席に置いたままにします。休憩が終わると、次のレベルから再開します。',
      'Every few levels there is a break. Play stops, and your chips stay at your seat. After the break, play resumes at the next level.',
    ),
    h('Clock の画面の見方', 'Reading the Clock screen'),
    p(
      'ブラインドの額と残り時間は、Clock のようなブラインドクロックのアプリで表示します。Clock では、QR コードを読み取ると、自分のスマホでもブラインドと残り時間を見られます。下は、参加者のスマホに出る画面の例です。',
      'The blinds and the time left are shown on a blind clock app such as Clock. With Clock, you can scan a QR code to follow the blinds and the time left on your own phone. Below is an example of what players see on their phones.',
    ),
    CLOCK_SCREEN,
    p('一番上は大会の名前です。', 'The name of the tournament is at the top.'),
    p('「LEVEL 2」：いまのレベルです。2番目のレベルを表します。', '"LEVEL 2": the current level, here the second one.'),
    p(
      '「11:24」：このレベルの残り時間です。0 になると次のレベルに進みます。',
      '"11:24": the time left in this level. When it reaches zero, the next level starts.',
    ),
    p(
      '「200 / 400」：左が SB、右が BB の額です。SB の人が 200、BB の人が 400 を出します。',
      '"200 / 400": the small blind on the left and the big blind on the right. The small blind posts 200 and the big blind posts 400.',
    ),
    p(
      '「アンティ 400」：BB アンティの額です。BB の人は、BB の 400 に加えて、アンティの 400 も出します。',
      '"Ante 400": the big blind ante. The big blind player puts in the ante of 400 as well as the big blind of 400.',
    ),
    p(
      '「次」：次のレベルのブラインドとアンティです。',
      '"Next": the blinds and ante for the next level.',
    ),
    p('「次の休憩まで」：休憩が始まるまでの時間です。', '"Until break": the time until the next break.'),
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

export const TOURNAMENT: Lesson[] = [howTournamentsWork, blindsGoUp, allIn, sidePots];
