# fr-cerfa-attestation 專案交接

## 發布狀態（重要）

- **待 GH 發布員統一建倉發布**
- 目標遠端：`peterkuo/fr-cerfa-attestation`（GitHub Pages 預期網址：`https://peterkuo.github.io/fr-cerfa-attestation/`）
- 地區分類：**(A) 硬法規／硬格式地區限定**，`data-region="FR"`
- 目前版本：`v001 · Beta`（已完成本機實作、驗收與 Git 提交；本對話依產線解耦原則未執行 `gh repo create`、`git push` 或 `publish-app.mjs`）

## 目標與使用情境

- 提供法國日常生活中高頻使用的兩種正式書面聲明產生器：
  1. **Attestation sur l'honneur**（一般榮譽聲明書，含 *Vie commune*、*Attestation de domicile*、*Perte de document* 快速範本）
  2. **Attestation d'hébergement**（免費借住／同住證明，含法國行政機關必備的 *« à titre gratuit »* 條款與佐證文件清單）
- 100% 本機執行、零個資上傳、無任何外部 CDN，支援 A4 列印／存 PDF、純文字複製與原生分享。

## 語系、例外與法規免責

- **語系豁免**：依 `webapp-kit/languages.md` (A) 類豁免條款，Beta 期內文 UI 僅提供 `fr` 與 `en`（其餘語系回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系名稱並註明法國／FR。
- **法規與來源標示**：於結果預覽區下方與「？」說明頁清楚標示「僅供本機試算／草稿參考，非正式法律意見」，並明列依據 *Article 441-7 du Code pénal* 與 *Service-Public.fr*（2026）範本。
- **R053 分享配置**：本工具為成果生成型應用，主預覽區提供「Partager / Share」與「Copier / Copy」，分享內容為生成的純文字或工具摘要連結（嚴格不將個資寫入 URL）。
- **R098 / R099 / R100**：採用 `popover="manual"` Top-Layer Toast；「Effacer / Clear」提供 4.5 秒 Undo 復原按鈕；頂列精簡（語言選單收進「？」設定區頂端）。

## 檔案分工與資料保存

- `index.html` / `style.css` / `app.js`：雙欄桌面工作台 + 手機雙分頁（Formulaire / Aperçu A4）+ A4 `@media print` 專用列印樣式。
- 本機草稿存於 `localStorage['fr-cerfa-attestation.draft.v1']`（含 `schemaVersion: 1` 與 `try/catch` 損毀復原）；語系偏好存於 `fr-cerfa-attestation.language`。
- `tools/icons.mjs` 已產生專屬書面文件＋火漆印章圖示（`icons/app-180.png`、`192.png`、`512.png`）。
- `offline.html` 由 `tools/offline.mjs` / `tools/prepare-preview.mjs` 建置，保留意見許願箱白名單連結與完整 MIT LICENSE。

## 測試與驗收命令

- `node tools/prepare-preview.mjs`（建置 `offline.html` 與確認 `v001`）
- `node --test tools/verify.mjs`
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs fr-cerfa-attestation`
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs fr-cerfa-attestation`
- 已於 `C:\projects\webApp\webapp-kit\tools\catalog.mjs --add fr-cerfa-attestation` 登記本機測試清單。

## 下一步

1. 由 **GH 發布員** 依序建立 `peterkuo/fr-cerfa-attestation`、推送 `main`、啟用 GitHub Pages、驗證線上版並以 `data-region="FR"` 與 `Beta` 標籤投遞公開目錄 `webApps`。
2. 未來由 `Beta` 轉正式版時，視需要補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T10:20:06.461Z
- **GitHub 儲存庫**：https://github.com/peterkuo/fr-cerfa-attestation（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/fr-cerfa-attestation/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs fr-cerfa-attestation --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
