# KOL 協作管理平台

以 **網頁方式呈現**，可快速上線並開放給內部 PM 與客戶使用。

## 快速開始

### 安裝依賴
```bash
npm install
```

### 開發模式
```bash
npm run dev
```
開啟 [http://localhost:3000](http://localhost:3000) 即可使用。

### 上線前本機預覽（生產模式）
```bash
npm run build
npm run start
```

### 快速上線、開放使用
請見 **[DEPLOYMENT.md](./DEPLOYMENT.md)**，內含：
- Vercel / Netlify 一鍵部署
- 自架主機建置與啟動
- 對外分享網址建議（客戶用 `/external/showcase`、內部用 `/internal/kol`）

## 專案結構

```
/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # 根佈局
│   ├── page.tsx           # 首頁（顯示 KOLForm）
│   └── globals.css        # 全域樣式
├── components/            # React 元件
│   ├── ui/               # Shadcn UI 元件
│   └── kol/              # KOL 相關元件
│       └── kol-form.tsx  # KOL 表單元件
├── lib/                  # 工具函數
│   └── utils.ts          # cn() 工具函數
├── types/                # TypeScript 型別定義
│   └── database.ts       # 資料庫型別
└── schema.sql            # 資料庫 Schema

```

## 技術棧

- **框架**: Next.js 14 (App Router)
- **語言**: TypeScript
- **樣式**: Tailwind CSS
- **UI 元件庫**: Shadcn UI
- **表單處理**: React Hook Form + Zod
- **圖示**: Lucide Icons

## 功能

- ✅ **雙端呈現**：內部管理（PM）／客戶展示（網頁同一套，路徑分離）
- ✅ 專案管理與依專案建立合作人選
- ✅ 依品牌、合作類型對照與對比
- ✅ KOL 表單（含頭像、從 IG 抓取頭像）
- ✅ 表單驗證（Zod）、響應式、Shadcn UI

## 開發指令

- `npm run dev` - 啟動開發伺服器
- `npm run build` - 建置生產版本
- `npm run start` - 啟動生產伺服器
- `npm run lint` - 執行 ESLint
