# 七日同行 · 第八階段第四版給 CC 的交接

[切換新版](https://st00777.github.io/bible-game-lab/v/2026-12-23-crossing-r4/journey.html) ｜ [七位旅人與設定畫面](https://st00777.github.io/bible-game-lab/v/2026-12-23-crossing-r4/checks/) ｜ [試玩頁原始碼](journey.html) ｜ [第四版](../2026-12-23-seven-days-r4/) ｜ [保留的圖文試讀](../2026-12-23-reading-studio/)

依 [dev 18e4edb 第八階段交接](https://github.com/st00777/Bible-game/blob/18e4edb/docs/integration/phase8-handoff.md)、[方案第 11 節](https://github.com/st00777/Bible-game/blob/18e4edb/docs/integration/phase7-integration-plan.md#11-既有玩家的新版教學james-2026-12-23-要求納入) 與 [K46–K50](https://github.com/st00777/Bible-game/blob/18e4edb/docs/integration/codex-integration-contract.md) 做獨立試玩。已對照 [CC 設計交辦單](https://github.com/st00777/Bible-game/blob/18e4edb/docs/integration/phase8-handoff-kouko.md) 第 3、4 節。切換頁模擬舊版入口，沒有連入正式首頁。這份交付涵蓋帶路、設定安排與第四版文字。書桌、正式預設、資料遷移和發布仍由正式整合線處理。

## 第四版收尾

依 [CC 第 2.1–2.3 節](https://github.com/st00777/Bible-game/blob/7ffd4ae/docs/integration/phase8-review-crossing-r3.md) 修正 14 項。獨立程式審查再核對後無剩餘必改。

- 重新開章仍可重選。「繼續」發現只有草稿時，回到情境或互動題。可重選、略過互動、回看及領取，原默想仍在。回應、默想及領取都檢查當章作答。首次帶路改為「沒有對錯，選最接近你此刻的一個。」
- 說明有進度和新帳號的差別。兩個登入範例皆已有進度，不模擬新帳號合併。登入者全部重置會清本機記號、字體大小、明天約定和草稿，同頁用合成帳號示範同步，保留登入與個人資料。真實登入與雲端未介接。
- 手動重看改用常用入口標題。站號按實際目標重算，今天完成時從 1／3 開始。調整字體大小、對照表、日記、紅點、閱讀頁插圖、牧區用途、確認、重置、減少動態與明天約定的說明。
- [CC 第八階段檢查](checks/crossing.txt) 以 7ffd4ae 驗入口與互動。[重置防錯](verify/reset.cjs) 另驗帳號資料、訪客衣服成就、缺答不可領。資料對照沿用第三版 18e4edb 的 315 章，後續 dev 新增的申 1、2 及排程沒有納入實驗。

## 手機試玩

1. 預設為 C。按「切換到新版」後先看看自己的三個數字。可點「我自己走走」，試著找月曆、衣櫃、日記，再從首頁「帶我走」重看常用入口。指引可以直接點亮起的入口，也可用「下一個」看完。
2. 從「回切換頁」再進一次，同一位不會自動重教。點「換旅人試玩」，改用 E、有進度的訪客，再回 C。訪客在旅程回顧看得到日記的登入提示，帶路與對照表不介紹日記，求助不出現「我的留言」。A 沒有完成紀錄，只提供首次靈修；另可用「建立新旅人」從建角走起。
3. 上方可隨時求助。C 和 E 各有一則虛構未讀回覆，打開「求助 → 我的留言」後紅點消失。訪客有明文登入入口。首頁可辨識登入者。設定先放字體大小，再放帳號、個人資料、更新公告、明天約定與閱讀方式。訪客要登入才能填個人資料。重置單獨放在最下面。小組從範例挑選，首頁可見，重整即清除。
4. 試玩登入可選 LINE 對應 F 或 Google 對應 E。兩者都不發出登入請求。合成身分的進度分開保留，本頁換人會捨棄未送出的草稿。登入時不提供「只重置靈修進度」。全部重置會確認，僅處理當前合成身分的本機資料，模擬登入者保持登入並恢復帳號進度。訪客只重置進度會保留暱稱、性別、身上的衣服與成就。重整會重新載入合成範例。

5. 開啟「明天約定」後到領取頁可選時段、改約或關閉。不發提醒，範例只留在本頁。月曆顯示單章標記、合併日、部分完成數及尚未有內容的提示。情境題同一趟確認後不能改選，回看經文及「繼續」仍保留。從章畫、快速翻頁、直接閱讀或月曆重新打開尚未完成的章，可重新選。已完成的選擇維持原紀錄。

## 驗收對照

[跨版隔離](checks/isolation.json) 以全新瀏覽器驗證第三、四版記號互不影響。訪客登入不移交記號，全部重置只清目前身分。

[操作驗收](checks/result.json) 使用 Chrome 觸控操作。預期值取自正式相容層 buildHomeView，A、C、D、E、F 用 CC 的範例原檔，300 天和有進度訪客由實驗站建立後交同一相容層計算。裝備計入初始物與稱號。

| 旅人 | 天 | 章 | 件 | 切換時的結果 |
|---|---:|---:|---:|---|
| C | 3 | 4 | 8 | 合併日只算一天 |
| D | 1 | 1 | 3 | 已有稱號 |
| E | 3 | 3 | 5 | 同圖王冠仍分兩件 |
| F | 1 | 1 | 3 | 缺少舊日記內容也能回顧 |
| 300 天 | 300 | 300 | 508 | 長期進度正常 |
| 有進度的訪客 | 1 | 1 | 3 | 只講這支手機與書卷進度 |
| A | 0 | 0 | 2 | 無改版卡，出現首次靈修 |

- 共 89 張圖。另附 C → E → 訪客 → C 四步、320×568／390×844／844×390 訪客與登入者的標準字及最大字設定首屏共 12 張。六位既有旅人各有改版卡、四站、略過後、重看、對照表八張圖。比較略過及走完前後的進度、草稿、已確認選擇、成就與日記，逐欄相同。實點月曆、衣櫃、成就、人物冊、書卷與閱讀。[靈修流程測玩](checks/flow.json) 另從建角走到領取兩件裝備，查驗 E 的日記、回應和重整。
- 最大字級測 390×844、360×740、320×568、844×390、740×360、568×320 再回直向。每站重開求助並返回，檢查目標、返回、略過與下一步觸控中心、44 像素高度、無遮蓋、減動下零動畫及無障礙樹文字。抽掉月曆目標會自動跳過。另驗切換帳號、登入擋板、延遲取得記號，以及儲存被拒時在本頁免重教。
- [CC 原版檢查器](checks/cc-frame.json) 符合 16、觀察 2、不符 0，16 個故障都抓到。觀察為成就頁經文與無排程時的首頁標示。[觸控對照](checks/touch.txt) 無框建角 20 次與轉向 14 次，均未漏第一下。有框轉向 14 次漏 12 次，故玩家捷徑採無框頁。
- [資料契約](checks/contracts.json) 六份合成範例、排程及 315 章欄位對照無新增差異。沿用第四版舊章的字句基線。依 [第四版複審第 3 節](https://github.com/st00777/Bible-game/blob/18e4edb/docs/integration/phase7-review-seven-days-r4.md) 補民 21 的認罪、禱告和得活，修改民 20 首頁、民 19 看圖引導、圖說和「今日情境」，另採用兩項選做提示。另同步核准的西 4 導讀、利 19 情境與後續 PR #273 的「今天聚焦」用詞，未取用圖文實驗改寫。沒有改金句、選項和回應。[民 19–21、西 4、利 19 既有引文](checks/scripture.json) 使用 CC 工具與帶版本識別的 CUNP1 快取離線驗證，民 20 基本裝備有一筆原有跨句提醒，西 4 基本裝備為已列冊的「儆／警」差異，沒有新增問題。首次提示依 CC 複審更新。

## 接線邊界

- [guide.js](guide.js) 與 [coach.js](coach.js) 由第五階段 journey-notes 的首次靈修帶路、真實目標定位、遮罩及重排邏輯改編。只有主動切換與「帶我走」會觸發，不掛開機、閱讀、公告或完走儀式。未帶練習，不借換進度，不指答案。直接網址帶 who 或 day 可像第四版一樣進舊測試案例。要查看切換請帶 view=welcome。已完成當日而沒有三個入口時，自動略過該站。
- [marks.js](marks.js) 與 [storage.js](storage.js) 採用已核准的 K50。鍵為 jr1:guide:{合成帳號} 或 jr1:guide:guest，值只有教學版次 1。GitHub Pages 與正式遊戲同網域，所以存於獨立的 jr1:lab.crossing.20261223.r4 瀏覽器資料庫。各種訪客範例用各自的儲存區模擬不同手機，互不冒用，登入不繼承訪客記號。儲存失敗時安靜回退到本頁記憶體。只有 guest 可以另行選用 jr1:lab.crossing.20261223.r4.bookmark 數字書籤。無框與有框共用本版記號。有框版只有父頁負責儲存。正式版沿用 CC 的儲存管理與帳號判斷，實驗檔案不匯入。
- 換人時先取消，讀取回來比對帳號序號、流程和頁面。強制收起不記看過、不派事件。[本頁的事件口徑](docs/metric-changelog.md) 只為查驗，沒有傳到分析服務。
- [附加檢查](checks/extra.txt) 逐件核對 635/635。民 34「一個首領」先反查背包，與該角色原本臉孔相同時明說無法分辨，不推測穿戴來源。單卷失敗時可重試，仍不能完成。實驗版已補月曆章名與重新開章規則。正式接線由 CC 使用 outfit、完整卷退路、正式月曆和正式章節工作階段。此次未改正式版、真實帳號、資料庫、規則、雲端或預覽環境。
- 尚未驗真機、LINE 內開、Safari、Android、實際讀屏與真人理解。真機請從無框入口各試建角及轉向五次，確認首點、求助返回與鍵盤收合。James 已試玩第三版。圖文試讀另案收尾，沒有移植到這一版。

## 重跑

以獨立站版本目錄為工作目錄，CC 指向 18e4edb，REVIEW 指向 7ffd4ae 的本機副本。先執行 node verify/serve.cjs，另開視窗依序重跑。Playwright 需能找到 Chrome。經文快取僅供本機使用。

```sh
node verify/build-art.cjs --check
node verify/assets.cjs
node verify/contracts.cjs "$CC" "$CUNP1_CACHE"
node verify/reset.cjs
node verify/isolation.cjs
node verify/flow.cjs
node verify/transition.cjs "$REVIEW"
node "$REVIEW/tools/phase8/check-crossing.js" http://127.0.0.1:8073/v/2026-12-23-crossing-r4/journey.html
node verify/gallery.cjs
node "$CC/tools/phase7/check-lab-frame.js" ../.. v/2026-12-23-crossing-r4 --mutate
node "$CC/tools/phase7/check-lab-extra.js" ../.. v/2026-12-23-crossing-r4
node "$CC/tools/phase7/check-first-tap.js" ../.. v/2026-12-23-crossing-r4 10 2 0,200
node "$CC/tools/phase7/check-rotate.js" ../.. v/2026-12-23-crossing-r4 "$NODE_PATH" 2
```
