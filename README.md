<div align="center">

<img src="apps/home/public/icon.svg" width="96" alt="holdem-lab">

# holdem-lab

**テキサスホールデムの学習ツール集。**<br>
勝率計算や役判定のエンジンと、それを使うアプリをまとめたモノレポ。

*Texas Hold'em study tools, in one monorepo.*

![CI](https://github.com/jackchuka/holdem-lab/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%E2%89%A524-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)

</div>

## アプリ

### <img src="apps/rules/public/icon.svg" width="28" align="top" alt=""> Rules

**はじめてのホームゲームの前に、ルールをひと通り。**<br>
ポーカーを知らない人が、ルールからテーブルでの作法までを読んで、クイズと練習ハンドで確かめる PWA。

*Texas Hold'em rules for complete beginners, before the first home game.*

<img src="docs/assets/rules-toc.png" width="30%" alt="目次"> <img src="docs/assets/rules-lesson.png" width="30%" alt="レッスン"> <img src="docs/assets/rules-quiz.png" width="30%" alt="クイズ">

**[Rules を開く](https://holdem-lab.com/rules/)**。スマホで開いて「ホーム画面に追加」すると、オフラインでも使える。

- **読み物 2 セクション 12 レッスン**
  - 基本ルール（カード、役の強さ、1ハンドの流れ、オールインとサイドポット、手札の扱い方、テーブルでの約束など）10レッスン
  - トーナメント（順位の決まり方、ブラインドが上がる仕組みと Clock の見方）2レッスン
  - 読み終えたレッスンは目次に ✓ が付き、続きから読める
- **クイズと練習ハンド**
  - 基本ルールとトーナメントのクイズ。間違えると、読み直すとよいレッスンを案内する
  - 台本どおりに進む練習ハンドで、ベットの流れからショーダウンまでを一度通して体験できる
- **イラスト**: 手札の見方、フォールドの仕方、ストリングベット、サイドポットなどを図で見せる
- **日本語／英語**、4つのテーマ、オフライン対応。進み具合は端末の中だけに保存し、サーバーには送らない

### <img src="apps/fortune/public/icon.svg" width="28" align="top" alt=""> Fortune

**配られた7枚で、今日を占う。**<br>
毎日1回、手札2枚とボード5枚でできた役から吉凶を決める、ポーカーのおみくじ PWA。

<img src="docs/assets/fortune-reveal.png" width="30%" alt="今日の運勢">

**[Fortune を開く](https://holdem-lab.com/fortune/)**。

- **毎日1回・7枚で占う**
  - ロイヤルフラッシュなら超大吉、ハイカードなら凶
  - 手札のプリフロップ勝率、ラッキーポジション・スート・サイズ、今日の一手つき
- **名前で占える**
  - 友達の名前を入れると、その人の今日の運勢がわかる
  - 名前を保存すると、別の端末でも同じ名前を保存すれば同じ運勢になる
- **画像つきでシェア**
  - スマホでは結果画像ごと共有し、リンクを開いた人にも同じ結果を見せる
- **Equity で検証**: 配られたハンドとボードをそのまま Equity で開ける
- **データは端末の中だけ**: 端末シードと保存名はブラウザにだけ保存し、サーバーには送らない

### <img src="apps/flashcards/public/icon.svg" width="28" align="top" alt=""> Flashcards

**勝率・アウツ・レンジ・ポットオッズを、指が覚えるまで。**<br>
数字と判断を間隔反復のフラッシュカードで身につける PWA。

<img src="docs/assets/flashcards-home.png" width="30%" alt="ホーム"> <img src="docs/assets/flashcards-question.png" width="30%" alt="出題"> <img src="docs/assets/flashcards-result.png" width="30%" alt="解説">

**[Flashcards を開く](https://holdem-lab.com/flashcards/)**。スマホで開いて「ホーム画面に追加」すると、オフラインでも使える。

- **4つの分野**
  - ハンド対ハンドの勝率（スライダーで回答）
  - アウツとリバーまでの確率
  - 6-max 100bb のプリフロップレンジ（RFI）
  - ポットオッズと MDF
- **問題は毎回生成**
  - 勝率はブラウザ内のモンテカルロ計算（Web Worker）で求める
  - アウツは山札を全部調べて正確に数える
  - 同じ問題でもスートや盤面は毎回変わる
- **間隔反復**
  - FSRS で次に出す時期を決める
  - 正誤・誤差・回答時間から評価を自動で付けるので、自分で採点する必要はない
- **解説つき**
  - 計算式と暗算の目安（2と4の法則など）を表示する
  - よくある計算ミスの選択肢を選ぶと、どこで間違えたかを指摘する
- **カードが動かない出題画面**
  - BOARD と自分のハンドは、どの分野でも、回答の前後でも同じ位置に出る
- **日本語／英語**、4つのテーマ（フェルト・ダーク・ライト・ミッドナイト）、4色デッキ
- **データは端末の中だけ**
  - 学習履歴はブラウザの IndexedDB に保存し、サーバーには送らない
  - JSON で書き出し・読み込みでき、統計や学習データのリセットもできる

### <img src="apps/glossary/public/icon.svg" width="28" align="top" alt=""> Glossary

**ポーカー用語を、英語と日本語で。**<br>
3bet や SPR など約100のポーカー用語を、めくるカードと検索できる一覧で覚える単語帳 PWA。

<img src="docs/assets/glossary-cards.png" width="30%" alt="カードの裏"> <img src="docs/assets/glossary-list.png" width="30%" alt="一覧">

**[Glossary を開く](https://holdem-lab.com/glossary/)**。

- **5つのカテゴリ**: ポジション、アクション、ハンド・ボード、数字、スラング
- **めくるカード**
  - 表に用語、裏に反対の言語の用語と読み、意味、例文（英語と日本語訳）
  - 向きは英→日、日→英、ランダムから選ぶ
  - スワイプ、←→ キー、ボタンで前後に移動する
- **一覧と検索**
  - 英語、日本語、読み、別表記、説明のどれでも引ける。`3-bet`、`3bet`、`すりーべっと` はどれも同じ用語にヒットする
  - アルファベットの見出しつき
- **用語は1語1オブジェクト**: `apps/glossary/src/terms/` のカテゴリのファイルに追記するだけで増やせる
- **日本語／英語**、4つのテーマ

### <img src="apps/equity/public/icon.svg" width="28" align="top" alt=""> Equity

**2〜9人のハンドとレンジから、勝率をその場で。**<br>
実戦の検証と、ボードやレンジをいじって感覚を作るための勝率計算機。

<img src="docs/assets/equity-main.png" width="30%" alt="勝率と次のカード"> <img src="docs/assets/equity-range.png" width="30%" alt="レンジ編集"> <img src="docs/assets/equity-analysis.png" width="30%" alt="レンジ内の勝率">

**[Equity を開く](https://holdem-lab.com/equity/)**。

- **ハンドでもレンジでも**
  - 各プレイヤーにハンド、レンジ、ランダムを割り当てる（最大9人）
  - レンジは 13×13 のグリッドを塗る、`TT+, AJs+, AQo:0.5` のように書く、6-max RFI のプリセットから選ぶ、のどれでも入れられ、3つは連動する
- **正確さと速さの両立**
  - 計算量が小さければ全通り数えた正確な値、大きければ複数の Web Worker でモンテカルロ計算し、誤差 ±0.1pt まで数字を更新し続ける
- **学習用の表示**
  - 次のカード: ターンやリバーの 52 枚ごとに勝率の増減を色で示し、タップでボードに置ける
  - レンジ内: 相手レンジのハンドごとの勝率をグリッドに重ねる
  - 推移: プリフロップからリバーまでの勝率の折れ線
- **URL で共有**: 入力はすべて URL に入るので、ブックマークや共有でそのまま再現できる

### <img src="apps/chips/public/icon.svg" width="28" align="top" alt=""> Chips

**チップトリックを、コマ送りで。**<br>
ポーカーチップの手遊びを、チップの動きと指の力点の 3D アニメーションで分解して見せる練習用 PWA。

<img src="docs/assets/chips-riffle.png" width="23%" alt="リフル"> <img src="docs/assets/chips-thumb-flip.png" width="23%" alt="サムフリップ"> <img src="docs/assets/chips-chip-twist.png" width="23%" alt="チップツイスト"> <img src="docs/assets/chips-knuckle-roll.png" width="23%" alt="ナックルロール">

**[Chips を開く](https://holdem-lab.com/chips/)**。

- **4つの技**: リフル、サムフリップ、チップツイスト、ナックルロール
- **力点が見える**: 指先のマーカーは指ごとに色分けし、押している間は周りに赤い輪が付く。チップは半透明で、下にある指も見える
- **分解して見る**: ステップごとの字幕と ⏮ ⏭ でのステップ送り、0.25×・0.5× のスロー再生、自分・正面・斜め・真上・向かいの5視点
- **左利き対応**: 左右反転ボタンで鏡像にする

### <img src="apps/clock/public/icon.svg" width="28" align="top" alt=""> Clock

**AI に作らせた構成で、ブラインドを回す。**<br>
ホームゲームやトーナメントのブラインドクロック PWA。参加者は QR を読むだけで、自分のスマホに同じ時計が出る。

<img src="docs/assets/clock-participant.png" width="30%" alt="参加者の画面"> <img src="docs/assets/clock-organizer.png" width="30%" alt="運営の画面">

**[Clock を開く](https://holdem-lab.com/clock/)**。

- **QR を読むだけ**: ブラインドの構成と時刻は QR の URL に入るので、参加者は読み取るだけで同じ時計を見られる。休憩の延長などを変えたら、QR を読み直してもらう
- **開始時刻の予約**: 開始時刻を決めてから QR を配れば、読み取ったスマホはその時刻に自動で動き出す。開始までは残り時間を表示する
- **運営の引き継ぎ**: 運営の端末が使えなくなっても、QR を開いた別の端末で「運営として引き継ぐ」を押せば、ストラクチャー・時計・人数をそのまま引き継げる
- **AI で作って貼るだけ**: 「AI 用の指示をコピー」で渡す指示文に、開始スタックや終わらせたい時間を書き込んで AI に作らせ、返ってきた JSON を貼り付ける。表での手直しや書き出しもできる
- **サーバーなし**: 時計の状態は端末の中だけに保存し、外部には何も送らない
- **デスクトップと大画面表示**: 広い画面では時計・QR・脱落の操作が同時に並び、「表示用」で時計だけを大きく映せる
- **運営の操作**: 一時停止、前後のレベルへの移動、休憩の延長、エントリーと脱落の記録、レベルと休憩の終わりの通知音

## 構成

計算・レンジ・問題生成は UI に依存しないパッケージに分けてあり、アプリを増やすときはこれを使い回す。

| パス | 内容 |
| --- | --- |
| `apps/rules` | Rules（React + Vite の PWA） |
| `apps/flashcards` | Flashcards（React + Vite の PWA） |
| `apps/glossary` | Glossary（React + Vite の PWA） |
| `apps/equity` | Equity（React + Vite の PWA） |
| `apps/home` | トップページ（Vite + TypeScript。アプリ一覧は `packages/assets/src/apps.ts` からビルド時に生成） |
| `apps/fortune` | Fortune（React + Vite の PWA） |
| `apps/chips` | Chips（React + Vite + three.js の PWA） |
| `apps/clock` | Clock（React + Vite の PWA。QR の生成に `uqr` を使う） |
| `packages/engine` | カード表現、5〜7枚の役判定、シード付き乱数、モンテカルロ勝率、アウツ、ドロー分類、多人数・レンジ対応の勝率セッション（全通り／モンテカルロ） |
| `packages/ranges` | レンジ表記（`A2s+` など）の展開と検証、6-max 100bb RFI データ、重み付きレンジの表記の解析と生成 |
| `packages/quiz` | 問題の型、4分野の問題生成、採点、問題文の日英辞書 |
| `packages/ui` | カード・ボードの SVG コンポーネントとテーマのトークン、カードピッカーとレンジグリッド、各アプリのヘッダーからホームへ戻るロゴ（`HomeLink`） |
| `packages/assets` | ロゴとアイコンの生成（周期表のマスの形。`element-icon <番号> <記号> <出力.svg>`）、アプリ一覧（`src/apps.ts`。ポート、トップページに載せる説明とスクショ） |

## 開発

Node.js 24 以上と pnpm（`corepack enable` で `packageManager` のバージョンが入る）が必要。

```sh
pnpm install
pnpm dev                                   # トップページ（http://localhost:5170/）とすべてのアプリを起動
pnpm --filter @holdem-lab/flashcards dev   # 1つだけ起動
```

ルートのコマンドは、特定のアプリを指定せず、すべてのワークスペースに対して実行される。

| コマンド | 内容 |
| --- | --- |
| `pnpm dev` | `apps/*`（トップページを含む）の開発サーバーを並列に起動（ポートは `packages/assets/src/apps.ts` で固定） |
| `pnpm build` | 本番ビルド |
| `pnpm test` | 単体テスト（Vitest） |
| `pnpm typecheck` | 型チェック |
| `pnpm lint` | oxlint |
| `pnpm e2e` | E2E テスト（Playwright。初回は `pnpm exec playwright install chromium`） |
| `pnpm check-licenses` | アプリに同梱する依存パッケージのライセンス確認 |

`main` への push で GitHub Pages にデプロイされる。`apps/home` はサイトのルート（`https://holdem-lab.com/`）に、それ以外の `apps/<アプリ名>` は `https://holdem-lab.com/<アプリ名>/` に置かれる。トップページのアプリ一覧と開発サーバーのポートは `packages/assets/src/apps.ts` の表から作られる。アプリを追加したら、この表に1行足し（トップページ用の説明 `lead` と、`docs/assets/` に置いた縦長スクショのファイル名 `shot` も書く）、次の番号と2文字の記号でアイコンを作る（学習用は 1 からの連番、遊び系は 100 からの連番）（例: `element-icon 2 Eq public/icon.svg`。Flashcards は `pnpm --filter @holdem-lab/flashcards icons` で PNG まで生成する）。

## レンジデータについて

`packages/ranges/data/6max-100bb-rfi.json` は、一般に公開されている GTO 寄りのチャートを参考にした近似値で、ソルバーの出力そのものではない。
- 頻度 0.5 のハンドは混合戦略として扱い、Raise と Fold のどちらを選んでも正解にする
- 自分のレンジに合わせて JSON を書き換えて使うことを想定している

## ライセンス

[MIT](LICENSE)
