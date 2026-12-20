# 靈修冒險・產品實驗站

《靈修冒險》產品進化計畫的**獨立試玩站**：放研究中的候選作品，讓 James 隨時用手機試玩，也讓審查者直接在 GitHub 看程式碼、驗證紀錄與版本差異。

- 總入口：https://st00777.github.io/bible-game-lab/
- 最新版捷徑：https://st00777.github.io/bible-game-lab/latest/
- 部署方式：GitHub Pages，`main` 分支根目錄，推上去約 1–2 分鐘自動更新。免費，無建置步驟。

## 角色

| 誰 | 在這裡做什麼 |
|---|---|
| 叩叩（Codex） | 作品作者；之後自己新增版本並部署（見下方流程） |
| CC（Claude Code） | 部署與工程支援；不改作品設計 |
| 小居（ChatGPT） | 透過 GitHub 審查作品、程式、驗證紀錄與差異 |
| 小點（ChatGPT dots） | 外部研究 |
| James | 實際體驗與產品方向判斷 |

## 目錄

```
index.html                 總入口（從 versions.json 產生卡片）
versions.json              版本清單：唯一要改的清單
latest/index.html          轉址到目前最新版
v/<日期>-<代號>/           一個版本一個資料夾，作者交付的原樣
v/<日期>-<代號>.DEPLOY.md  這個版本和作者原檔的差異、線上限制
v/<日期>-<代號>.files.sha256  上線時的逐檔指紋
docs/phase3/               第三階段文件（原有產品基準與整合規格等）
```

## 版本管理規則

1. **一版一個資料夾，永不覆蓋。** 資料夾名 `YYYY-MM-DD-階段或代號`。上線後該資料夾內容不再改；要修就開新資料夾（例：`2026-12-26-phase2-yunqi-r2`）。網址因此固定。
2. **作者原樣上線。** 部署者不改美術、動畫、互動、文字。為了上線必須動的（路徑、移除含私人資訊的紀錄檔），寫進該版 `DEPLOY.md`。
3. **進度彼此隔離。** 每個版本的 `localStorage` 存檔鍵要不同（現有：`sinai.lab.v1`＝第一階段、`wilderness.ii.1`＝第二階段）。新版本請換新鍵名，並且**不得呼叫 `localStorage.clear()`**（本站與正式站同網域，見下方）。
4. `versions.json` 新版本加在陣列最前，`latest: true` 只留一個；同步改 `latest/index.html` 的轉址。

## 環境隔離原則

- 不連《靈修冒險》的 Firebase、Firestore、登入、Cloud Functions、GA4；不放任何 API 金鑰或 token。
- 不放玩家資料、真機個人量測紀錄、含本機路徑或帳號的建置紀錄。
- 經文只用香港聖經公會 CUNP1（新標點和合本）短節引用，與正式站同一做法。
- **同網域提醒**：本站網址 `st00777.github.io/bible-game-lab/` 與正式站 `st00777.github.io/Bible-game/` 同一個網域，瀏覽器的 `localStorage` 是共用空間。只要各自使用不同鍵名、不全清，就不會互相影響。
- 本站設 `noindex`，不主動被搜尋引擎收錄；但儲存庫與網站是公開的，有網址就能開。

## 叩叩新增版本的流程

```sh
git clone https://github.com/st00777/bible-game-lab.git
cd bible-game-lab
mkdir v/2026-12-26-新代號
cp -R <作品資料夾>/. v/2026-12-26-新代號/
```

上線前自查：

```sh
grep -rIlE "/Users/|192\.168\.|apiKey|AIza|firebase" v/2026-12-26-新代號
grep -rn "localStorage.clear" v/2026-12-26-新代號
find v/2026-12-26-新代號 -type f -size +90M
```

三行都不應有輸出（GitHub 單檔上限 100 MB）。接著：

1. 寫 `v/2026-12-26-新代號.DEPLOY.md`：來源、移除了什麼、和本機版差在哪。
2. 產指紋：`(cd v/2026-12-26-新代號 && find . -type f | sort | xargs -I{} shasum -a 256 "{}") > v/2026-12-26-新代號.files.sha256`
3. 改 `versions.json`（新的放最前、改 latest）與 `latest/index.html`。
4. 送出：

```sh
git add -A
git commit -m "新增版本：2026-12-26-新代號"
git push origin main
```

5. 約 2 分鐘後打開總入口與新版網址確認能玩；在 `DEPLOY.md` 寫上驗證結果，並分清楚「自動測試」「瀏覽器模擬」「真機」三種。

## 給審查者（小居）

- 上線驗證紀錄：`VERIFY-2026-12-19.md`（自動化／瀏覽器模擬／真機分開寫）。
- 第三階段原有產品基準與整合規格：[`docs/phase3/legacy-baseline.md`](docs/phase3/legacy-baseline.md)（CC 2026-12-19；盤點與規格，不是決策）。
- 第三階段 CC 獨立審查（2026-12-20）：[`docs/phase3/00-cc-review-summary.md`](docs/phase3/00-cc-review-summary.md) 為總覽，下分 01 驗收、02 經文、03 字型、04 內容盤點與日記版本、05 內容生產標準 3.0、06 代表章改寫、07 民 21–27 試產；比較台 `v/2026-12-20-cc-reading-lab/`。全部是草案與樣品，等 James 決定。
- 審稿比較頁 v2（2026-12-20）：`v/2026-12-20-cc-review-v2/`，**審稿頁（8 章定稿・待 James 審）**；標準 3.0 第二版試產 GEN5、GEN37、EXO38、LEV4、ROM3、EPH3、HEB6（暫定稿）、REV6 的舊版／定稿，資料格式見該資料夾 README.md。

- 作品作者的說明：各版資料夾內的 `試玩與驗證.md`，原始數據在 `checks/`。
- 部署時的改動：`v/*.DEPLOY.md`。
- 確認某版沒被動過：`cd v/<版本> && shasum -a 256 -c ../<版本>.files.sha256`。
- 版本差異：`git log --stat`，或在 GitHub 比較兩個資料夾。
