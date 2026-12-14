# DRAW 3 WORDS｜三詞繪畫挑戰

復古 8-bit 風格的三詞繪畫挑戰遊戲。此版本可輸出為靜態網站，並透過 GitHub Pages 發布。

## GitHub Pages 部署（本版本已設定）

1. 將解壓縮後的**專案內容**上傳到 GitHub Repository 根目錄（`package.json` 應直接顯示在 Repository 首頁）。
2. Repository 建議使用 `main` 分支；工作流程也支援 `master`。
3. 開啟 Repository 的 **Settings → Pages**。
4. 在 **Build and deployment → Source** 選擇 **GitHub Actions**。
5. 推送／提交本專案後，進入 **Actions** 查看 `Deploy DRAW 3 WORDS to GitHub Pages` 是否成功。
6. 成功後，網址通常是 `https://<帳號>.github.io/<repository>/`。

`next.config.mjs` 會在 GitHub Actions 建置時自動讀取 `GITHUB_REPOSITORY`，設定專案網站所需的 `basePath`。若 Repository 名稱不是 `draw-3-words`，不必手動修改設定。

若 Repository 名稱是 `<帳號>.github.io`，設定會自動使用根路徑。

## 本機啟動

需要 Node.js 20 或更新版本。

```bash
npm install
npm run dev
```

開啟 http://localhost:3000

本機靜態建置：

```bash
npm run build
```

建置完成後，靜態網站會輸出到 `out/` 資料夾。

## 目前功能

- 4 分鐘回合，依序於第 1、2、3 分鐘揭露名詞、形容詞、動詞。
- 三詞揭露後才能手動完成；時間到自動結算。
- 題庫：100 個名詞、50 個形容詞、100 個動詞。
- 4:3 繪圖畫布、筆刷粗細、復原、重做、清空、PNG 下載。
- 橡皮擦永久解鎖後，可切換橡皮擦工具。
- 顏料商店、Coins 獎勵、每回合一次的 +60 秒延長時間。
- 本機作品集。
- 進行中的回合會定期保存詞語、截止時間與畫布快照；重新整理後可恢復。

## 重要限制

- GitHub Pages 只託管靜態檔案，不提供 Next.js 伺服器端 API、Server Actions 或資料庫。
- Coins、商店購買、玩家設定及作品紀錄目前只保存在目前瀏覽器的 LocalStorage；清除瀏覽器資料可能導致遺失，也可能被玩家自行修改。
- 目前沒有 Supabase 雲端同步、跨裝置分享或正式伺服器端防作弊。
- 日後若串接 Supabase，瀏覽器只能使用公開的 publishable/anon key，並必須正確設定 RLS；Secret/Service Role Key 絕不可放進前端、`NEXT_PUBLIC_` 變數或提交到 GitHub。

## 題庫用詞提醒

「野獸先輩」與「池沼」依照需求保留在題庫。「池沼」在日文網路語境中可能是針對智能障礙者的侮辱性稱呼；若要公開給一般玩家使用，建議把這類迷因詞獨立成可選的特殊題庫。
