# 第七階段 · 七日同行第三版

[試玩](https://st00777.github.io/bible-game-lab/v/2026-12-23-seven-days-r3/) ｜ [手機畫面與測試](https://st00777.github.io/bible-game-lab/v/2026-12-23-seven-days-r3/checks/) ｜ [CC 交接](2026-12-23-seven-days-r3/HANDOFF.md) ｜ [逐檔指紋](2026-12-23-seven-days-r3.files.sha256)

本版來源為第二版與 CC 最新 dev 0bcd33d、第十一輪決策與 #261、#262。普通圖層取代原生求助彈窗，補缺章和無排程處理，新增單一美術清單、六人截圖與內框測試。只更新獨立站。所有舊版本保留，各自手動存檔。與本機同一份檔。保留第四至六階段公開資產相對路徑，沒有上傳來源經文頁、含閱讀文字的測試截圖、真實玩家資料、雲端設定或金鑰。

### 自動測試

完整 CC dev 獨立副本加專案既有快取，255 項通過。六份合成例、315 章、630 格與當前規則對照通過。經文來源檢查沿用同一內容雜湊下的 18 章結果，基線差異及提醒保留。[交接說明](2026-12-23-seven-days-r3/HANDOFF.md)記錄原始工具不能判定的 18 項、另寫檢查結果、失敗退路及未移植項目。

複驗以一次性副本進行。使用既有 Node、Chrome、Playwright，從 v/2026-12-23-seven-days-r3 內執行。CC 指向專案 dev 快照，CUNP1_HTML 指向已查驗的快取，QA_OUTPUT 匯出為另建的站外測試目錄。測試會改寫部分結果。第一組檢查器為 CC 原檔，因舊探針無法存取新版內框，預期結束碼 2。

```sh
shasum -a 256 -c ../2026-12-23-seven-days-r3.files.sha256
node "$CC/tools/phase7/check-lab.js" . --json "$QA_OUTPUT/cc-original.json"
```

```sh
node "$CC/tools/phase7/art-manifest.js" --check art/manifest.json .
node verify/build-art.cjs --check
node verify/assets.cjs
node verify/contracts.cjs "$CC" "$CUNP1_HTML"
node verify/serve.cjs
```

另開同一資料夾，在同樣環境內執行下列命令。若有多個瀏覽器工作並行導致逾時，可將 batch 內各項拆成 node verify/test.cjs 加一個名稱。公開站可另設 SITE 含結尾斜線。rotate 和 perf 只用本機。

```sh
node verify/phase7.cjs
node verify/batch.cjs week spaces matrix edge
node verify/calendar.cjs
node verify/cloud.cjs
node verify/storage.cjs
node verify/rotate.cjs
node verify/more.cjs
node verify/perf.cjs
```

### Chrome 模擬

本機兩條七天各九章完成、回顧、存讀與隔離，36 組版面，15 組改選，九章 A 書桌、B 章畫與快速閱讀，四種雲彩模式，198 次開啟求助再返回。最大字級的 390 寬合成 E 首頁有 22 個按鈕，檢查未見小於 44 的按鈕、低於 14 的可見文字或橫向溢出。七次轉向六次需依提示重點。保守慢網兩次首頁約 4.3 秒、完整導讀約 8.7 秒，詳見[步驟與限制](2026-12-23-seven-days-r3/NOTES.md)。

### 待真機與長期

手機 LINE、Safari、Android、讀屏、跨頁返回和鍵盤、實際長期留存、量產工時、正式主程式回退、真實登入與交易均未驗證。模擬求助不會送達。未取得擴大公開引用或正式整合授權。
