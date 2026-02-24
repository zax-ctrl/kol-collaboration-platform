# 重新啟動開發伺服器

若畫面出現 Error 或無法連線，可依下列步驟重啟。

## 步驟一：關掉所有 Node / Next 程式

在終端機執行（關閉佔用 3000 / 3001 的 process）：

```bash
# 查詢佔用 3000、3001 的 process
lsof -i :3000
lsof -i :3001

# 若有輸出，記下 PID（第二欄），然後執行（把 12345 換成實際 PID）：
kill 12345

# 或一次關閉所有 node（慎用，會關掉其他 Node 專案）
pkill -f "next dev"
```

## 步驟二：重新啟動

```bash
cd /Users/zaxhuang/Example
npm run dev
```

看到 `Ready in ...` 後，在瀏覽器開啟 **http://localhost:3000**。

## 若出現「EMFILE: too many open files」

代表系統同時監聽的檔案數過多，可先提高上限再啟動：

```bash
ulimit -n 10240
npm run dev
```

或在關掉其他不需要的應用後再執行 `npm run dev`。

## 改用生產模式測試（較穩定）

若 dev 常不穩，可改用建置後的本機生產環境：

```bash
cd /Users/zaxhuang/Example
npm run build
npm run start
```

再開啟 **http://localhost:3000**。
