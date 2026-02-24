# 苦情健身 (GuiltyFitness) — iOS MVP

吃好、睡好、練好。用一點委屈，換一點堅持。

## 需求

- Xcode 15+（建議 15 或以上）
- iOS 17.0+
- macOS（僅能於 Mac 上編譯 iOS App）

## 如何開啟與執行

1. 用 **Xcode** 開啟專案：
   - 雙擊 `GuiltyFitness.xcodeproj`，或
   - 在終端機執行：`open GuiltyFitness.xcodeproj`
2. 選擇模擬器或接上實機（例如 iPhone）。
3. 按 **Run (⌘R)** 建置並執行。

## 功能說明（MVP）

- **今日**：吃好 / 睡好 / 練好 三項勾選；未達標時虛擬教練灰階、淋雨與苦情文案。可從「訓練」頁練完後一併打卡練好。
- **訓練**：開始訓練 → 全螢幕碼表、螢幕常亮不自動鎖定；結束時可選擇「結束並打卡練好」或「只結束」。訓練紀錄保留最近 90 天。
- **紀錄**：近 7 天吃/睡/練 + 訓練紀錄列表。
- **設定**：通知時間說明、資料僅存本機說明。
- **通知**：本地推播每日 08:00（吃好）、21:00（睡好・練好）；可從今日頁「收一波苦情提醒」預覽語錄並觸發一則測試通知。

## 資料與隱私

- 所有紀錄僅儲存於本機（UserDefaults），不上傳。
- 僅保留最近 90 天資料，過期自動刪除。
- 通知為**本地排程**，不需後端與 APNs 設定即可測試。

## 專案結構

```
GuiltyFitness/
  GuiltyFitness.xcodeproj
  GuiltyFitness/
    GuiltyFitnessApp.swift    # App 進入點
    Info.plist
    Assets.xcassets
    Models/
      DailyRecord.swift        # 每日三項資料模型
      TrainingSession.swift   # 單次訓練（開始時間、持續秒數）
    Services/
      DailyRecordStore.swift   # 本機儲存與 90 天清理
      NotificationService.swift # 本地通知與苦情語錄
      TrainingRecordStore.swift # 訓練紀錄儲存與 90 天清理
    Views/
      ContentView.swift        # Tab 容器
      TodayView.swift          # 今日打卡 + 苦情視覺
      TrainingView.swift       # 訓練入口 + 訓練紀錄列表
      TrainingSessionView.swift # 訓練中全螢幕：碼表、螢幕常亮、結束後打卡
      HistoryView.swift        # 近 7 天紀錄 + 訓練紀錄
      SettingsView.swift       # 設定
```

## 後續可擴充

- 推播改為遠端（APNs），依達標狀態發送不同苦情文案。
- 小圈圈：與親友分享達標狀態（需後端與隱私設計）。
- 訓練明細紀錄（組數、項目等）。
