# 標準 3.0 v2 自檢工具（measure／check-v2）

零外部套件、Node 18、只讀不寫。經文只讀本機 CUNP1 快取（`~/bible-work/.cunp1-cache`，可用環境變數 `CUNP1_CACHE` 改）與正式專案 `scripts/scripture-strict.js`（`SCRIPTURE_STRICT` 可改）；**不上網**。

| 檔案 | 用途 |
|---|---|
| `measure.cjs` | 批次防套句量測 M1–M10（含 2026-12-20 新增 M6b） |
| `check-v2.cjs` | 修訂章「字母與立場」比對；**新章模式**跑 §13.1 其餘全部檢查 |
| `newchapter.cjs`、`lib.cjs` | 新章檢查本體、兩支共用函式 |
| `test/regression.test.cjs` | 回歸測試 |

## 用法

```
node measure.cjs <章節.json> [--compare <第二個.json>] [--ref <參照集.json>] [--json]
node check-v2.cjs <舊稿.json> <新稿.json> [--map 對照.json] [--design 設計單檔或資料夾] [--json]
node check-v2.cjs --new <新稿.json> [--design 設計單檔或資料夾] [--json]
node --test --test-reporter=dot test/regression.test.cjs
```

新稿裡「舊稿完全沒有」的章自動走新章模式（舊式「空舊稿 `{}`＋新稿」也會）；舊稿有、只是兩邊不是四選一的修訂章照舊略過。結束碼：有 ✗ 擋＝1。

## 實驗站專用的 `_meta` 欄位（不進正式 content）

- `_meta.safety`：`[{field, text}]`，登記 intro（或 hard 等）裡的**安全句原文**。`field` 用章物件路徑（`guide.intro`、`guide.hard[3]`）。
  工具把 intro 的安全句從字數預算與必看合計扣除，另列「安全句 N 字」；登記句在該欄找不到（或欄位不存在）＝**報錯**（防登記與成品漂移）。登記只該放主編認定的安全句短版。
- `_meta.exit` / `_meta.exits`：出口宣告。`exit: {where:'reflection', form:'c'}`；`exits` 可為陣列、`{doneText:{form}, skipText:{form}}`，或字串「doneText：形式 a｜skipText：形式 d」。
  有宣告就以宣告為準，形式不靠關鍵詞猜；工具只驗「欄位有字」＋「有向神的對象」。
- `_meta.budget`：機讀字量預算（`intro/focus/scene/choice/resp/item/doneText/reflection/seenTotal`）。沒有就讀設計單 `design/<KEY>.md` 的「字量預算」行（`--design` 可指定），再沒有就用標準 M10 預設並標「無預算」。

## 各項檢查與限制（硬錯＝擋；提醒＝交主編）

| 檢查 | 位置 | 性質 | 限制／可能誤報 |
|---|---|---|---|
| 欄位齊全（含 hard、interact 各欄、positions／notYetType／_writerNotes／_meta） | check-v2 新章 | **硬錯** | `_writerNotes` 只以鍵名判斷有無「自檢／不確定／時間」，僅提醒 |
| 各欄字數對預算（intro 扣安全句） | check-v2 新章、M10 | 無 budgetNote＝**硬錯**；有 budgetNote＝提醒 | 預算解析自設計單那一行文字，格式變了會變「無預算」；skipText「一句」不驗 |
| 回應節數 ≤1、指示句 | check-v2 新章、M10 | **硬錯** | 節號用正則抓；「5、9、19 節」這種列舉算 1 處 |
| 選項以「還沒辦法：」標籤開頭 | check-v2 新章 | **硬錯** | |
| 內部術語（位置／讀法／我還好／還沒辦法／出口／形式／必看層） | check-v2 新章 | 提醒 | 詞是單純子字串，「位置」「形式」可能是一般用語 |
| 出口：宣告→有字、有向神的對象；doneText 有出口而 skipText 沒有 | check-v2 新章、M8 | 宣告出口卻無對象＝**硬錯**；doneText／skipText 不對稱＝提醒（M8 則算超標） | 「向神的對象」＝GOD 詞（向神／禱告／祢…）或點到金句字句（「」內且為金句子字串）。**啟發式**：只驗看得到對象，不判對象是不是真的指向神 |
| M8 可見率 | measure | M8 超標＝❌ | 默想題有出口或 doneText＋skipText 都有＝1；只有 doneText＝「完成互動者 1」另列、不給 1（互動章即 0） |
| 「」引文逐條 `judge` | check-v2 新章 | FAIL（改字、拼接、節號錯）＝**硬錯**；找不到對應經文＝提醒（可能是非經文，需登記） | 跨章引文（如「民 20:12」）會「找不到」；WARN_CLAUSE 等片語通過不報 |
| 引文實際所在節 vs 句中最近標的節號 | check-v2 新章 | 提醒 | 「最近」＝同句內距離最近的節號；已排除「N 節說／寫」引介下一條引文、`；` 之後的節號。長句多引文仍會誤報（例：「43 節是…（42 節），他們「…」」就會列出，交主編） |
| M6 範圍宣稱詞（這一帶、那裡、同一段、夾在、接在…後面、往前幾節、沒有說、推不出、先前、一帶＋原有宣稱詞） | measure | 提醒（恆為待核對） | 詞表很寬、**必然誤報**；「這裡」後接「不／只／照／就／先」略過。標的節號＝句中節號，沒有就用 outline 所在段落節範圍 |
| M6b 重話候選 | measure | 提醒 | 詞表 `lib.cjs` `HEAVY_WORDS`；「出現」＝金句／intro（扣安全句）／focus／scene／互動／選項／回應／默想裡的「」引文經 judge 落在該節，或單點節號（範圍如「8–19 節」不算）；outline、hard 不算；轉述（沒引文沒節號）會被列為沒出現。需 CUNP1 快取，沒有就略過並說明 |
| 安全句登記一致 | measure、check-v2 | **硬錯**（登記找不到） | intro 看起來有「讀到 N 節若」卻沒登記，只提醒 |

沒做：A 類句界判讀整合（`WARN_WHOLE_INCOMPLETE`）、跨批相鄰檢查、emoji 檢查、用字一致性、換書日前置清單（主編工具建議 4、7–11，不在這次範圍）。
