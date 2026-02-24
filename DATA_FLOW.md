# 資料流程說明

## 資料輸入與顯示流程

### 1. 資料輸入（表單提交）

**頁面路徑**: `/internal/kol/new`

**流程**:
1. 使用者填寫 `KOLForm` 表單
2. 表單驗證通過後，提交資料
3. 資料格式轉換（將表單資料轉換為資料庫格式）
4. 呼叫 API 儲存資料
5. 成功後導航到 KOL 列表頁面

**表單欄位對應資料庫結構**:
```typescript
表單欄位 → 資料庫欄位
- name → profiles.name
- category → profiles.category
- ig_link → profiles.platform_links.instagram
- ig_followers → profiles.fans_metrics.instagram
- internal_cost → (用於 collaborations.cost_price)
- external_quote → (用於 collaborations.quote_price)
- deliverable_tags → collaborations.deliverable_tags
- package_description → collaborations.package_description
- internal_note → profiles.internal_note
```

### 2. 資料顯示頁面

#### Internal 頁面（PM 使用）

##### 2.1 KOL 列表頁面
**頁面路徑**: `/internal/kol`

**功能**:
- 顯示所有 KOL 的列表
- 包含完整資訊（包括 `contact_info`、`internal_note`）
- 支援搜尋與篩選（分類、狀態）
- 每個 KOL 卡片顯示：
  - 基本資訊（姓名、分類、狀態）
  - 平台連結與粉絲數
  - 聯絡資訊（內部機密）
  - 內部備註

**元件**: `KOLCard` (showInternalInfo=true)

##### 2.2 KOL 詳情頁面
**頁面路徑**: `/internal/kol/[id]`

**功能**:
- 顯示單個 KOL 的完整詳細資訊
- 包含所有內部機密資料：
  - 完整聯絡資訊（Email、電話、LINE ID、經紀人）
  - 內部備註
  - 受眾分析資料
  - 所有平台資訊

#### External 頁面（客戶展示）

##### 2.3 KOL 展示頁面
**頁面路徑**: `/external/showcase`

**功能**:
- 顯示 KOL 列表（僅顯示啟用的 KOL）
- **不包含**內部機密資料：
  - ❌ `contact_info`（聯絡資訊）
  - ❌ `internal_note`（內部備註）
- 僅顯示公開資訊：
  - ✅ 基本資訊（姓名、分類）
  - ✅ 平台連結與粉絲數
  - ✅ 受眾分析（如果允許公開）

**元件**: `KOLCard` (showInternalInfo=false)

**安全機制**:
- 使用 `ProfileExternal` 型別（已過濾敏感欄位）
- API 端點必須明確排除敏感資料
- TypeScript 型別檢查確保不會意外洩露資料

## 資料結構對應

### 表單資料 → 資料庫結構

```typescript
// 表單提交的資料
{
  name: "王小明",
  category: "美妝",
  ig_link: "https://instagram.com/...",
  ig_followers: 50000,
  internal_cost: 10000,
  external_quote: 15000,
  deliverable_tags: ["IG Post", "IG Reels"],
  package_description: "圖文雙平台+1限動",
  internal_note: "配合度高"
}

// 轉換為資料庫結構
// profiles 表
{
  name: "王小明",
  category: "美妝",
  platform_links: { instagram: "https://instagram.com/..." },
  fans_metrics: { instagram: 50000 },
  contact_info: {}, // 需要另外輸入
  internal_note: "配合度高",
  status: "active"
}

// collaborations 表（需要關聯到 campaign）
{
  profile_id: "...",
  campaign_id: "...",
  cost_price: 10000,
  quote_price: 15000,
  deliverable_tags: ["IG Post", "IG Reels"],
  package_description: "圖文雙平台+1限動"
}
```

## API 端點規劃

### Internal API（需要認證）

```
POST   /api/internal/kol          # 新增 KOL
GET    /api/internal/kol          # 取得 KOL 列表（完整資料）
GET    /api/internal/kol/[id]     # 取得 KOL 詳情（完整資料）
PUT    /api/internal/kol/[id]     # 更新 KOL
DELETE /api/internal/kol/[id]     # 刪除 KOL
```

### External API（公開，已過濾敏感資料）

```
GET    /api/external/kol          # 取得 KOL 列表（已過濾）
GET    /api/external/kol/[id]     # 取得 KOL 詳情（已過濾）
```

## 權限隔離檢查清單

在實作 External API 時，必須確認：

- [ ] 使用 `ProfileExternal` 型別（不包含 `contact_info`）
- [ ] 使用 `CollaborationExternal` 型別（不包含 `cost_price`）
- [ ] API Response 明確排除敏感欄位
- [ ] 資料庫查詢使用 SELECT 指定欄位（不使用 `SELECT *`）
- [ ] 前端元件使用正確的型別（External vs Internal）

## 下一步實作

1. **建立 API 路由**:
   - `/app/api/internal/kol/route.ts`
   - `/app/api/external/kol/route.ts`

2. **連接 Supabase**:
   - 設定 Supabase Client
   - 實作資料 CRUD 操作

3. **實作認證**:
   - Internal API 需要認證
   - External API 可以公開

4. **完善表單**:
   - 新增更多欄位（avatar_url, contact_info 等）
   - 實作編輯功能
