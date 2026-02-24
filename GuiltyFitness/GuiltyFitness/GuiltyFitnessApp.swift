//
//  GuiltyFitnessApp.swift
//  GuiltyFitness
//
//  苦情系健身 App - 吃好、睡好、練好
//

import SwiftUI

@main
struct GuiltyFitnessApp: App {
    @StateObject private var store = DailyRecordStore()
    @StateObject private var notificationService = NotificationService.shared
    @StateObject private var trainingStore = TrainingRecordStore()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(store)
                .environmentObject(notificationService)
                .environmentObject(trainingStore)
                .onAppear {
                    notificationService.requestAuthorization()
                    notificationService.scheduleDefaultReminders()
                }
        }
    }
}
