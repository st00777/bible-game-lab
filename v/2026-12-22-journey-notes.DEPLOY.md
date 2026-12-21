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
