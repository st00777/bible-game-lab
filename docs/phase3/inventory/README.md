# 內容盤點腳本（第三階段・實驗站）

唯讀盤點《靈修冒險》現有 315 章內容。**自動結果只用來篩選「待人工審查」的章節，不代表內容品質、神學正確或是否真的有問題。**

## 用法
```
node inventory.cjs                          # 預設讀 ~/bible-work/Bible-game，輸出到本資料夾
node inventory.cjs <專案路徑> <輸出資料夾>
```
- 零外部套件，需要 Node 18+。可重跑；內容更新後重跑即得新數字。
- 只用 node `vm` 載入專案的 `content.js` 與 `schedule.js`；不寫專案檔、不連網、不連 Firestore、不碰玩家資料。
- 輸出：`chapters.csv`（每章一列，UTF-8 含 BOM，Excel／Numbers 可直接開）、`summary.json`（分布、按書卷、重複片語、評判語氣、難懂、代表章）。

## 口徑（重要）
- **字數**＝去空白後的字元數（含標點）。
- **「約 600 字」**依 `.claude/skills/bible-content-generator/SKILL.md` 第 56 行：`intro＋focus＋scene＋q＋四個選項＋一則回應＋reflection`。收合區（outline、hard）不計。
  `seen600_avg` 用四則回應的平均長度、`seen600_max` 用最長那則。互動題章（有 `interact`）玩家看不到 q／四選項／回應，改算 `interact` 的 prompt＋題項＋hint＋一則 doneText。
- `qPlusOneResp`＝題目＋四選項＋一則回應（情境題這一關單獨的量）。
- 文體對照表手寫在腳本的 `genreOf()`；`genreConf=low` 表示混合體或不確定，須人工看。
- 評判語氣詞表在腳本的 `LEX`。只檢查「自己的話」：q、四則回應、默想引導、互動題文字；**引號「」內（多為經文原句）不算**；「不是你不夠屬靈」這類否定式安撫不算命中（記在 `negatedHitsSkipped`）。「你有沒有／你願不願意」是產品常用的開放邀請，另計 `inviteWords`、不算評判。「罪」單獨統計：自己的話（`sinOwnVoice`）vs 經文引用（`sinInQuote`）。
- 小步／隱性功課：`respTaskLast`＝回應最後一句含任務型字串（今天可以…、試著、寫下…）；`respEndAsk`＝任務或邀請型收尾（含「你願不願意」「有沒有一件」「今天什麼都不用做」）。皆為字串偵測，偏低估。
- 四格立場配額（`quotaLooksOk`）是關鍵字粗篩：軟弱詞 ≤2 格且至少 1 格「已在做／無感」。**誤差大，只作排序參考**；2026-08-30 前的章節本來就不受此規則約束。
- 重複片語：q／選項／回應／默想／導讀（intro、focus、scene）去掉引號內容後，取 8 字連續片段，出現在 ≥8 章者合併成最長片語；數字一律當 `#`。
- 難懂：長句＝單句 >40 字（以 。！？ 與換行切句）；抽象詞密度＝詞表命中數／百字；「未解釋術語」＝神學術語表中的詞，附近 40 字內沒有「就是／意思是／指的是…」。

## 欄位（chapters.csv 主要欄）
`chapter, book, genre, genreConf, total, seen600_avg, seen600_max, qPlusOneResp, L_*（各欄位字數）, choiceSpread, choiceRatio, longestChoice, weakChoices, easyOrNoneChoices, quotaLooksOk, dupChoiceStart, respTaskLast, respEndAsk, reflEndsWithTask, reflOver220, j_*（各類評判詞）, judgTotal, inviteWords, sinOwnVoice, sinInQuote, longSentences, maxSentence, absDensity, unexplainedTerms, unexplainedList`
