# KOL 協作平台 × Vibe Coding 整合架構提案

> 以專業 PM 視角撰寫 | 從最低運作需求至高度功效之完整架構設計

---

## 一、專案願景與需求釐清

### 1.1 什麼是 Vibe Coding？

Vibe Coding 是由 Andrej Karpathy 提出的開發模式，核心理念為：
- **自然語言驅動**：用戶用描述需求，AI 生成邏輯與介面
- **降低門檻**：非技術背景者也能完成複雜操作
- **可編輯源碼**：與 No-code 不同，生成真實可維護的程式碼

### 1.2 整合目標：取代哪些 KOL 工具？

| 現有工具/流程 | 取代方式 | 效益 |
|--------------|----------|------|
| 手動填寫 KOL 表單 | AI 輔助表單生成 / 自然語言輸入 | 減少重複輸入、降低錯誤 |
| 手動篩選與搜尋 KOL | 自然語言查詢（「找美妝類 5 萬粉以上的」） | 更直覺的探索體驗 |
| 手動組裝報價方案 | AI 建議 Combo 組合、一鍵生成 | 加速提案產出 |
| 客戶展示頁手動維護 | AI 生成/更新展示內容 | 減少人工維護 |
| 開發新功能 | 使用 Cursor/Windsurf 等 Vibe Coding 工具開發 | 提升開發效率 |

### 1.3 範圍界定

**In Scope（本次架構涵蓋）**
- 平台內的 AI 輔助功能設計
- 與 Vibe Coding 工具（Cursor 等）的開發流程整合
- 從 MVP 到完整功能的演進路徑

**Out of Scope（暫不納入）**
- 自行訓練或微調 LLM 模型
- 即時語音/影像辨識
- 第三方 KOL 數據平台 API 整合（除非必要）

---

## 二、架構設計原則

### 2.1 分層架構

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│  (自然語言輸入 / 傳統 UI 共存)                                │
├─────────────────────────────────────────────────────────────┤
│                    AI Service Layer                          │
│  (Prompt 管理 / 意圖辨識 / 回應組裝)                          │
├─────────────────────────────────────────────────────────────┤
│                    Business Logic Layer                      │
│  (KOL CRUD / 權限隔離 / Combo 邏輯)                          │
├─────────────────────────────────────────────────────────────┤
│                    Data Layer                                │
│  (Supabase / RLS / API Routes)                               │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 核心設計原則

1. **向後相容**：新增 AI 功能不影響既有 Internal/External 流程
2. **權限隔離維持**：AI 輸出仍須遵守 cost_price、contact_info 等敏感資料規則
3. **可切換**：傳統 UI 與 AI 介面並存，用戶可依情境選擇
4. **Prompt 可維護**：所有 AI 相關 Prompt 集中管理，易於迭代

---

## 三、功能分級架構（MVP → Full Featured）

### Level 0：準備階段（Pre-MVP）

**目標**：建立可被 AI 輔助開發的專案結構

| 項目 | 說明 | 產出 |
|------|------|------|
| 專案規範文件 | AGENTS.md、.cursor/rules | 讓 Cursor 理解專案結構 |
| 型別與介面文件化 | 完整的 TypeScript 型別 + 註解 | AI 能正確理解資料結構 |
| API 文件 | OpenAPI 或結構化註解 | AI 能正確呼叫 API |

**架構規範**：
- 維持現有 `(internal)` / `(external)` 路由分組
- 新增 `lib/ai/` 預留 AI 相關模組
- 新增 `prompts/` 或 `lib/ai/prompts.ts` 管理 Prompt

---

### Level 1：最低可行產品（MVP）

**目標**：單一 AI 輔助功能可實際運作

**建議首個功能**：**自然語言 KOL 搜尋**

- 用戶輸入：「找美妝類、IG 粉 5 萬以上的、狀態為 active」
- 系統解析意圖 → 轉為 Supabase 查詢 → 回傳結果

| 子功能 | 說明 | 優先級 |
|--------|------|--------|
| 意圖辨識 | 從自然語言提取 category、fans 區間、status | P0 |
| 查詢轉換 | 將意圖轉為 Supabase filter | P0 |
| 結果展示 | 在現有 KOL 列表頁顯示 AI 搜尋結果 | P0 |

**技術選型建議**：
- 使用 OpenAI API 或 Claude API 做意圖辨識（簡單 Prompt 即可）
- 或使用結構化輸出（JSON schema）確保可解析

**架構規範**：
```
app/(internal)/kol/
  page.tsx          # 現有列表 + AI 搜尋輸入框
lib/ai/
  search-intent.ts  # 意圖辨識
  search-query.ts   # 查詢組裝
prompts/
  kol-search.md     # KOL 搜尋專用 Prompt
```

---

### Level 2：實用增強（Practical）

**目標**：多個 AI 功能並存，且與既有流程銜接良好

| 功能 | 說明 | 依賴 |
|------|------|------|
| AI 輔助表單填寫 | 從「簡單描述」自動帶入表單欄位 | KOL 表單、意圖解析 |
| AI 建議 Combo | 根據預算/平台給出 deliverable_tags 建議 | collaborations 結構 |
| 客戶展示摘要生成 | 依 KOL 資料生成提案摘要 | External 資料結構 |

**架構規範**：
- 每個 AI 功能獨立模組：`lib/ai/[feature].ts`
- 共用 Prompt 基底：`prompts/base.md`（角色、資料結構說明）
- 新增 `hooks/useAI[Feature].ts` 統一前端呼叫方式

---

### Level 3：完整功效（Full Featured）

**目標**：端到端 AI 工作流，明顯降低人工操作

| 功能 | 說明 |
|------|------|
| 對話式 KOL 探索 | 多輪對話、追問、篩選調整 |
| 一鍵生成提案 | 選定 KOL → AI 生成完整提案文件 |
| 智能提醒 | 根據 internal_note、狀態建議後續動作 |
| 開發流程 Vibe Coding 化 | 完善 AGENTS.md、建立 Composer 任務模板 |

**架構規範**：
- 考慮引入 Agent 框架（若需要多步驟推理）
- 建立 `lib/ai/context-builder.ts` 管理對話上下文
- 所有 AI 輸出經 `lib/ai/sanitize.ts` 確保不洩漏 Internal 資料至 External

---

## 四、目錄結構規範（建議）

```
/Users/zaxhuang/Example/
├── app/
│   ├── (internal)/           # 既有
│   ├── (external)/           # 既有
│   └── api/
│       ├── internal/
│       ├── external/
│       └── ai/               # 新增：AI 專用 API
│           └── search/route.ts
├── components/
│   ├── ui/
│   ├── kol/
│   ├── client-view/
│   └── ai/                   # 新增：AI 相關元件
│       ├── natural-language-input.tsx
│       └── ai-search-bar.tsx
├── lib/
│   ├── supabase/
│   ├── utils.ts
│   └── ai/                   # 新增
│       ├── client.ts         # LLM 呼叫封裝
│       ├── prompts/
│       │   ├── base.ts
│       │   └── kol-search.ts
│       ├── intent/
│       │   └── kol-search.ts
│       └── sanitize.ts       # 輸出過濾（權限）
├── hooks/
│   └── useAISearch.ts        # 新增
├── types/
│   ├── database.ts
│   └── ai.ts                 # 新增：AI 相關型別
└── prompts/                  # 可選：Markdown 形式管理
    └── kol-search.md
```

---

## 五、安全與權限規範

### 5.1 AI 輸出過濾

- **Internal 使用**：可回傳完整資料（含 contact_info、cost_price）
- **External 使用**：AI 生成內容一律經 `sanitizeForExternal()` 過濾
- **Prompt 中明確禁止**：在 External 相關 Prompt 寫入「絕對不輸出 cost_price、contact_info」

### 5.2 API 與環境變數

- AI 相關 API Key 存放於 `.env.local`，不提交至版控
- `/api/ai/*` 端點需驗證使用者身份（與 Internal 認證一致）

---

## 六、開發流程整合（Vibe Coding 工具）

### 6.1 使用 Cursor 開發時的規範

| 項目 | 建議 |
|------|------|
| `.cursor/rules` | 定義：專案結構、權限隔離規則、型別慣例 |
| `AGENTS.md` | 描述角色、常見任務、API 使用方式 |
| 註解風格 | 關鍵邏輯加上 `// AI-TODO:` 或明確註解，方便 AI 理解 |

### 6.2 Composer / Agent 任務模板

建議建立可複用任務描述，例如：
- 「新增一個 AI 搜尋欄位到 KOL 列表頁，呼叫 /api/ai/search」
- 「在 External 展示頁加入 AI 生成的 KOL 摘要，確保不包含 cost_price」

---

## 七、建議執行順序

```
Phase 0（本週）
├── 建立 .cursor/rules 與 AGENTS.md
├── 補齊 types/ 註解
└── 新增 lib/ai/ 目錄結構

Phase 1（2–3 週）
├── 實作 Level 1：自然語言 KOL 搜尋
├── 設定 OpenAI/Claude API
└── 驗證 Internal 權限隔離

Phase 2（4–6 週）
├── 實作 Level 2：AI 輔助表單、Combo 建議
└── 整合至既有表單流程

Phase 3（視需求）
└── 評估 Level 3 功能與 ROI
```

---

## 八、總結

| 維度 | 建議 |
|------|------|
| **架構** | 分層、AI Service Layer 獨立、與既有權限隔離相容 |
| **MVP** | 從「自然語言 KOL 搜尋」單點突破 |
| **規範** | Prompt 集中、型別明確、External 輸出必經 sanitize |
| **工具** | 用 Cursor + 專案規則提升 Vibe Coding 開發效率 |

此提案以「最低運作 → 實用 → 完整功效」為軸線，確保每階段都有可驗證產出，並維持現有 KOL 平台的安全與穩定性。
