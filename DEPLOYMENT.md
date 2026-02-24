# 網頁上線與開放使用指南

本平台以 **網頁方式呈現**，可快速部署上線，供內部 PM 與客戶透過瀏覽器使用。

---

## 一、本機建置與預覽（上線前檢查）

```bash
# 安裝依賴
npm install

# 建置生產版本
npm run build

# 以生產模式啟動（模擬上線環境）
npm run start
```

啟動後於瀏覽器開啟 **http://localhost:3000**，確認首頁、內部入口、客戶入口皆正常。

---

## 二、如何上線進行操作（推薦部署方式）

若要上線讓團隊與客戶實際操作，可依下列任一種方式部署。

### 方式 A：Vercel（推薦，免費方案即可）

1. 將專案推送到 **GitHub**（或 GitLab / Bitbucket）。
2. 前往 [vercel.com](https://vercel.com) 登入，點選 **Add New Project**。
3. 匯入你的 Repository，框架選 **Next.js**，其餘維持預設。
4. 點 **Deploy**，約 1–2 分鐘後會得到一個網址，例如：  
   `https://你的專案名稱.vercel.app`
5. 之後每次推送到主分支會自動重新部署。

**對外使用方式：**

- **內部 PM**：`https://你的網址/internal/kol` 或 `/internal/campaigns`
- **客戶瀏覽**：直接分享 `https://你的網址/external/showcase` 或 `/external/proposals`，客戶無需登入即可使用。

---

### 方式 B：Netlify

1. 專案推送到 Git 後，到 [netlify.com](https://netlify.com) 新增 **Site**。
2. 建置指令：`npm run build`  
   發佈目錄：`.next`（若用 Next.js runtime）或依 Netlify 的 Next.js 說明設定。
3. 部署完成後會得到 `https://xxx.netlify.app`，使用方式同上方網址規則。

---

### 方式 C：自架主機（Node 環境）

在伺服器上：

```bash
git clone <你的 repo>
cd Example
npm install
npm run build
npm run start
```

建議使用 **process manager**（如 PM2）維持常駐：

```bash
npm install -g pm2
pm2 start npm --name "kol-platform" -- start
```

對外需設定 **反向代理**（Nginx / Caddy）將網域指到 `http://localhost:3000`，並可加上 HTTPS（Let’s Encrypt）。

---

## 三、登入與客戶檢視的區隔

- **內部 PM**：使用 `/internal/*`（專案管理、KOL 主檔），不對外分享。
- **客戶專用連結（完全區隔）**：  
  - 在 **專案管理** 的單一專案頁點「**取得客戶連結**」，會產生專屬 token 並複製連結。  
  - 連結格式：`https://你的網址/view/〈token〉`  
  - **僅持有此連結的客戶**可免登入開啟，且**只能看到該專案**與其合作人選。  
  - 請僅將此連結提供給該專案對應的客戶。

## 四、開放使用時的網址對照

| 用途 | 建議網址 | 說明 |
|------|----------|------|
| 首頁 | `https://你的網址/` | 選擇進入內部或客戶端 |
| 內部管理 | `https://你的網址/internal/kol` | PM 使用 |
| 專案管理 | `https://你的網址/internal/campaigns` | 依專案管理人選，可取得客戶連結 |
| **客戶專用連結** | `https://你的網址/view/〈token〉` | **免登入、僅此客戶可瀏覽該專案** |
| 客戶 KOL 展示 | `https://你的網址/external/showcase` | 可分享給客戶（總表） |
| 客戶合作提案 | `https://你的網址/external/proposals` | 可分享給客戶 |

## 五、注意事項

- **目前未串接後端 API**：內部資料存於瀏覽器 **localStorage**（client store）。  
  - 同一台電腦、同一瀏覽器會保留 PM 新增的 KOL／專案／合作與客戶連結。  
  - 換裝置或清除網站資料會回復為初始範例資料。  
- **客戶連結**：`/view/[token]` 的資料來源為 **localStorage**。若客戶在**不同裝置／瀏覽器**開啟連結，需該裝置曾開啟過內部頁面並有寫入資料，客戶連結才會顯示內容。**正式跨裝置使用**請串接後端 API 或資料庫。
- **權限**：請勿對外分享 `/internal/*`；客戶僅提供 `/view/〈token〉` 或 `/external/*`。

完成上述任一種部署後，即可以 **網頁方式** 對外開放使用。
