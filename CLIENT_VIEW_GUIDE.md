# 客戶視角展示指南

## 6 大決策關鍵指標 (The "Client-Facing" Hexagon)

### 1. 粉絲規模與量級 (Fan Base & Tier)

**客戶心聲**：「這個人夠不夠紅？是大咖還是小咖？」

**實作**:
- ✅ 顯示各平台粉絲數（IG, FB, YT）
- ✅ 自動計算 KOL Level（S-Level, A-Level, B-Level, C-Level）
- ✅ 使用 `KOLLevelBadge` 元件顯示等級徽章
- ✅ 顯示總粉絲數

**視覺化**:
- 大字體顯示粉絲數
- 彩色徽章標示等級（S-Level 金色、A-Level 紫色、B-Level 藍色、C-Level 灰色）
- 各平台圖示區分

**計算邏輯**:
```typescript
S-Level: >= 1,000,000 粉絲
A-Level: >= 500,000 粉絲
B-Level: >= 100,000 粉絲
C-Level: < 100,000 粉絲
```

### 2. 互動率/觀看率 (Engagement / View Rate)

**客戶心聲**：「粉絲是不是買的？發文有沒有人理？」

**實作**:
- ✅ 使用 `EngagementRate` 元件顯示互動率
- ✅ 統一格式為百分比（%）
- ✅ 進度條視覺化
- ✅ 顏色標示等級（優異/良好/普通/偏低）

**視覺化**:
- 進度條顯示互動率百分比
- 顏色標示：
  - 綠色（優異）: >= 3%
  - 藍色（良好）: >= 1.5%
  - 黃色（普通）: >= 1%
  - 橘色（偏低）: < 1%

**資料格式**:
```typescript
engagement_metrics: {
  instagram: {
    engagement_rate: 3.5, // 百分比
    avg_views: 3500
  }
}
```

### 3. 受眾輪廓：性別與年齡 (Audience Demographics)

**客戶心聲**：「我的產品是賣給媽媽的，這個網紅粉絲如果都是男大學生就沒用。」

**實作**:
- ✅ 使用 `AudienceDemographics` 元件
- ✅ 圓餅圖顯示性別分布
- ✅ 長條圖顯示年齡分布

**視覺化**:
- SVG 圓餅圖顯示男女比
- 長條圖顯示各年齡層百分比
- 顏色區分（女性：粉色、男性：藍色）

**資料格式**:
```typescript
audience_data: {
  gender_ratio: {
    female: 75,
    male: 25,
    other: 0
  },
  age_distribution: {
    '18-24': 30,
    '25-34': 50,
    '35-44': 20
  }
}
```

### 4. 外部報價 (External Quote)

**客戶心聲**：「多少錢？有沒有爆預算？」

**實作**:
- ✅ 使用 `QuoteDisplay` 元件
- ✅ 大字體顯示金額
- ✅ 顯示包含的項目（deliverable_tags）
- ✅ 安全機制：只讀取 `quote_price`，絕不顯示 `cost_price`

**視覺化**:
- 超大字體顯示報價（text-5xl）
- 顯示專案組合標籤（Badge）
- 顯示方案描述

**安全檢查**:
- ✅ 程式碼中明確只讀取 `quote_price`
- ✅ 如果報價為空，顯示「請洽詢」
- ✅ TypeScript 型別確保不會意外顯示 `cost_price`

### 5. 預估成效 (Estimated Performance / CPV)

**客戶心聲**：「我花這筆錢，預計能換到多少曝光？」

**實作**:
- ✅ 使用 `PerformanceEstimate` 元件
- ✅ 顯示預估觀看數範圍（min ~ max）
- ✅ 自動計算 CPV (Cost Per View)
- ✅ 顯示預估成效文字說明

**視覺化**:
- 大字體顯示預估觀看數範圍
- 顯示 CPV（每次觀看成本）
- 計算公式說明

**計算邏輯**:
```typescript
CPV = quote_price / estimated_views.min
```

**資料格式**:
```typescript
estimated_views: {
  min: 45000,
  max: 60000
},
cpv: 0.33 // 自動計算或手動提供
```

### 6. 風格參考與過往作品 (Style Ref & Portfolio)

**客戶心聲**：「他的風格適合我的品牌調性嗎？照片有質感嗎？」

**實作**:
- ✅ 使用 `PortfolioGallery` 元件
- ✅ 作品集縮圖卡片網格顯示
- ✅ 點擊縮圖彈出預覽視窗
- ✅ 支援多個作品連結

**視覺化**:
- 2-3 欄網格顯示作品縮圖
- Hover 效果顯示外部連結圖示
- Modal 彈窗預覽大圖
- 點擊可在新視窗開啟原始連結

**資料格式**:
```typescript
portfolio_urls: [
  'https://instagram.com/p/example1',
  'https://instagram.com/p/example2'
],
portfolio_refs: [...] // 合作方案專屬的參考連結
```

## 頁面結構

### 客戶提案列表頁面
**路徑**: `/external/proposals`

**功能**:
- 顯示所有合作提案卡片
- 每個卡片顯示：
  - KOL 名稱與等級徽章
  - 建議報價
  - 預估觀看數
  - CPV
  - 專案組合標籤
- 統計資訊（總報價、平均報價、待確認數量）
- 搜尋與篩選功能

### 客戶 KOL 詳情頁面
**路徑**: `/external/kol/[id]`

**功能**:
- 完整展示 6 大決策關鍵指標
- 每個指標都有專門的視覺化元件
- 響應式設計（手機、平板、桌面）

## 元件清單

1. `KOLLevelBadge` - KOL 等級徽章
2. `EngagementRate` - 互動率顯示
3. `AudienceDemographics` - 受眾輪廓（圓餅圖+長條圖）
4. `QuoteDisplay` - 報價顯示
5. `PerformanceEstimate` - 預估成效與 CPV
6. `PortfolioGallery` - 作品集畫廊

## 資料流程

```
API (/api/external/collaborations)
  ↓
返回 CollaborationFullExternal（已過濾敏感資料）
  ↓
前端元件渲染 6 大指標
  ↓
客戶查看完整資訊
```

## 安全機制

1. **型別安全**: 使用 `CollaborationExternal` 型別，不包含 `cost_price`
2. **API 過濾**: External API 明確排除內部成本
3. **元件檢查**: `QuoteDisplay` 元件只讀取 `quote_price`
4. **程式碼審查**: 確保沒有意外洩露內部資料

## 使用範例

訪問客戶視角頁面：
- 提案列表: `http://localhost:3000/external/proposals`
- KOL 詳情: `http://localhost:3000/external/kol/[id]`

所有視覺化元件都已實作完成，可以直接使用！
