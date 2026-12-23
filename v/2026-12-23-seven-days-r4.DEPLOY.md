# 七日同行 · 第四版　獨立站發行紀錄

[固定入口](https://st00777.github.io/bible-game-lab/v/2026-12-23-seven-days-r4/) · [試玩與驗收](https://st00777.github.io/bible-game-lab/v/2026-12-23-seven-days-r4/checks/) · [修改紀錄](2026-12-23-seven-days-r4/CHANGES.md) · [檔案指紋](2026-12-23-seven-days-r4.files.sha256)

依 [CC 第三版獨立審查](https://github.com/st00777/Bible-game/blob/032ed19/docs/integration/phase7-review-seven-days-r3.md)完成第 2、4、7 項。從獨立站 3b4dc42 的第三版另開新目錄。首頁只讀最近七天，月曆保留補讀與重讀，確認後鎖住情境選擇。修正六處文字與主編建議，改善橫向與裝備卡。同步 ADR 0007 第十二輪，求助標題下加入固定聯絡提示。主流程、獎勵與原圖保留。

## 來源與隔離

- dev 032ed19 的取出副本供資料、排程、契約、驗經與測試工具比對。西 4 用本版讀入時的導讀對照更新人名，不寫回歷史檔。共用目錄、卷檔、插畫與按需載入的 A 書桌仍用歷版相對路徑。需以獨立站根作網站根目錄。
- 本機最後驗收檔案原樣發布。只帶合成資料、測試摘要和 30 張示範截圖。排除本機路徑、經文快取、原始長輸出、故障截圖、填寫內容和暫存測試副本。沒有搬入正式服務或金鑰。
- 版本只寫 jr1:lab.seven.20261223.guest.v4 的手動數字進度。舊版進度留在各版，裝備可能透露是否曾寫默想。請勿填入真實個人資料。求助、留言、AI、帳號均為示範。
- 本版只有獨立試玩站。正式專案、正式玩家資料、獎勵規則、後端與歷史版本均未改動。

## 本機自動比對

- dev 隔離快照 256 項通過，六份合成範例、315 章及排程、630 個裝備欄位已比對。清單 22 章、17 張底圖，105/630 格有造型，0 錯誤及提醒。
- 專案工具離線查驗 CUNP1，共 20 章 71 筆，7 筆基線差異、4 筆提醒，無新增違規。另核對 13 個文字位置。公開只保留節次與判定。
- CC 的內框檢查器只在暫存副本把故障注入路徑從第三版指向第四版。並行執行時，建角曾有一次選弟兄卻讀回未設定。單獨重跑原工具通過，另測三種選擇各五次未重現，原因未確定。獨立執行與額外檢查詳見 [交接](2026-12-23-seven-days-r4/HANDOFF.md)。

## 本機瀏覽器模擬

- Chrome 走完兩條七天九章，含分開領取、重開、首日試穿、舊來源、合併日與回顧。跨月、跨年、提前、空日期、已完成、鎖定、並讀、橫向與裝備卡另測。360 和 390 寬大字各 34 畫面，頂、中、底共 204 次求助與返回。另驗窄螢幕、減動、失圖、慢網和停用儲存。
- 保守弱網兩次約 4.3 秒首頁可操作，約 8.7 秒導讀完整。依未壓縮大小放行，與 CC 的網速測試條件不同。
- 第 1、3、5、6 項仍交 CC。轉向七組中六組需再點，民 34「一個首領」仍有辨識差異，單卷持續失敗仍不能完成，真實帳號、多分頁與補送均待接線。

## 真機與長期

iPhone Safari、Android、LINE、讀屏、真實行動網路、長期留存及真正服務均未驗。見 [手機檢查表](2026-12-23-seven-days-r4/NOTES.md)。

## 公開站驗證 · 2026/12/23 · 4c5a871

從 [總入口](https://st00777.github.io/bible-game-lab/)與 [最新版](https://st00777.github.io/bible-game-lab/latest/)實際開啟第四版，進入直讀，確認導讀與下一步可以操作。[逐檔核對](../docs/phase7/fourth/check.json)涵蓋本版 104 份、唯讀歷史資源 96 份、總入口、版本目錄、最新版與指紋清單，共 204 份，無差異。

### 從獨立站入口操作

- [本次修改](../docs/phase7/fourth/revision.json)驗證月曆直達、月份雙向切換、選日與返回、同日兩章、空白日、重讀、提前、確認後鎖定、切換旅人、並讀和共用裝備。7 種尺寸含 320 寬與 568 橫向，大字模式下求助聯絡提示打開即見。
- [跨卷選讀](../docs/phase7/fourth/week.json)及[教會原排程](../docs/phase7/fourth/calendar.json)各走完七天九章並存讀。play 每列依序是章、累計完成日、舊計數、完成章數、閱讀次數、本章收藏件數及已領狀態。
- [同瀏覽器分版](../docs/phase7/fourth/separate.json)先存第三版第 2 天，第四版沒有讀到它。第四版存第 5 天後，各自重開分別回到 2 與 5，旁邊的測試鍵未動。另驗[停用儲存、截斷進度及 30 張驗收頁圖片](../docs/phase7/fourth/storage.json)。
- [內框對照](../docs/phase7/fourth/phase7.json)16 項通過、2 項觀察，另有[三種建角各五次](../docs/phase7/fourth/setup.json)、[68 組畫面及寬度各三次求助](../docs/phase7/fourth/spaces.json)、[9 種邊界情況](../docs/phase7/fourth/edge.json)及[民 9 圖解四模式](../docs/phase7/fourth/cloud.json)。以上皆用隔離瀏覽器與合成資料，不含真機。CC 的四項正式整合工作仍保留。

### 本機重跑

從第四版目錄執行 node verify/serve.cjs，另開終端，讓 Node 可載入 Playwright 並可使用 Chrome。QA_OUTPUT 指向站外的空目錄，避免覆蓋保留的結果。公開站重跑時將 SITE 設為第四版固定網址，保留結尾斜線。效能與轉向另在本機執行。

```sh
node verify/revision.cjs
node verify/setup.cjs
node verify/test.cjs week
node verify/calendar.cjs
node verify/test.cjs spaces
node verify/test.cjs edge
node verify/phase7.cjs
node verify/cloud.cjs
node verify/storage.cjs
```
