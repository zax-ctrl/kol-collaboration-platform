# 路由路徑總覽

## 可用路由

### 首頁
- `/` - 首頁（導航入口）

### Internal 路由（PM 使用）
- `/internal/kol` - KOL 列表（完整資料）
- `/internal/kol/new` - 新增 KOL
- `/internal/kol/[id]` - KOL 詳情（完整資料）

### External 路由（客戶使用）
- `/external/showcase` - KOL 展示列表（已過濾敏感資料）
- `/external/proposals` - 合作提案列表（報價、預算、成效）
- `/external/showcase-kol/[id]` - KOL 詳情（6 大決策關鍵指標）

## 重要說明

⚠️ **路由衝突已修復**：
- Internal 和 External 原本都有 `kol/[id]` 路徑，會造成衝突
- 已將 External 的 KOL 詳情頁改為 `/external/showcase-kol/[id]`
- 這樣可以清楚區分 Internal 和 External 的路徑

## 使用方式

1. 從首頁選擇入口
2. Internal 入口 → 進入 PM 管理介面
3. External 入口 → 進入客戶展示介面

## 如果出現 404

1. 確認開發伺服器已重啟
2. 確認已清除 `.next` 快取
3. 檢查瀏覽器控制台是否有錯誤
4. 檢查終端是否有編譯錯誤
