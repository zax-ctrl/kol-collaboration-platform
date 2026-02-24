# 頁面名稱對照表

方便與需求修正時對應統一，每個頁面頂部會顯示「頁面名稱」與簡短說明。

## 內部（PM）

| 路徑 | 頁面名稱 |
|------|----------|
| `/` | 首頁（同事登入） |
| `/internal/campaigns` | 專案管理列表 |
| `/internal/campaigns/[id]` | 專案詳情（合作人選列表） |
| `/internal/campaigns/[id]/kol/new` | 新增合作人選 |
| `/internal/kol` | KOL 管理列表 |
| `/internal/kol/[id]` | KOL 詳情（PM） |
| `/internal/kol/[id]/edit` | 編輯 KOL 資料 |
| `/internal/kol/new` | 新增 KOL 資料 |

## 客戶端（連結進入）

| 路徑 | 頁面名稱 |
|------|----------|
| `/view/[token]` | 客戶專案檢視（合作人選勾選） |
| `/view/[token]/kol/[profileId]` | 客戶 KOL 詳情（合作提案） |

## 說明

- **專案詳情**：合作人選以 KOL Card 呈現，每張卡片可選「進度」（Pending / Confirmed / Completed / Cancelled）。
- **客戶專案檢視**：客戶可勾選想要合作的人選，並可「下載 Excel」匯出資料。
- **新增合作人選**：可「選擇已建檔 KOL」或輸入 KOL 名稱；合作成本與報價區塊以填寫數字方式輸入。
