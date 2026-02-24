//
//  ContentView.swift
//  GuiltyFitness
//

import SwiftUI

struct ContentView: View {
    @EnvironmentObject var store: DailyRecordStore
    var body: some View {
        TabView {
            TodayView()
                .tabItem { Label("今日", systemImage: "heart.fill") }
            TrainingView()
                .tabItem { Label("訓練", systemImage: "figure.run") }
            HistoryView()
                .tabItem { Label("紀錄", systemImage: "calendar") }
            SettingsView()
                .tabItem { Label("設定", systemImage: "gearshape.fill") }
        }
        .tint(.orange)
    }
}

#Preview {
    ContentView()
        .environmentObject(DailyRecordStore())
        .environmentObject(NotificationService.shared)
        .environmentObject(TrainingRecordStore())
}
