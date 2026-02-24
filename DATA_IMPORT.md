# 資料上傳與匯入說明

## 同事上傳資料的方式建議

### 1. Google Sheet 匯入

**優點**
- 同事可在同一個表單協作、即時更新
- 不需安裝軟體，權限可依 Google 帳號管理
- 可設定「發佈到網頁」或用 API 定期拉取

**注意事項與建議**
- **若要直接抓取 Google Sheet**：需使用 [Google Sheets API](https://developers.google.com/sheets/api)，並處理：
  - **驗證**：OAuth 2.0（存取私人表單）或 API Key（僅限「公開」表單）
  - **表單結構**：第一列為欄位名稱，需與系統欄位對應（姓名、分類、IG 連結、粉絲數、互動率等）
  - **權限**：表單需對服務帳號或應用程式開放讀取權限
- **實務建議**：若僅是內部使用、資料量不大，可先採用 **CSV 上傳**（見下方），再視需求導入 Google Sheet API，避免初期就處理 OAuth 與權限設定。

**結論**：Google Sheet 作為「資料來源」是可行的方式，但需要開發 API 串接與欄位對應；若希望先讓同事能快速上傳，建議先提供 **CSV 上傳**，再規劃 Google Sheet 整合。

---

### 2. CSV 上傳（目前已提供）

內部後台提供 **資料匯入** 頁面（`/internal/import`），同事可上傳 CSV 檔案，一次新增多筆 KOL。

**CSV 欄位對照**（第一列為標題）：

| 欄位名稱 (CSV) | 說明           | 必填 |
|----------------|----------------|------|
| name           | KOL 姓名       | 是   |
| category       | 分類（親子/美妝/3C/生活/美食/知識） | 是   |
| ig_link        | IG 連結        | 否   |
| ig_followers   | IG 粉絲數      | 否   |
| engagement_rate| 互動率 (%)     | 否   |
| bio            | 人選介紹       | 否   |
| avatar_url     | 頭像網址       | 否   |

其餘欄位可留空，匯入後仍可至「KOL 管理」編輯補齊。

---

### 3. 後續若要接 Google Sheet

1. 在 Google Cloud Console 建立專案、啟用 Google Sheets API。
2. 使用服務帳號（Server-to-Server）或 OAuth 取得存取權杖。
3. 後端建立排程或 API：讀取指定試算表、對應欄位後寫入資料庫或 client-store 的來源。
4. 表單結構需與上述 CSV 欄位對齊，或在本站後台做欄位對應設定。

若需要，可再擴充「從 Google Sheet 同步」按鈕或排程同步功能。
