# 資料來源說明

目前**未串接 API**，所有頁面皆使用**內部建構的靜態基礎資料**，適合會議展示與客戶瀏覽。

## 資料位置

- **來源**：`lib/data/mock-data.ts`
- **取得層**：`lib/data/get-data.ts`（依「內部 / 客戶」回傳完整或過濾後資料）

## 雙端資料規則

| 端別     | 路徑前綴    | 資料內容 |
|----------|-------------|----------|
| 內部 (PM) | `/internal/*` | 完整 KOL 與合作資料，含 `cost_price`、`contact_info`、`internal_note` |
| 客戶     | `/external/*` | 已過濾：不含成本、聯絡方式、內部備註，僅顯示外部報價與可公開資訊 |

## 六項指標與處理方式

資料與展示依內部規範處理：

1. **粉絲規模**：優先 IG，備用 YT/FB → 取最大值或依專案平台（見 `lib/metrics`）
2. **互動品質**：IG 互動率優先 → 轉為百分比
3. **受眾輪廓**：男:女(%)、主要年齡 → 解析字串
4. **外部價格**：僅顯示 `quote_price`，過濾成本與內部
5. **預估成效**：無數據時標記為 N/A
6. **風格參考**：從參考 Ref / 連結提取 URL

## 頁面與路由

- **首頁**：`/` → 可選擇進入「內部管理」或「客戶展示」
- **內部**：
  - `/internal/kol`、`/internal/kol/new`、`/internal/kol/[id]`（KOL 主檔）
  - `/internal/campaigns`（專案列表）→ `/internal/campaigns/[id]`（依專案管理合作人選）→ `/internal/campaigns/[id]/kol/new`（新增人選：選擇既有 KOL 或建立新 KOL）
  - `/internal/compare`（依品牌、合作類型對照與對比）
- **客戶**：`/external/showcase`、`/external/proposals`、`/external/showcase-kol/[id]`

## 逐步建立資料庫（內部）

- 內部資料來源為 **client store**（`lib/data/client-store.ts`），使用 **localStorage** 持久化。
- PM 在「新增 KOL」或「專案 → 新增人選」所建立的資料會寫入 client store，重新整理後仍存在。
- 頭像可於表單中填寫「頭像網址」，或先填 IG 連結後點「從 IG 抓取頭像」（使用 Unavatar 服務）。
- 專案可設定 **品牌**、**合作類型**，於「對照」頁依此篩選並檢視人選 × 專案對照表，確保人選一致性。

後續若串接 API，可改寫 `client-store.ts` 的讀寫為 API 呼叫，頁面與表單無需大改。
