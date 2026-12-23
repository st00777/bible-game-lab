# 三種讀法 · 獨立實驗站發行紀錄

[固定試讀入口](https://st00777.github.io/bible-game-lab/v/2026-12-23-reading-studio/) · [比較與審稿](https://st00777.github.io/bible-game-lab/v/2026-12-23-reading-studio/checks/) · [內容與邊界](2026-12-23-reading-studio/NOTES.md) · [發行指紋](2026-12-23-reading-studio.files.sha256)

以獨立站 3427255 的第四版為基礎。新目錄與舊版共用相對路徑。公開版與最後本機驗證頁相同，沒有發布來源經文快取、個人輸入、原始長日誌或生成母圖。無正式服務、雲端同步、追蹤或本機儲存。可從原第四版繼續舊進度。未碰正式站與真實玩家。

## 自動檢查與模擬

原始碼在版本目錄 verify/。以 node verify/serve.cjs 從獨立站根目錄提供檔案。使用本機 Chrome、Playwright，QA_OUTPUT 指定站外空目錄。SITE 可指向結尾含斜線的公開版本網址。量測只在本機進行。

- node verify/source.cjs 指向正式版唯讀取出目錄，核對四章欄位與八組完成規則。node verify/anchors.cjs 使用同目錄與已驗版本的 CUNP1_CACHE。
- node verify/flow.cjs NUM10 LEV19 NUM26 ROM12 從入口點完十二條試讀、領取與換裝。node verify/branches.cjs 驗 48 支選項、跨案隔離、防重領和比較頁。node verify/measure.cjs 六種排列，計自動操作和可捲高度。
- node verify/layout.cjs 以 320、360、390、568、844、1280 寬檢查版面、字級、選擇鎖定、求助返回、略過、儲存隔離、失圖、卷檔重試、純文字和模擬陪伴失敗。螢幕大小與真實瀏覽器行為可能有差異。
- 未驗 iPhone、Android、LINE、讀屏、真人理解、疲勞與長期使用。新增圖文等待 CC 獨立審查，無正式啟用。
