# fr-cerfa-attestation 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `fr-cerfa-attestation` 專案專屬知識（隨專案 Git 保存，換任何 AI 皆可無痛接手）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在法國生活、辦銀行、CAF、Préfecture 或租屋的人，不必註冊商業 PDF 網站或上傳個資，即可在本機一分鐘內產出符合法國行政慣例的 A4 列印版 *Attestation sur l'honneur* 與 *Attestation d'hébergement*。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定（FR）**：本工具專為法國行政書信格式設計，公開清單標記 `data-region="FR"`；結果區與「？」必須明確註明僅供草稿參考、非正式法律意見，並載明法規依據（Article 441-7 du Code pénal / Service-Public.fr）。
- **零個資外洩底線**：所有姓名、出生日期與地址僅留存於瀏覽器本機 `localStorage`，嚴禁寫入 URL 參數、GoatCounter 或任何外部請求。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Generates clean print-ready French Attestation sur l'honneur and Attestation d'hébergement documents locally with zero personal data upload.」（方案 B 批次產線規格）

## 💡 第二層：給人看的技術真相與決策依據

- `2026-12-26`｜**UI 語系採 `fr` + `en`（Beta 豁免）**｜法國當地外籍居民／留學生常用英文操作介面，而產出的正式文件本體對接法國行政機關，因此介面提供 `fr`/`en` 切換、文件本體固定輸出法文正式用語（`Article 441-7 du Code pénal`、`à titre gratuit`）｜轉正前依需要決定是否擴充全 18 語系 UI。
- `2026-12-26`｜**手機版雙分頁＋底部快速列印列**｜A4 文件預覽與長表單若在 390px 手機直排會導致列印鈕過遠；因此手機採「Formulaire / Aperçu A4」切換並保留單行底部列印/複製列，且 `@media print` 強制只印 `#previewPaper`｜確保手機單手操作也能隨時輸出完整 A4。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-26`｜預覽與列印分離｜螢幕預覽標示淺灰缺漏佔位 `[Prénom NOM]` 與不列印的佐證文件清單／免責聲明；`@media print` 隱藏所有工具列，僅輸出乾淨 A4 書信。

### 🚫 故意不做／已否決方案
- `2026-12-26`｜不把表單欄位寫進分享 URL｜避免使用者複製分享連結時意外把身分、生日與住址外洩到瀏覽器歷史紀錄或通訊軟體預覽。

## 📥 第四層：近期討論收件區（待壓縮）

（尚無）
