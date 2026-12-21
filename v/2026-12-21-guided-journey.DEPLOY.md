# 旅人帶路 · 獨立實驗站部署紀錄

[試玩](https://st00777.github.io/bible-game-lab/v/2026-12-21-guided-journey/)　[兩版互動比較](https://st00777.github.io/bible-game-lab/v/2026-12-21-guided-journey/compare/)　[研究和走查](2026-12-21-guided-journey/試玩與驗證.md)　[檔案指紋](2026-12-21-guided-journey.files.sha256)

以獨立站 8f43fd5 的 trail-guide 為基底，保留舊目錄與美術，另建 guided-journey。改動集中在首頁、導引、返回目的地、章畫、跨月顯示、裝備完成日與求助位置，加入獨立練習、比較頁和驗證頁。全在獨立儲存庫，未改正式站。舊版固定網址不變。主站入口只新增版本、取消上一版最新標記、更新最新轉址。

程式與本站本機試玩一致。測試工具中把本機 Playwright 絕對路徑換成套件名，伺服器改用相對目錄。證據圖轉為 JPG，去除中繼資料。研究只附原址與觀察，不複製其他遊戲圖片。無登入、遙測、真實資料或正式後端。重整頁面即回到試玩起點。隔離的求助畫面無法送出到教會或管理員。

## 可重現走查

在本版 verify 目錄用現有 Node、Playwright 與 Chrome。使用乾淨的獨立視窗。分開啟動 node serve.cjs、node old.cjs、node pairserve.cjs，僅監聽本機的 8026、8027、8028。另在同目錄執行以下命令。

```sh
node batch.cjs guide,narrow,return calendar,edges,feedback,week matrix,states,measure retry,playtest,pair timing
node batch.cjs guide,narrow,return calendar,edges,feedback,week matrix,states,measure retry,pair timing online
node site.cjs
```

- 本機自動檢查含視窗定位、觸控命中、操作狀態、複習還原、錯路、載入失敗、跨日、求助、比較頁和字級。原始結果見 [checks](2026-12-21-guided-journey/checks/)。
- Chrome 觸控模擬的 [17 項走查](2026-12-21-guided-journey/checks/playtest.md) 使用假資料。公開版不注入圖片及腳本故障，不重跑只供本機的 17 項測試。
- 初見觀察由隔離代理執行。尚未驗真人教學成效、手機實機與正式服務。
