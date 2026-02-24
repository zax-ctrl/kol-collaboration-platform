# API 使用指南

## API 端點總覽

### Internal API（需要認證，包含完整資料）

#### 1. 取得 KOL 列表
```
GET /api/internal/kol
```
**回應**: `Profile[]`（包含所有欄位，包括 `contact_info`、`internal_note`）

#### 2. 取得單個 KOL 詳情
```
GET /api/internal/kol/[id]
```
**回應**: `Profile`（完整資料）

#### 3. 新增 KOL
```
POST /api/internal/kol
Content-Type: application/json

{
  "name": "王小明",
  "category": "美妝",
  "ig_link": "https://instagram.com/...",
  "ig_followers": 50000,
  "internal_note": "備註..."
}
```

### External API（公開，已過濾敏感資料）

#### 1. 取得 KOL 列表（已過濾）
```
GET /api/external/kol
```
**回應**: `ProfileExternal[]`（不包含 `contact_info`、`internal_note`）

#### 2. 取得合作提案列表
```
GET /api/external/collaborations
```
**回應**: `CollaborationFullExternal[]`（包含報價、預算、預估成效）

**重點欄位**:
- `quote_price`: 建議報價（不含內部成本）
- `campaign.total_budget`: 專案總預算
- `estimated_performance`: 預估成效說明
- `deliverable_tags`: 專案組合標籤
- `package_description`: 方案描述

## 權限隔離機制

### Internal API
- ✅ 包含所有資料欄位
- ✅ 包含 `contact_info`（聯絡資訊）
- ✅ 包含 `internal_note`（內部備註）
- ✅ 包含 `cost_price`（內部成本）

### External API
- ✅ 排除 `contact_info`
- ✅ 排除 `internal_note`
- ✅ 排除 `cost_price`
- ✅ 僅返回 `status === 'active'` 的 KOL

## 環境變數設定

建立 `.env.local` 檔案：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## 開發階段

如果未設定 Supabase 環境變數，API 會返回模擬資料，方便開發測試。

## 資料流程

```
1. 表單提交 → POST /api/internal/kol
   ↓
2. 儲存到 Supabase profiles 表
   ↓
3. Internal 頁面 → GET /api/internal/kol（完整資料）
   ↓
4. External 頁面 → GET /api/external/kol（已過濾）
   ↓
5. 客戶提案頁面 → GET /api/external/collaborations（報價、預算、成效）
```
