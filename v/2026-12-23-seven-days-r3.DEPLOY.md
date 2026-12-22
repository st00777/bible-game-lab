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

### 公開站確認 · 2026/12/23 · a7f4dc5

從總入口及最新捷徑開啟，進入直接閱讀，金句、背景與下一步均可用。[逐檔比對](../docs/phase7/third/check.json)第三版 92 份、歷代共用 96 份，加上總入口、版本目錄、最新版與指紋清單，192 份一致。

- [跨卷選讀](../docs/phase7/third/week.json)、[教會原排程](../docs/phase7/third/calendar.json)分別走完七天九章，存檔後重開，回顧與裝備保留。兩份記錄的 play 依序為章、累計完成日、舊計數、完成章數、閱讀次數、本章收藏件數、是否已領。
- 在同一測試瀏覽器把第二版停在第 2 天，第三版無法載入前一版，改存第 5 天。重開各版回到 [2 和 5](../docs/phase7/third/separate.json)，其他鍵值不變。另驗[拒絕儲存、截斷資料與 26 張驗收頁圖片](../docs/phase7/third/storage.json)。
- [內框對照](../docs/phase7/third/phase7.json)16 項通過、2 項觀察。另驗[求助 198 次](../docs/phase7/third/spaces.json)、[九種邊界情境](../docs/phase7/third/edge.json)及[雲彩四模式](../docs/phase7/third/cloud.json)。沒有操作真實玩家資料或正式服務。CC 原檢查器需另改探針，此結果不取代 CC 獨立複核。
