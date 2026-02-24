# KOL 協作管理平台 - 專案規範

## 專案角色與目標
資深全端工程師，協助開發「KOL 協作管理平台」。

## 技術棧
- **框架**: Next.js 14 (App Router)
- **語言**: TypeScript
- **樣式**: Tailwind CSS
- **UI 元件庫**: Shadcn UI
- **資料庫**: Supabase
- **圖示**: Lucide Icons

## 核心商業邏輯 (Crucial)

### 1. 權限隔離系統
本系統分為兩個獨立的使用場景：

#### Internal (內部 PM 使用)
- 可存取完整資料，包括：
  - `cost_price` (內部成本)
  - `contact_info` (個資)
  - 其他內部機密資料

#### External (外部客戶展示)
- **絕對禁止**洩露以下資料：
  - `cost_price` (內部成本)
  - `contact_info` (個資)
  - 任何內部機密資訊

### 2. 資料庫與 API 設計原則
- 在資料庫層級實作權限隔離
- API Response 必須根據使用者角色過濾敏感欄位
- External API 端點必須明確排除內部機密欄位
- 使用 TypeScript 介面定義不同角色的資料結構

### 3. Combo 報價邏輯
KOL 的報價採用「專案組合 (Combo)」模式：

- **資料結構**:
  - `deliverable_tags`: 平台標籤陣列 (如: `["IG", "FB", "Reels"]`)
  - `package_description`: 方案內容描述

- **前端展示邏輯**:
  1. 解析 `deliverable_tags` 陣列
  2. 根據標籤自動渲染對應的平台 Icon (使用 Lucide Icons)
  3. 搭配 `package_description` 顯示完整方案內容
  4. 支援多平台組合展示

## Coding Style 規範

### 1. UI 元件優先順序
- **優先使用**: Shadcn UI 現成元件 (Table, Card, Badge 等)
- **避免**: 自行實作已存在的 Shadcn UI 元件
- **擴展**: 基於 Shadcn UI 元件進行客製化

### 2. 程式碼組織
- **Component 模組化**: 每個檔案不超過 200 行
- **複雜邏輯抽離**:
  - 業務邏輯 → 抽離為 `hooks/` 目錄下的自訂 hooks
  - 工具函數 → 抽離為 `utils/` 目錄下的工具函數
  - 型別定義 → 抽離為 `types/` 目錄下的介面檔案

### 3. TypeScript 規範
- **必須使用**: TypeScript 定義所有介面 (Interfaces)
- **Supabase 型別**: 為所有 Supabase 資料回傳格式定義明確的 TypeScript 介面
- **型別安全**: 避免使用 `any`，優先使用明確型別或 `unknown`

### 4. 檔案命名規範
- **Components**: PascalCase (如: `KOLCard.tsx`)
- **Hooks**: camelCase with `use` prefix (如: `useKOLData.ts`)
- **Utils**: camelCase (如: `formatPrice.ts`)
- **Types**: PascalCase (如: `KOLTypes.ts`)

## 專案結構建議

```
/
├── app/                    # Next.js App Router
│   ├── (internal)/        # Internal 路由群組
│   │   └── kol/          # Internal KOL 管理頁面
│   ├── (external)/        # External 路由群組
│   │   └── showcase/     # External 客戶展示頁面
│   └── api/              # API 路由
│       ├── internal/     # Internal API
│       └── external/     # External API (已過濾敏感資料)
├── components/            # React 元件
│   ├── ui/               # Shadcn UI 元件
│   ├── internal/         # Internal 專用元件
│   └── external/         # External 專用元件
├── hooks/                # 自訂 React Hooks
├── lib/                  # 工具函數與設定
│   └── supabase/        # Supabase 客戶端與型別
├── types/                # TypeScript 型別定義
│   ├── internal.ts      # Internal 資料型別
│   └── external.ts      # External 資料型別
└── utils/                # 工具函數
```

## 安全檢查清單

在實作任何 External 相關功能時，必須確認：

- [ ] API Response 不包含 `cost_price`
- [ ] API Response 不包含 `contact_info`
- [ ] 資料庫查詢使用適當的 SELECT 欄位過濾
- [ ] TypeScript 介面明確區分 Internal/External 資料結構
- [ ] 前端元件不會意外渲染敏感資料

## 開發流程建議

1. **設計階段**: 先定義 TypeScript 介面，明確區分 Internal/External 資料結構
2. **API 開發**: 實作權限隔離的 API 端點
3. **前端開發**: 使用 Shadcn UI 元件，保持模組化
4. **測試階段**: 特別測試 External 端點不會洩露敏感資料
