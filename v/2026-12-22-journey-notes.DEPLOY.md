# 第五階段 B · 教學精修部署紀錄

[精修對照](2026-12-22-journey-notes/試玩與驗證.md)　[逐檔指紋](2026-12-22-journey-notes.files.sha256)　[實玩比較](https://st00777.github.io/bible-game-lab/v/2026-12-22-journey-notes/compare/)

以獨立站 3a9a6cf 的 guided-journey 為基底。新建 journey-notes 目錄，歷代作品保留。程式與本機試玩一致，測試腳本改用相對路徑和 Playwright 套件名，去除截圖中繼資料並轉成 JPG。僅實驗站，沒有串接正式資料、登入、AI、留言或分析服務。

### 重跑方式

在 verify 資料夾使用既有 Node、Playwright 與 Chrome。分別啟動 node serve.cjs、node old.cjs、node pairserve.cjs，均只監聽本機。另於同目錄執行下列指令。

```sh
node baseline.cjs both
node batch.cjs narrow,guide,space regression,retry,playtest return,pair
node batch.cjs week,matrix,states feedback,edges,measure timing,calendar
node batch.cjs regression,narrow,guide space,retry,pair return,feedback,edges online
node site.cjs
```

本機 Chrome 模擬結果與逐項資料見 [checks](2026-12-22-journey-notes/checks/)。舊版從 8037 載入，新版用 8036，雙版比較用 8038。初見走查為代理模擬，尚待真機與真人驗收。

## 公開站回歸

[部署版本 9f56c56](https://github.com/st00777/bible-game-lab/commit/9f56c56ea5995ca3e22716def980bdd03030fe1c)　[公開站逐項紀錄](2026-12-22-journey-notes.online.json)

- 從獨立站總入口、最新版捷徑、精修對照頁實際開啟。公開站 223 份檔案均與本機指紋相符，驗證頁有 30 張對照及試玩畫面。
- Chrome 觸控模擬重走六段。92 個狀態檢查點與本機逐筆相符，其中 62 個確認應保持安靜的畫面，20 個確認應出現的引導，10 個確認實際操作後的回饋。
- 21 個引導目標、30 次求助回程、六段略過與重開、80 處大字夜間減少動態檢查、五種尺寸的正文避讓與成就留白均通過。
- 新舊同題切換七個場景、五項操作復原、兩種無提示回程、八項求助對照與 42 組邊界檢查通過。未接觸正式站。
- 本機保留 [原版與精修版的重現對照](2026-12-22-journey-notes/checks/before-after.json) 及 [走查疑點與真機待驗](2026-12-22-journey-notes/checks/walk/report.md)。真人上輪通過的是原互動版。精修版尚未真人驗收，快速連點確認與手機鍵盤升降仍待真機確認。
