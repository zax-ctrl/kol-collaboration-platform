# 路由修復指南

## 問題診斷

如果出現 404 錯誤，請檢查以下項目：

### 1. 確認開發伺服器正在運行
```bash
npm run dev
```

### 2. 清除 Next.js 快取
```bash
rm -rf .next
npm run dev
```

### 3. 確認路由檔案結構

正確的路由結構應該是：
```
app/
├── layout.tsx (根 layout)
├── page.tsx (首頁 /)
├── (internal)/
│   ├── layout.tsx (Internal layout)
│   └── kol/
│       ├── page.tsx (/internal/kol)
│       ├── new/
│       │   └── page.tsx (/internal/kol/new)
│       └── [id]/
│           └── page.tsx (/internal/kol/[id])
└── (external)/
    ├── layout.tsx (External layout)
    ├── showcase/
    │   └── page.tsx (/external/showcase)
    ├── proposals/
    │   └── page.tsx (/external/proposals)
    └── kol/
        └── [id]/
            └── page.tsx (/external/kol/[id])
```

### 4. 可用的路由

- `/` - 首頁
- `/internal/kol` - Internal KOL 列表
- `/internal/kol/new` - 新增 KOL
- `/internal/kol/[id]` - Internal KOL 詳情
- `/external/showcase` - External KOL 展示
- `/external/proposals` - 客戶提案列表
- `/external/kol/[id]` - External KOL 詳情

### 5. 如果仍然出現 404

1. 檢查瀏覽器控制台是否有錯誤
2. 檢查終端是否有編譯錯誤
3. 確認檔案名稱正確（注意大小寫）
4. 重啟開發伺服器
