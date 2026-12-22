# 七日同行 · 第七階段獨立實驗紀錄

[固定試玩網址](https://st00777.github.io/bible-game-lab/v/2026-12-23-seven-days/) ｜ [畫面與檢查](https://st00777.github.io/bible-game-lab/v/2026-12-23-seven-days/checks/) ｜ [試玩說明](2026-12-23-seven-days/NOTES.md) ｜ [與正式契約的差異](2026-12-23-seven-days/CONTRACT.md) ｜ [逐檔指紋](2026-12-23-seven-days.files.sha256)

## 交付範圍

- 獨立站以 a7ba761 為起點，另加一個版本，只更動實驗目錄的版本清單及最新版捷徑。未改前六階段、正式站、正式資料、雲端設定或登入。網站與儲存庫供持連結者試閱，不用這次結果推論已取得擴大發行同意。
- 本機與 Pages 共用同一份檔案。沿用第四階段信件畫、第五階段的目錄與按卷檔、第六階段的共用規則、圖示、人物與 3D 書桌等，需保留歷代資料夾結構。新產出見[美術製作記錄](2026-12-23-seven-days/art/PROMPTS.md)。無額外上傳經文章檔、來源網頁、原始生成大圖、測試瀏覽器資料或帶有引用的閱讀截圖。
- 來源為 CC 的 dev f13aa57 及六份合成範例，對照 main 4698ed8 和整合分支 1f45036。以去除裝備說明的資料投影和既有目錄重現示範。僅讀寫 lab.seven.20261223.guest.v1 一個本機手動存檔，試玩內框不能讀同源儲存。選項、暱稱、心情與輸入內容不進存檔。完整讀章由玩家主動開外站。模擬求助與回應沒有網路服務。
- 兩條七日路線都使用模擬日期。第一條為九章跨卷選讀，第二條為原排程。沒有改教會進度、正式發獎或主程式的玩家欄位。

## 自動測試

在與工作區隔離的 dev 快照，六份合成例可重建，既有 npm test 通過 234 項。經文工具依 CUNP1 快取檢查 18 章 65 項，沒有新增違規，基線內 6 筆和其他提醒 4 筆仍保留。對照 315 章、630 件、390 組部位和圖示，另測 304 章普通題、5 章排序、6 章配對的內容結構。這是資料與規則對照，未逐一手玩所有章。

在一次性驗證副本內執行。需能讀取原 dev 快照及已驗明 CUNP1 的本機快取，另需 Node、已安裝 Playwright 與 Chrome。執行前設定 CC、CUNP1_HTML、QA_OUTPUT 三個路徑，最後一個為站外空目錄。驗證腳本會重建部分 JSON，先比對指紋。

```sh
cd v/2026-12-23-seven-days
shasum -a 256 -c ../2026-12-23-seven-days.files.sha256
node verify/contracts.cjs "$CC" "$CUNP1_HTML"
node verify/assets.cjs
node verify/serve.cjs
```

另開同一資料夾，匯出 QA_OUTPUT 後執行。慢網與旋轉只測本機。公開版可另設 SITE 為固定試玩網址，包含最後的斜線。

```sh
node verify/batch.cjs week spaces matrix edge
node verify/storage.cjs
node verify/more.cjs
node verify/rotate.cjs
node verify/perf.cjs
```

## 本機瀏覽器模擬

- 新訪客走完九章七天、首日穿戴、合併兩獎、存讀重整、舊物回查。另驗讀取截斷存檔、拒絕存取、旁邊鍵值保留。模擬會員草稿不跨旅人。
- 36 組首頁與閱讀版面，另測 18 種狀態、九張章畫、九章 A 書桌、十五組尺寸與字級改選，360 與 390 寬各 33 種畫面頂中底共 198 次求助往返。圖片、章檔、3D 和模擬回應都另測失敗。保守慢網兩筆見 [performance.json](2026-12-23-seven-days/checks/performance.json)。
- 轉向七組最後均能正確送出當次選擇，六組的下緣有一次觸碰被外框接收。偵測後保留底部空間並提示重新點選，沒有自動代按。未宣稱完全消除。

## 真機與長期

尚待實際 iPhone、Android、LINE、讀屏、鍵盤、外頁返回及真實行動網路。長期累積與回歸均為合成狀態。實際留存、玩家理解、長輩使用、量產工時及原主程式接入後的行為均未驗。詳見[真機清單](2026-12-23-seven-days/NOTES.md#真機檢查)。
