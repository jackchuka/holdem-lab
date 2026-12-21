import type { Locale } from '@holdem-lab/quiz'
import { SAMPLE_STRUCTURE, formatStructure } from './structure'

const example = formatStructure(SAMPLE_STRUCTURE)

const JA = `ポーカートーナメントのブラインド構成を JSON で作ってください。
下の条件を埋めてあります。空欄は、あなたが妥当な値を決めてください。

開始スタック：
参加人数：
終わらせたい時間：
レベルの長さ：
休憩の位置：

返答は JSON だけにしてください。説明や前置きは不要です。次のような形で、json のコードブロックで囲んでください。

\`\`\`json
${example}
\`\`\`

形式のルール
- name：構成の名前。1〜40文字
- startingStack：開始スタック。正の整数
- levels：1〜60項目。レベル（"type": "level"）を1つ以上含めること
- レベル：minutes は1〜180の整数。sb と bb は正の整数で sb <= bb。bb は前のレベル以上にする（下げない）
- ante：省略するとアンティなし。書くなら0以上の整数
- 休憩（"type": "break"）：minutes は1〜120の整数
- 上に書いていないキーは使わないでください
`

const EN = `Create a poker tournament blind structure as JSON.
I filled in the conditions below. For any blank, pick a sensible value yourself.

Starting stack:
Players:
Finish within:
Level length:
Breaks:

Reply with JSON only, with no explanation or preface. Use this shape, wrapped in a json code block.

\`\`\`json
${example}
\`\`\`

Format rules
- name: the structure's name, 1 to 40 characters
- startingStack: a positive integer
- levels: 1 to 60 items, including at least one level ("type": "level")
- Level: minutes is an integer from 1 to 180. sb and bb are positive integers with sb <= bb. bb must be at least the previous level's bb (never decrease)
- ante: omit it for no ante; otherwise an integer of 0 or more
- Break ("type": "break"): minutes is an integer from 1 to 120
- Do not use any keys not shown above
`

export function aiPrompt(locale: Locale): string {
  return locale === 'ja' ? JA : EN
}
