# 審稿比較頁 v2（`2026-12-20-cc-review-v2`）

給 James 在手機上實際審稿用：每章切「舊版／新版／並排」、記審稿分鐘數、判「放行／要改／退回」、寫備註，最後匯出一段純文字貼回對話。

**目前資料是假資料**（民 21–27 第一版試產的舊／新稿），之後換成 ROM3、EPH3、HEB6、REV6、GEN5、GEN37、EXO38、LEV4 的舊稿與新稿，**只換 `data/chapters.json`，不用改程式**。

## 資料格式 `data/chapters.json`

```json
{
  "meta": { "title": "頁面標題", "updated": "2026-12-20", "note": "一行說明（選填）" },
  "chapters": [
    {
      "key": "ROM3",              // 章鍵，也是 localStorage 紀錄的鍵（換資料時同一章請保持不變，紀錄才接得上）
      "title": "羅馬書 3",         // 顯示名稱
      "genre": "書信論述",         // 選填
      "old": { /* 章物件，格式同正式 content.js 的章物件 */ },
      "new": { /* 章物件；可帶 goal、budgetNote 等設計欄位，會收在「設計單」展開層 */ }
    }
  ]
}
```

- `old`／`new` 任一個可為 `null`（畫面顯示「這一章沒有這個版本」）。
- 章物件認得的欄位：`guide{intro,focus,outline[],hard[]}`、`verse`、`verseRef`、`scene`、`sceneEmoji`、`q`、`choices[{k,text}]`、`responses{A..D}`、`interact{kind,prompt,items|pairs|sides,hint,doneText,skipText}`、`reflectionTitle`、`reflection`、`baseItem`、`bonusItem`。不認得的欄位不顯示。
- **必看字數**：口徑同 `docs/phase3/inventory/inventory.cjs`（intro＋focus＋scene＋默想＋〔題目＋四選項＋回應〕或〔互動提示＋項目＋提示＋完成文〕，不含金句）。
- 分層：必看層直接顯示；節次大綱、難處說明、裝備、設計單在「展開」層，點開才看。

## 審稿紀錄與隱私

- 全部存在這個瀏覽器的 `localStorage`，鍵前綴 `ccreview.v2.`（`ccreview.v2.r.<章鍵>`＝該章計時／判定／備註，`ccreview.v2.ui.*`＝檢視與字級）。
- 沒有「清除全部」功能，也不碰正式遊戲、羊圈或其他版本的鍵。不連任何外部服務、不放 GA、不載網路字型。
- 計時：背景超過 2 分鐘自動暫停（只算到離開那一刻）；重新整理後若離開超過 2 分鐘也會暫停。
- 匯出：頁尾「產生紀錄」→「一鍵複製」，內容為「章｜判定｜分鐘｜備註」每章一行。
