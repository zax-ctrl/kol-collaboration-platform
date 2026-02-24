//
//  SettingsView.swift
//  GuiltyFitness
//

import SwiftUI

struct SettingsView: View {
    @EnvironmentObject var notificationService: NotificationService

    var body: some View {
        NavigationStack {
            List {
                Section("通知") {
                    Text("每日 08:00 提醒「吃好」")
                        .font(.subheadline)
                    Text("每日 21:00 提醒「睡好・練好」")
                        .font(.subheadline)
                    Text("苦情語錄會隨機出現在提醒中，也可從今日頁面手動觸發預覽。")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }

                Section("資料") {
                    Text("目前所有紀錄僅儲存於本機，不會上傳。保留最近 90 天。")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }

                Section("關於") {
                    Label("苦情系健身", systemImage: "heart.fill")
                        .foregroundStyle(.orange)
                    Text("吃好、睡好、練好。用一點委屈，換一點堅持。")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
            .navigationTitle("設定")
            .navigationBarTitleDisplayMode(.inline)
        }
    }
}

#Preview {
    SettingsView()
        .environmentObject(NotificationService.shared)
}
