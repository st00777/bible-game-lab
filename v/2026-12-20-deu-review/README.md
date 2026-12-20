# 申命記審稿頁 v2s（`2026-12-20-deu-review`，單稿計時）

自 `2026-12-20-cc-review-v2` 複製。**差別**：`meta.single: true` 時隱藏舊版／新版／並排切換，每一筆只顯示一份稿（`label` 標來源，例「3.0 試產稿」「現行產線稿」），只計「只看這份稿」；鍵前綴改 `ccreview.v2s.`，與 8 章審稿頁分開。

**用途**：標準 3.0 影子試行（實驗站 `docs/phase3/09-limited-trial-evaluation.md` 第 6 節）。3.0 稿與同章現行產線稿各是一筆、各自計時（例 `DEU1`＝3.0 稿、`DEU1-cur`＝現行產線稿）；加入新的一筆不會影響既有紀錄（指紋只看該筆內容）。**已有人開始審的那一筆，內容不要再改**——一改指紋就變，計時從零開始（舊紀錄保留但不計入）。

**目前資料（2026-12-20）**：DEU1、DEU2 的 3.0 試產稿（`docs/phase3/standard-v2/pilot-new/new/`；拿掉 `_meta`、`_writerNotes`、`positions`、`notYetType`，`_meta.goal` 收進「設計單」展開層）。

以下為 v2 原說明，除上述差別外皆適用。

---

# 審稿比較頁 v2（`2026-12-20-cc-review-v2`）

給 James 在手機上實際審稿用：每章切「舊版／新版／並排」、記審稿分鐘數、判「放行／要改／退回」、寫備註，最後匯出一段純文字貼回對話。

**目前資料（2026-12-20 換入）**：標準 3.0 第二版試產 8 章，順序 GEN5、GEN37、EXO38、LEV4、ROM3、EPH3、HEB6、REV6。舊版取自 `docs/phase3/standard-v2/pilot/old-batch.json`（正式專案 dev `91371bd` 的 content.js，即目前正式站內容），新版取自同資料夾 `new-batch.json`（主編第二關已套用的定稿；HEB6 是暫定稿）。換入時拿掉了 `_writerNotes`、`_provisional`、`_archived`、`positions`、`notYetType`、`stanceMap` 這些團隊欄位（原檔仍保留）。之前的民 21–27 假資料已移除。

## 資料格式 `data/chapters.json`

```json
{
  "meta": { "title": "頁面標題", "updated": "2026-12-20", "note": "一行說明（選填）" },
  "chapters": [
    {
      "key": "ROM3",              // 章鍵，也是 localStorage 紀錄的鍵（換資料時同一章請保持不變，紀錄才接得上）
      "title": "羅馬書 3",         // 顯示名稱
      "genre": "書信論述",         // 選填
      "reviewHint": "本章測：…",   // 選填：給審稿人的提示，顯示在章名下方（可用 \n 換行）
      "old": { /* 章物件，格式同正式 content.js 的章物件 */ },
      "new": { /* 章物件；可帶 goal、budgetNote 等設計欄位，會收在「設計單」展開層 */ }
    }
  ]
}
```

- `old`／`new` 任一個可為 `null`（畫面顯示「這一章沒有這個版本」）。
- 章物件同時有 `interact` 和 `q` 時（類型Ⅲ：新玩家只做互動，舊四選一只在重看舊紀錄時出現），四選一收進「舊四選一（凍結…）」展開層；排序題的項目照資料順序（正確順序）列出，並註明遊戲裡會打亂。
- 章物件認得的欄位：`guide{intro,focus,outline[],hard[]}`、`verse`、`verseRef`、`scene`、`sceneEmoji`、`q`、`choices[{k,text}]`、`responses{A..D}`、`interact{kind,prompt,items|pairs|sides,hint,doneText,skipText}`、`reflectionTitle`、`reflection`、`baseItem`、`bonusItem`。不認得的欄位不顯示。
- **必看字數**：口徑同 `docs/phase3/inventory/inventory.cjs`（intro＋focus＋scene＋默想＋〔題目＋四選項＋回應〕或〔互動提示＋項目＋提示＋完成文〕，不含金句）。
- 分層：必看層直接顯示；節次大綱、難處說明、裝備、設計單在「展開」層，點開才看。

## 審稿紀錄與隱私

- 全部存在這個瀏覽器的 `localStorage`，鍵前綴 `ccreview.v2.`（`ccreview.v2.r.<章鍵>`＝該章計時／判定／備註，`ccreview.v2.ui.*`＝檢視與字級）。
- 沒有「清除全部」功能，也不碰正式遊戲、羊圈或其他版本的鍵。不連任何外部服務、不放 GA、不載網路字型。
- 計時（2026-12-20 修正）：①切換章節時自動停前一章，不會兩章同時累計；②時間分三桶——只看舊版／只看新版／並排比較，切檢視時當下那桶結算、新桶接著算；③紀錄鍵＝`r2.<章鍵>.<稿件指紋>`，指紋由該章舊版＋新版內容算出，稿件一改就是新的一筆從零計，舊稿紀錄與舊格式 `r.<章鍵>` 原封保留（畫面與匯出會列出、不計入本稿）；④背景超過 2 分鐘自動暫停（只算到離開那一刻），重新整理後同理。
- 計時邏輯在 `timer.js`（純邏輯、時間由外部傳入）；假時鐘單測：`node timer.test.cjs`（12 項斷言，含 A、B 各審 60 秒各只累計 60 秒）。
- 匯出：頁尾「產生紀錄」→「一鍵複製」，內容為「章｜判定｜分鐘｜備註」每章一行。
