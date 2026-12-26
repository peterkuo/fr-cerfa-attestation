# fr-cerfa-attestation 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案分類與語系例外

- **地區分類**：**(A) 硬法規／硬格式地區限定**，`data-region="FR"`（僅適用法國行政書信格式：`Attestation sur l'honneur` 與 `Attestation d'hébergement`）。
- **語系政策（Beta 豁免）**：依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，`v001 · Beta` 期間介面僅提供法文（`fr`）與英文（`en`），其餘語系安全回退至 `en`；公開清單用的 `tools/directory-names.json` 仍維持全 18 語系完整填寫（並標註法國／FR）。待未來轉正前依規範再決定是否補齊 18 語系介面。
- **目標遠端**：`peterkuo/fr-cerfa-attestation`（由 GH 發布員統一建倉與發布）。

## 開發與交付流程

- 每次施工先依共用開工流程檢查規範更新，再依序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 和 Git 工作區。
- 修改後執行 `node tools/prepare-preview.mjs` 準備版號與 `offline.html`，跑 `node --test tools/verify.mjs`、共用庫 `stability-lint.mjs fr-cerfa-attestation` 與 `stability-smoke.mjs fr-cerfa-attestation`。
- 主畫面圖示由 `tools/icons.mjs` 產生，保留專屬設計不隨意覆蓋。
