# 第三階段・字型與閱讀體驗研究（CC，2026-12-20）

> 範圍：唯讀盤點正式版（Bible-game `bible-game-v2.html`、`app.js`）與叩叩實驗版（`v/2026-12-19-phase2-yunqi-r2/`、`v/2026-12-19-phase3-journey/app/`），研究繁中長閱讀字型，設計可選的「閱讀風格」。
> 比較樣品：`v/2026-12-20-cc-reading-lab/`（手機優先，可即時切換字型、字級、長輩視角、舊版樣式）。
> 沒有改動正式專案、叩叩的資料夾、玩家資料。**沒有任何真機、LINE 內建瀏覽器實測**；標「未實測」的都是這個意思。

---

## 0. 結論（先看這裡）

1. **閱讀量很大**：以 13 個代表章來算，玩家一章實際讀到的流程文字約 **875–2,060 字**（導讀＋金句＋情境＋題目＋四選項＋所選回應＋默想＋裝備；樣品頁每區塊都有標字數）。所以字型與版面是核心品質，不是裝飾。
2. **正式版的最大問題不是字型，是「字級只放大一部分」**：字級設定（小14／中16／大19px）只改 `--fs-body`；全檔 220 處 px 字級宣告中有 **135 處小於 14px、55 處小於 12px**，選「大」時這些小字完全不動。長輩選了最大字，導讀折疊標題以外的標籤、步驟說明、裝備說明、出處仍是 10–13px。
3. **正式版有數個對比不及格**：金句標籤橘字 2.28:1、綠底白字「完成」鈕 2.05–2.78:1、步驟完成小標籤 2.78:1；主要內文本身 13.2:1 很好。
4. **叩叩實驗版（紙本宋體＋黑體操作）的方向對，但有兩個風險**：(a) 完全沒有載入網路字型，宋體靠 `Songti TC` → `Noto Serif TC` → `PMingLiU` → `serif` 碰運氣；iOS 是否內建宋體未能證實（W3C 的字型對照表把 iOS 的 Songti TC 列為「可下載、非系統字型」），Android 多半不是你期待的宋體——**同一款遊戲在不同手機會長得不一樣，這是最該先用真機驗的一項**；(b) 字級三段在 r2 只放大經文，導讀／題目／選項維持 16px；phase3 才補上導讀面板文字（≥18px），但小字（14px 以下）仍固定。
5. **字型建議（結論）**：預設用「**經典混排**」＝**黑體系統字**做導讀、情境、選項、回應、默想與介面（內建、零下載、各平台都有）＋**宋體**只用在章名、經文金句、題目（自託管、依遊戲全部用字做子集，約 **250 KB 一次、可永久快取**）。另提供「書卷宋體」「清楚黑體」「溫和楷體」「系統預設」四種可選，字型風格與字級（標準17／大20／特大23px）**各自獨立**。
6. **Google Fonts 對這個產品不划算**：因 unicode-range 切片（每片約 80 KB），即使只用 80 個字，也要下載約 10 片＝**約 0.9 MB**；整章黑體約 1.3 MB、宋體約 1.8 MB。**自託管子集**同樣覆蓋全部 2,607 個用字，宋體一份只要 **0.25–0.54 MB**。（估算，非瀏覽器實測，方法見附錄。）
7. **用字覆蓋**：思源黑體／宋體 TC、霞鶩文楷 TC 對遊戲全部 2,607 個中日韓用字**零缺字**；jf 粉圓缺 5 字（賙、咷、稭、讟、幂；賙濟的「賙」在內容中使用），**不建議當正文字型**。
8. **授權**：思源黑體／宋體 TC（OFL）、霞鶩文楷 TC（OFL 1.1）、源樣明體（OFL 1.1）、jf 粉圓（OFL 1.1）都可網頁自託管、子集化（要保留授權檔）。**教育部標準楷書是 CC BY-ND（禁止改作）**——子集化算不算「改作」要先問教育部，**不建議用**；**全字庫正楷體授權條款本次未查到原文**，未下結論。
9. **導入正式專案的最小路徑**：新增 `fontStyle`（只存裝置本機 localStorage，不寫雲端）＋把 135 處 <14px 的字級改成「相對 `--fs-body` 的 token、且有 14px 下限」＋ 自託管子集字型。風格不影響存檔、日記、玩家資料。細節見 §3.4。

---

## 1. 盤點：新舊版目前的字型與版面

### 1.1 正式版（Bible-game）

- **字型堆疊**：`bible-game-v2.html:31` 以 Google Fonts 載入 `Noto Sans TC 400/500/700/900` ＋ `Noto Serif TC 400/700`（`display=swap`）。`body` 為 `'Noto Sans TC',sans-serif`；經文 `.verse-text`、`.fb-verse-box`、`.ach-unlock-verse` 為 `'Noto Serif TC',serif`；其餘全部黑體。沒有自託管、沒有子集。
- **字級設定**：有。`app.js` `applyFontSize/setFontSize`：`fs-sm/md/lg` → `--fs-body` ＝ **14／16／19px**；存 `localStorage.fontSize`，登入後同步到 Firestore `users/{uid}.fontSize`。**沒有字型設定。**
- **字距**：內文不設（0）；只有小標籤用 `.05–.15em`；行事曆章名擠到 `-0.3px / -0.5px`。
- **版面寬**：`.container{max-width:420px}`，手機上每行約 20–22 字（16px），長度合適。

| 用途 | 字型 | 字級 | 行高 | 色（對底色對比） | 備註 |
|---|---|---|---|---|---|
| 章名／區塊大標 | 黑體 | 14–18px 固定 | 1.6 | 內文色 | 不隨字級變 |
| 經文金句 | 宋體 | `--fs-body` | 1.85 | #3D2B1F／#FFF8E7（約 12:1） | 隨字級 |
| 金句標籤「今日金句」 | 黑體 | **11px 固定**，字距 .15em | — | 橘 #FF8A65／#FFFDF8 = **2.28** ✗ | 不及格 |
| 出處 | 黑體斜體 | **12px 固定** | — | #7A6050 = 5.7 | 中文斜體是假斜體 |
| 導讀概述 | 黑體 | `--fs-body` | 1.8 | 13.2 | 好 |
| 導讀焦點框 | 黑體 | body−1 | 1.75 | 紫左線 | 隨字級 |
| 節次大綱／難處 | 黑體 | **body−2（標準＝14px、小＝12px）** | 1.7 | 灰棕 5.7 | 小字級下 12px |
| 折疊標題 | 黑體粗 | body−2 | — | 灰棕 | |
| 情境框 | 黑體 | `--fs-body` | 1.8 | 12.0 | |
| 題目 | 黑體粗 | body+1 | 1.6 | 內文色 | |
| 選項 | 黑體 | `--fs-body` | 1.6 | 內文色 | 選項字母 11px |
| 回應 | 黑體 | `--fs-body` | 1.8 | 12.6 | |
| 默想引導 | 黑體 | `--fs-body` | 1.7 | 灰棕／#FFF8E7 = 5.5 | 用灰色降低視覺權重，但這是要讀的內容 |
| 默想輸入 | 黑體 | max(16px, body) | 1.7 | 內文色 | 16px 以上可避免 iOS 放大，好 |
| 按鈕（完成、綠鈕） | 黑體 900 | **15px 固定**，字距 .08em | — | 白／#4CAF50 = **2.78** ✗，白／#7BC67E = **2.05** ✗ | 主要行動鈕對比最差 |
| 紫色按鈕 | 黑體粗 | body−1 | — | 白／#9C7BB5 = 3.55（僅大字及格） | |
| 步驟列說明、裝備說明、成就、日曆 | 黑體 | **9–13px 固定** | 1–1.7 | 灰棕 5.2–5.7；綠 #4CAF50／白 2.78 ✗；紫標籤 3.18 ✗ | 大量小字 |

統計（`font-size:Npx` 宣告，字面值）：HTML 220 處（<12px：55；<14px：135；最多的是 13px×49、11px×35、12px×31）；`app.js` 動態樣式 36 處（<14px：23）。行高 1.6–1.9 本身沒有問題，有 14 處是 `line-height:1`（日曆、圖示等非長文，可接受）。

**正式版主要問題**
1. 字級設定只影響引用 `--fs-body` 的約 50 處；**其餘約 170 處字面 px 宣告不會放大**——最需要放大的長輩反而看不到改善。（高）
2. 135 處 <14px 的字（含出處、標籤、步驟說明、裝備說明）。（高）
3. 完成鈕、金句標籤、成就小標籤對比不及格（WCAG AA 一般文字需 4.5:1）。（高）
4. 標題／章名沒有獨立的字型角色，經文與導讀只靠字體差異區分，且字型選擇無法由玩家調整。（中）
5. Google Fonts 全站依賴：弱網下第一章要下載很大（§2.3）；字型沒到之前系統字先顯示（OK），但換字會跳動。（中）
6. 日曆章名用 −0.3/−0.5px 字距擠進格子，且 9–10px。（中，非長文）

### 1.2 實驗版

`v/2026-12-19-phase2-yunqi-r2/app/style.css` 與 `v/2026-12-19-phase3-journey/app/style.css` 的字型／字級規則**逐字相同**（差異只在場景動畫）；phase3 另有 `journey.css`。兩者都沒有 `@font-face`、沒有載入網路字型。

- **字型**：`--sans:"PingFang TC","Microsoft JhengHei","Noto Sans TC",system-ui,sans-serif`；`--book:"Songti TC","Noto Serif TC","PMingLiU",serif`。標題、經文、章名、「選項字母」等用 `--book`（宋體風），按鈕與長文多用 `--sans`。
- **字級設定三段**：`data-size="1/2/3"` → `--text: clamp(21px,1.64vw,28px) / clamp(26px,2vw,34px) / clamp(30px,2.52vw,44px)`；手機上實際是 **21／26／30px**，**只驅動** `.verse`（經文）與 `.where`（導讀說明，×0.72）。
  - r2：導讀、解釋、回應、選項（`.explain .reply .pair`）固定 **16px**；其餘 14–19px 固定。放大「字級」只放大經文，不放大題目與回應。
  - phase3（`journey.css:54`）補了：字級 2、3 時，面板內的 `p/.answer/.piece/textarea` ≥ `max(18px, 0.74×--text)`＝**19.2px／22.2px**；字級 1 仍是 16px。
- **字級值存放**：`ledger.js` 存 `a.size = Number(raw.size||raw.fontSize)||1`（數字 1/2/3）。**與正式版的 `fontSize: 'sm'|'md'|'lg'` 字串不相容**：`Number('md')` 是 NaN → 一律變 1。整合時需要明確對映（sm→1、md→1、lg→2，特大是新增）。
- **字距／行高**：金句 `.032em`、行高 1.87；`line-break:strict`、`text-wrap:pretty`，排版細節優於正式版；`p{line-height:1.87}`。字距層次很多（約 20 種值），不統一。
- **色彩對比**（`--body:#37352d` 在紙色 `#fbf4e4`）：內文 11.2、金句 12.3、`.fine/.muted` 5.17、`rust #895026` 5.92、`.where #6e4c2b` 7.0、金色按鈕 10.5、深底米字 16.6——**全部 ≥ AA**，比正式版好。
- **最小字級**：style.css 84 處宣告中 15 處 <14px（多為 11–13px：分類標籤、頁籤、說明），journey.css 42 處中 12 處 <14px（10–13px）。小字仍偏多，但比例（約 18–29%）低於正式版（61%）。

| 項目 | 正式版 | 實驗版（r2／phase3） |
|---|---|---|
| 網路字型 | Google Fonts Noto Sans／Serif TC | **無**（只靠系統字） |
| 正文字型 | 黑體 | 導讀／解釋黑體；經文、標題、章名宋體風 |
| 字級選項 | 3 段（14／16／19，只動 `--fs-body`） | 3 段（21／26／30，r2 只動經文；phase3 加動面板內文） |
| 預設經文字級 | 16px | 21px |
| 預設解釋／回應字級 | 16px | 16px（r2、phase3 字級1） |
| 最小字級 | 7px（有 7、8、9px） | 11px（極少），多數 ≥12 |
| 行高 | 1.6–1.85 | 1.65–1.87，經文 1.87 |
| 對比不及格 | 多處（見上） | 未見 |
| 字型可選 | 無 | 無 |
| 字級存放 | `sm/md/lg` 字串，同步 Firestore | 數字 1/2/3，本機＋自己的帳本 |

**實驗版主要問題**：(1) 沒有網路字型，宋體不保證出現（高，須真機驗）；(2) 字級 1 的面板文字仍 16px、小於經文 21px，閱讀主體（導讀、題目、回應）最需要大卻最小（中）；(3) 小字仍有 10–13px（中）；(4) 與正式版字級值格式不相容（整合阻擋項，低成本可解）。

**對比值計算**：以 WCAG 相對亮度公式，用 `#RRGGBB` 計算；透明疊色先與底色混合。腳本在本機（未放入實驗站，需要可補）。

---

## 2. 研究

### 2.1 字型候選

> 「用字覆蓋」＝與 Bible-game 全部可見中日韓用字（內容 2,560 字＋介面 47 字＝**2,607 字**；內容總字次 493,011）比對。字集由 `content.js` 的 `CHAPTERS／BOOKS／BOOK_INTRO／CHARACTERS／VERSION_NOTES` 與 `bible-game-v2.html`、`app.js` 取出。經文罕用字如「麼」「甚」「裏」「祂」已在內，全部覆蓋。
> 「子集大小」＝我用 fontTools 把該字型（需要時固定在單一字重）切成這 2,607 字＋ASCII，輸出 woff2、移除 OpenType layout features。

| 字型 | 類型 | 授權（網頁自託管） | 字重 | 原檔大小 | 用字覆蓋 | 全字集子集（woff2） | 評語 |
|---|---|---|---|---|---|---|---|
| **思源宋體 Noto Serif TC** | 宋／明體 | OFL（[Google Fonts METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/notoseriftc/METADATA.pb) `license: "OFL"`）；可自託管、子集化，須附授權 | 可變 200–900 | 16.9 MB（可變 ttf） | **0 缺字** | 400：**544 KB**；700：562 KB；可變：1,054 KB | 通行、穩、與 Google Fonts／Android Noto Serif CJK 同系；筆畫清楚，適合經文、標題 |
| **思源黑體 Noto Sans TC** | 黑體 | OFL（[METADATA](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanstc/METADATA.pb)） | 可變 100–900 | 11.9 MB | **0 缺字** | 400：**414 KB**；500：420 KB；700：424 KB；可變：790 KB | 當全站一致字型用；若接受系統黑體就不必下載 |
| **霞鶩文楷 TC LXGW WenKai TC** | 楷體（手寫感） | SIL OFL 1.1（[GitHub README](https://github.com/lxgw/LxgwWenkaiTC)，再散布需附 OFL.txt；禁止單獨販售字檔）；也已上架 [Google Fonts](https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC)，另有 npm `lxgw-wenkai-tc-web`（jsDelivr 切片） | Light／Regular／Medium（Google 上只有 Regular） | 15.3 MB（Regular） | **0 缺字** | Regular：**806 KB**（最大） | 溫暖、教科書感；只有一個字重 |
| **源樣明體 GenYoMin／源起明體** | 宋／明體（印刷風） | OFL 1.1（[GitHub](https://github.com/ButTaiwan/genyo-font)） | 多字重（TW 月版／TC 丹版） | 每包約 65–82 MB | 未下載實測 | 未實測 | 比思源宋體更接近台灣活字印刷字形（TW 版 者 不加點）；但字檔大、需自行子集；是「想更像書」的升級選項，**本次未做樣品** |
| **jf open 粉圓 2.1** | 圓體 | OFL 1.1（[GitHub](https://github.com/justfont/open-huninn-font)） | 單一字重 | 4.9 MB | **缺 5 字：賙 咷 稭 讟 幂**（內容出現約 0.002%，但「賙濟」是真實詞彙） | 543 KB | 親切但圓體筆畫在長文閱讀上較不利、且有缺字；**不建議當正文**，可考慮裝飾性短字 |
| **教育部標準楷書** | 楷體 | CC BY-ND 3.0 台灣（姓名標示、**禁止改作**；來源：[教育部國語會字形檔頁面說明，經搜尋轉述](https://language.moe.gov.tw/files/%E5%9C%8B%E5%AD%97%E6%A8%99%E6%BA%96%E5%AD%97%E9%AB%94%E5%AD%97%E5%BD%A2%E6%AA%94.pdf)） | 單一 | 未下載 | 未測 | 未測 | **子集化是否算改作需向教育部確認，不建議冒險** |
| **全字庫正楷體／宋體** | 楷／宋 | 政府開放資料授權；**本次搜尋未取得原文條款，不下結論**（第三方文章稱須標示出處） | — | 未下載 | 未測 | 未測 | 全字庫原提供 .WFM 格式，需轉檔；字檔很大 |
| **系統字** | 見 §2.2 | 無問題 | — | — | 依平台 | 0 KB | 黑體各平台都有；宋體／楷體不保證 |

**取捨**：宋體適合「書的氣質」與經文；黑體適合小螢幕連讀、介面；楷體適合溫暖感、識字初學。W3C 繁中排版需求（clreq）說明三者的傳統用途：宋體最通行於正文、標題；黑體傳統上少用於書本正文，但因網頁與數位出版的影響逐漸用於正文；楷體常用於教科書，也用來區隔標題、引用、對話（[W3C clreq §3.1.1](https://www.w3.org/TR/clreq/)，Group Note Draft）。**所以「經文用宋、正文用黑、介面用黑」是合乎傳統分工的做法，不需要全站同一字型。**

### 2.2 各平台預設字型與退路

- **Android**：AOSP 的繁中系統字型為 `Noto Sans CJK TC`（黑）；W3C 對照表標示 `Noto Serif CJK TC` 為 `zh-Hant`＋`serif` 的**系統後備**（[W3C clreq system-font-mappings](https://w3c.github.io/clreq/others/system-font-mappings.html)，最後驗證 2026-09-03）。實際是否每台手機都有宋體、有幾個字重，**因廠牌而異，未實測**；Android 沒有楷體。
- **iOS／iPadOS**：W3C 同一份對照表把 `Songti TC`、`PingFang TC`、`Heiti TC`、`Kaiti TC` 在 iOS 全標為「可下載（downloadable）」，**未列為預先安裝**，並註明 Songti TC「not tagged as an iOS system font」；Apple 官方 [System Fonts 頁](https://developer.apple.com/fonts/system-fonts/) 的 Kaiti TC 在 iOS 為 downloadable。實務上 Safari／WebView 顯示繁中預設使用蘋方（系統界面字型）——這是常識，**本次未取得官方原文，也未用手機實測**。→ **iOS 不能假設有宋體或楷體，必須自帶字型，或接受退路是蘋方黑體。**
- **macOS（桌面）**：Songti TC 為系統字型、Kaiti TC 與 PingFang TC 標「可下載」（同上來源）。
- **Windows**：黑體 微軟正黑體內建；新細明體、標楷體為選用元件。
- **LINE 內建瀏覽器**：LINE 開發者文件說 **LIFF 瀏覽器**的網頁技術支援「依 WKWebView（iOS）與 Android WebView 的規格」（[LIFF 文件](https://developers.line.biz/en/docs/liff/differences-between-liff-browser-and-external-browser/)）。這份文件講的是 LIFF，**一般群組內點連結開的「LINE 內建瀏覽器」是否同引擎，文件沒寫，我也沒實測**。推論：iOS＝WKWebView（字型行為同 Safari）、Android＝系統 WebView（Chromium）；兩者都支援 `@font-face` woff2。**LINE 是否改變字級縮放（Android WebView textZoom）未實測。**
- **系統無宋體時的退路**：我們不應期待系統宋體。方案：(a) 自託管宋體子集，`font-display: swap`，退路寫成黑體系統字（可以接受，只是失去紙感）；(b) 若要保證「不跳字」，用 `font-display: optional`（第一次可能直接不用網路字型，下次才用），代價是首次可能看到黑體。建議 (a)。

### 2.3 載入效能（估算；非瀏覽器實測）

**方法**：(1) Google Fonts 實際回傳的 CSS（Chrome UA）各切片 `unicode-range` 與 `Content-Length`；以真實章節的字集計算「命中哪些切片」；(2) 自託管：用 fontTools 子集化後取 woff2 大小。兩者都不含 HTTP 開銷、快取行為與 gzip 差異，**實際瀏覽器下載量以 DevTools Network 為準，需真機補測**。

| 方案 | 首次載入量 | 說明 |
|---|---|---|
| **正式版現況**（Google Fonts：黑體為主＋宋體經文） | 以單章估算：黑體約 **1.0–1.5 MB（平均 1.33 MB）**＋宋體（經文僅約 40–100 字，仍命中約 7–14 片）約 **0.6–1.2 MB**；另加 CSS（Sans 400/500/700 約 104 KB gzip、Serif 約 69 KB gzip） | 黑體 400/500/700/900 共用同一批可變字型切片，不會乘以 4；後續章節重疊字會命中快取 |
| **Google Fonts：只用宋體於章名＋經文＋題目**（經典混排，若黑體用系統字） | **平均 10 片、約 0.87 MB（0.58–1.21 MB）** | 只有 ~80 個不同的字，卻要下載約 10 片；原因是 Google 的 unicode-range 切片是依「字頻語料」分組，不是按字數 |
| **Google Fonts：整章宋體 或 整章黑體** | 宋體平均約 **1.78 MB**（1.35–1.98）；黑體約 **1.33 MB**（1.00–1.49）；楷體約 **1.35 MB**（Google 版 115 片，另 CSS 35 KB gzip） | 全遊戲全部 2,607 字：宋體約 4.98 MB、黑體約 3.72 MB、楷體約 3.97 MB（命中 82／108 片） |
| **自託管、單一字重、依全遊戲用字做子集** | 宋體 400：**544 KB**；黑體 400：**414 KB**；楷體：**806 KB** | 一份檔包含遊戲全部用字，**永久快取**，一個網址、無第三方請求 |
| **自託管、分兩級（高頻字＋其餘）** | 前 800 字（涵蓋內容字次 **94.95%**）：宋體 **166 KB**／黑體 127 KB；前 1,200 字（約 97.9%）：宋體 **246 KB**／黑體 188 KB／楷體 365 KB；其餘字另一份（宋體約 311 KB），僅在遇到時才載（`unicode-range`） | 字頻資料：前 300 字 81.5%、500 字 89.6%、1,000 字 96.8%、1,500 字 99.0%、2,000 字 99.8%；**只出現 1 次的字有 248 個、≤3 次有 526 個** |
| **自託管、依「章」子集**（每章一份，預先建置） | GEN22 單章（383 字）：宋體 **70 KB**／黑體 54 KB／楷體 101 KB | 最小，但需要建置步驟（目前專案無建置）與對照每章字檔；對重度玩家快取效益反而差 |
| **不下載（系統字）** | **0 KB** | 弱網最安全；各平台長相不同 |

**備註**：(a) 可變字型（含 wght 軸）子集比單一字重大 1.5–1.9 倍（宋體 1,054 KB vs 544 KB），若只需 400＋700 兩個字重，**用兩個靜態檔（約 1.1 MB）與可變字型差不多**，建議標題粗體只留 700 一個、經文用 400，可進一步只切 400（章名粗體可考慮改用字級＋色彩，不用粗體）。(b) 子集化時移除了 OpenType layout features；`「」` 等標點的字形（尤其 `locl`、`vert` 相關）是否仍在 zh-Hant 位置，**未做視覺驗證**，導入時需逐項看標點、直書不需要。(c) 因內容每週增加，字集會成長；需要「新增字檢查」（見 §3.4）。(d) 瀏覽器快取：LINE 內建瀏覽器是否保存 HTTP 快取跨次開啟，**未實測**。

**font-display 策略**（[MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display)：`swap`＝極短 block＋無限 swap；`fallback`＝極短 block＋短 swap；`optional`＝極短 block＋無 swap）：
- 建議 **`swap`**＋退路字型挑**字寬相近**的系統字（黑體系統字→宋體網路字，行寬會略變，但經文只有短短幾行，跳動可接受）。
- 另用 `<link rel="preload" as="font" type="font/woff2" crossorigin>` 預載宋體子集（[web.dev：preload 只提高機率，不保證，仍須 font-display](https://web.dev/articles/optimize-webfont-loading)）。
- 弱網時：經典混排的內文是系統黑體，**文字立刻可讀**；宋體只影響經文與題目，載入慢也不阻擋閱讀。這是「經典混排」相對「書卷宋體」「溫和楷體」的最大優點。

### 2.4 長輩與可及性

- **WCAG 對比**：一般文字 ≥ 4.5:1（AA）、大字（≥24px，或≥18.66px 粗體）≥ 3:1；文字可放大到 200% 而不失內容或功能；文字間距覆寫（行高 1.5、段距 2、字距 0.12em、詞距 0.16em）時不得破版。（[WCAG 2.2 Understanding 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing)；1.4.3、1.4.4 的數值為我依規範所知，本次搜尋未逐字取得原文。）→ 我們的版面應避免固定高度容器與 `overflow:hidden` 截字。
- **長者專屬指引**：香港政府《長者友善網站／流動應用程式設計指南》（[OGCIO PDF](https://www.ogcio.gov.hk/sc/our_work/community/web_mobileapp_accessibility/promulgating_resources/application_design_guide/doc/elderly_friendly_design_guide_chi.pdf)）含版面易讀原則，**本次未能取出其具體字級數字**；[W3C 長者使用者](https://www.w3.org/WAI/older-users/)只談原則（視力、對比、字級可調），沒有給 px。**所以下面的數字是「建議值」，非引用標準，需長輩試讀驗證。**
- **本案建議值**：
  - 內文最小 **17px**（標準）、**20px**（大）、**23px**（特大／長輩）；小字（出處、標籤、說明、節次大綱）**不小於 14–15px**，且**隨字級一起放大**。
  - 行高 **1.8–1.95**（含長輩 +0.12）；經文 2.0。繁中用字距 .01–.04em 即可，不必像拉丁文調整。
  - 每行約 **18–26 字**最舒服（手機 17–20px、容器 ≈ 360px 剛好；桌機要設 `max-width:34em`）。
  - 內文對比 ≥ **7:1**（本產品內文已達 11–13:1），次要灰字 ≥ 4.5:1；**不用顏色單獨傳遞資訊**；按鈕白字須 ≥ 4.5:1（現行綠鈕不及格，需改深綠或改深字）。
  - 觸控目標 ≥ 44px 高（選項按鈕、字級／風格按鈕皆已在樣品採用）。
  - 禁用中文斜體（正式版出處用 `font-style:italic`，是假斜體）。
- **其他**：iOS 需 `font-size ≥ 16px` 的輸入欄位避免自動放大（正式版已做）；使用者若在手機「系統」放大字，iOS 的 `-webkit-text-size-adjust` 與 Android WebView textZoom 的實際效果，**未實測**。

### 2.5 不同用途建議用什麼字

| 用途 | 建議 | 理由 |
|---|---|---|
| 章名／區塊標題 | 宋體 700（或楷體） | 有層次、有書感，字少（約 10 字），下載成本低 |
| 經文金句 | **宋體 400**（預設）；可選楷體、黑體 | 經文需要「這是被慎重對待的文字」；經文短（40–100 字），可放最大字級與較大字距 |
| 導讀（概述、焦點、節次大綱、難處） | **黑體**（預設）；可選宋體、楷體 | 這是資訊型長文、含節次數字與括號，黑體不易糊、系統字不用等；節次與節號用等寬數字 |
| 情境描述 | 黑體（預設） | 敘述型、需連續讀 |
| 題目 | 宋體 700（預設） | 單句、字少，提示「這是要想的」 |
| 選項 | **黑體** | 是操作元件，要快速掃讀 A–D；字級與正文同，不縮小 |
| 選後回應 | 黑體 | 較長、要連讀 |
| 默想引導／輸入 | 黑體；輸入欄 ≥16px | 輸入框用系統字最穩（輸入法行為） |
| 按鈕與介面 | 系統黑體 | 零下載、最清楚、即使字型全失敗仍可用 |
| 數字與節次 | 等寬數字 `font-variant-numeric: tabular-nums` | 節次對齊 |

---

## 3. 閱讀風格設計

### 3.1 兩個互相獨立的設定

**字型風格（5 種）**與**字級（3 種）**各自存、各自生效；另有「長輩視角」是兩者＋對比的快捷組合（可回復）。

字型風格各用途套用（✱ ＝網路字型，需自託管；系統黑體 ＝ 不下載）：

| 用途 | **經典混排**（預設建議） | 書卷宋體 | 清楚黑體 | 溫和楷體 | 系統預設 |
|---|---|---|---|---|---|
| 章名／標題 | 宋體✱ 700 | 宋體✱ 700 | 黑體✱ 700 | 楷體✱ 400（加大） | 系統黑體 |
| 經文金句 | 宋體✱ | 宋體✱ | 黑體✱ | 楷體✱ | 系統黑體 |
| 導讀（概述／焦點） | 系統黑體 | 宋體✱ | 黑體✱ | 楷體✱ | 系統黑體 |
| 節次大綱、難處、說明 | 系統黑體 | 系統黑體 | 黑體✱ | 系統黑體 | 系統黑體 |
| 情境 | 系統黑體 | 宋體✱ | 黑體✱ | 楷體✱ | 系統黑體 |
| 題目 | 宋體✱ 700 | 宋體✱ 700 | 黑體✱ 700 | 楷體✱ | 系統黑體 |
| 選項 | 系統黑體 | 系統黑體 | 黑體✱ | 楷體✱ | 系統黑體 |
| 回應 | 系統黑體 | 宋體✱ | 黑體✱ | 楷體✱ | 系統黑體 |
| 默想引導 | 系統黑體 | 宋體✱ | 黑體✱ | 楷體✱ | 系統黑體 |
| 介面（按鈕、標籤） | 系統黑體 | 系統黑體 | 系統黑體 | 系統黑體 | 系統黑體 |
| 需下載 | 宋體約 246 KB（高頻字）～544 KB（全字） | 同左 | 黑體約 188–414 KB | 楷體約 365–806 KB | **0** |

**字級（只改大小，與字型無關）**：標準 17px／大 20px／特大 23px（基準 b）。各用途＝b 的倍數：章名 1.35b、經文 1.08b、導讀／情境／回應／默想 1.0b、焦點 0.95b、題目 1.1b、選項 1.0b、節次大綱／難處／裝備說明 0.9b（≥15px）、標籤／出處 0.82b（≥14px）。楷體另乘 1.06（字面視覺偏小，**目測值，需長輩試讀確認**）。

### 3.2 預設值與理由

**預設＝經典混排＋標準（17px）**
- 比現行 16px 略大；內文用系統黑體，**弱網、LINE 內建瀏覽器、舊手機都立即可讀**。
- 宋體只用於章名、經文、題目，字少、下載量小、失敗時只退成黑體。
- 保留叩叩「紙本宋體感、黑體操作」的初衷，但把「保證出現」交給自託管字型，而不是賭系統字型。
- 長輩（或首次進入選到「大」）提示：第一次進入設定頁時，若偵測到系統字級放大或螢幕寬度 ≤ 360px，可提示「要不要把字放大？」（**小提示，不替玩家決定**）。
- 「書卷宋體」留給喜歡紙本質感的玩家；「清楚黑體」留給低視力、長輩或喜歡所有手機長一樣的玩家；「溫和楷體」給偏好溫暖者；「系統預設」是省流量與最終退路。

### 3.3 長輩視角（快捷）

特大字 23px、字距 +.01em、行高 +0.12、字重 500（系統字）、近黑字色（#1C140E 對 #FFFEFA，約 18:1）、邊框加粗。**特大字在 390px 寬手機約 14–15 字／行**——這是長輩真正需要的取捨，但版面一定要保持單欄、不再有側邊裝飾。

### 3.4 若導入正式專案

- **設定存放**：`localStorage.fontStyle`（值：`mix|serif|sans|kai|system`），**只存裝置本機**。理由：字型可用性是裝置特性（某手機沒下載成功就會退字型），跨裝置同步反而造成「在 A 手機好看、在 B 手機破版」。字級 `fontSize` 保持現行（本機＋Firestore 同步，不改 schema）。若將來要同步字型風格，需走 `bible-firestore-safety` 審查，**本案不需要**。
- **影響範圍（CSS 變數）**：
  1. 新增 `--ff-title/-verse/-guide/-scene/-q/-choice/-resp/-refl/-small/-ui`（各風格寫入 `<html class="fstyle-xxx">` 的變數）。
  2. `--fs-body` 擴為 17/20/23（現為 14/16/19）；新增 `--fs-s`（0.9×）、`--fs-xs`（0.82×，下限 14px）。**把 HTML 內 135 處 <14px 的 `font-size:Npx` 改成這些 token**（可用腳本半自動），這是實質工作量最大的一項，也是長輩效益最大的一項。
  3. `.verse-text`、`.fb-verse-box`、`.ach-unlock-verse`、`.scenario-q`、`.sec-lbl` 等指定 `--ff-*`。
  4. 完成鈕、金句標籤等對比修正（另案，但同一批改最省）。
- **字型檔**：`fonts/` 放 woff2 子集＋`OFL.txt`；`@font-face{font-display:swap; unicode-range:...}`；`<link rel="preload">` 只預載宋體高頻字檔。內容每週新增章節時，執行「字集檢查」腳本（掃 `content.js` 全部用字，與字型檔 cmap、子集字表比對，缺字則失敗）——可併入現有 `npm test`／`validate-content`。
- **LINE 內建瀏覽器**：確保 `font-display:swap`；避免依賴 `size-adjust`、`font-synthesis`；不預設宋體；真機驗證見 §5。
- **與叩叩實驗版整合**：把其 `--book`/`--sans` 改成 `--ff-*` 變數，`data-size` 由 1–3 改為與正式版 `fontSize` 的對映表（§1.2），並補上字型檔。

---

## 4. 比較樣品

路徑：`v/2026-12-20-cc-reading-lab/index.html`（直接用 http 開，不要 file://）。

- 兩組獨立切換：**字型風格（經典混排／書卷宋體／清楚黑體／溫和楷體／系統預設）**＋**字級（標準 17／大 20／特大 23）**；「長輩視角」「對照：正式版現行樣式（Noto Sans＋Serif TC，14／16／19px，現行色與小字）」。
- 內容為 13 個真實章（GEN22、EXO15、LEV13、GEN36、ROM9、REV18、NUM21–27）的**完整舊流程**（`data/old.json`，由 `tools/extract-old.cjs` 以 node vm 唯讀載入 content.js 輸出），可點 A–D 看四個回應，每區塊標字數；NUM24、NUM25 為「經文互動」章。
- 有新版時（`data/new-reps.json`、`data/new-pilot.json`）：舊版／新版／並排（窄螢幕上下排）；不認得的新欄位原樣列出。
- 「字型載入實況」面板用 Resource Timing 顯示實際從 `fonts.googleapis.com／fonts.gstatic.com` 載了多少。**樣品為了方便，用 Google Fonts，所以其數字就是 §2.3「Google Fonts」那幾列的實測版本，比自託管大。**
- 「模擬弱網」勾選＝不下載任何網路字型，只看系統字。
- 本機檢查（已做）：JSON 解析、13 章全部能渲染且無執行錯誤（jsdom）、`index.html／reading.css／reading.js／data/*.json` 皆 HTTP 200。**未做**：瀏覽器分頁目視、真機、LINE。

---

## 5. 沒實測、需 James／叩叩補的項目

1. **真機（iPhone Safari、Android Chrome）**逐一看：預設宋體在你的手機上是否出現？`Songti TC` 在 iOS 到底有沒有（影響叩叩實驗版的宋體感）？
2. **LINE 內建瀏覽器（iOS／Android）**：網路字型能否載入、是否換字跳動、系統字級放大後行為、快取是否跨次保存。
3. **長輩實際試讀**（請 3–5 位）：哪一種風格＋哪一級字讀 5 分鐘最不累；特大字夠不夠；楷體 1.06 補償是否合理。
4. 子集化後 `「」、—、…` 等標點字形；GenYoMin（源樣明體）樣品；jsDelivr 切片版楷體載入實測。
5. 全字庫與教育部楷書的**確切授權**（網頁子集化可否）。
6. 弱網（Slow 3G）下的 Google Fonts vs 自託管實測載入時間；本報告只有「大小」，沒有「秒數」。
7. 正式版 <14px 字級的 135 處改法需另案逐項看畫面（日曆格 9–10px 是否改變版面）。

## 附錄 A：重現方法

- 字級統計：以正則抓 `font-size:\s*(\d+)px` 與 `font:… Npx`，檔：`bible-game-v2.html`、`app.js`、實驗版 `style.css`／`journey.css`。
- 對比值：WCAG 相對亮度公式，色票取自上列 CSS（透明紫色疊在卡片色 #FFFDF8 上計算）。
- 字集：node vm 載入 `schedule.js`＋`content.js`，取出 `CHAPTERS、BOOKS、BOOK_INTRO、CHARACTERS、VERSION_NOTES` 的 JSON，再加 HTML 與 `app.js` 中的中日韓字元與全形標點（不含 emoji）；2,607 字。
- Google Fonts 切片：以 Chrome UA 取 `fonts.googleapis.com/css2?family=…`，解析 `unicode-range` 與各 woff2 `Content-Length`，把字集／各章字集映射到切片。
- 子集：`pyftsubset --flavor=woff2 --layout-features=''`；Noto 可變字型先用 `fonttools varLib.instancer` 固定 wght。

## 附錄 B：來源

- 授權／覆蓋：[Noto Serif TC METADATA（OFL）](https://raw.githubusercontent.com/google/fonts/main/ofl/notoseriftc/METADATA.pb)、[Noto Sans TC METADATA（OFL）](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanstc/METADATA.pb)、[LXGW WenKai TC](https://github.com/lxgw/LxgwWenkaiTC)（OFL 1.1）、[jf open 粉圓](https://github.com/justfont/open-huninn-font)（OFL 1.1）、[源樣明體](https://github.com/ButTaiwan/genyo-font)（OFL 1.1）
- 教育部標準楷書 CC BY-ND：[國字標準字體字形檔說明](https://language.moe.gov.tw/files/%E5%9C%8B%E5%AD%97%E6%A8%99%E6%BA%96%E5%AD%97%E9%AB%94%E5%AD%97%E5%BD%A2%E6%AA%94.pdf)（經搜尋結果轉述，未逐字查證）
- 平台字型：[W3C clreq 系統字型對照](https://w3c.github.io/clreq/others/system-font-mappings.html)、[Apple System Fonts](https://developer.apple.com/fonts/system-fonts/)、[AOSP Noto CJK 說明](https://android.googlesource.com/platform/external/noto-fonts/+/refs/tags/android-r-beta-3/cjk/README.android)
- LINE：[LIFF browser 與外部瀏覽器差異](https://developers.line.biz/en/docs/liff/differences-between-liff-browser-and-external-browser/)
- 排版與可及性：[W3C clreq](https://www.w3.org/TR/clreq/)、[WCAG 2.2 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing)、[W3C 長者與網路無障礙](https://www.w3.org/WAI/older-users/)、[香港長者友善設計指南](https://www.ogcio.gov.hk/sc/our_work/community/web_mobileapp_accessibility/promulgating_resources/application_design_guide/doc/elderly_friendly_design_guide_chi.pdf)
- 載入：[MDN font-display](https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display)、[web.dev Optimize WebFont loading](https://web.dev/articles/optimize-webfont-loading)
