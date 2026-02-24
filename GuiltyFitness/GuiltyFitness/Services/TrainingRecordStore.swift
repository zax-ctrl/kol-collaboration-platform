//
//  TrainingRecordStore.swift
//  GuiltyFitness
//

import Foundation
import SwiftUI

final class TrainingRecordStore: ObservableObject {
    private let key = "guilty_fitness_training_sessions"
    private let maxDaysToKeep = 90

    @Published private(set) var sessions: [TrainingSession] = []

    init() {
        load()
    }

    func add(_ session: TrainingSession) {
        sessions.insert(session, at: 0)
        sessions = pruneOld(sessions)
        save()
    }

    func recentSessions(_ count: Int = 50) -> [TrainingSession] {
        Array(pruneOld(sessions).prefix(count))
    }

    func sessions(for dateKey: String) -> [TrainingSession] {
        sessions.filter { $0.dateKey == dateKey }
    }

    var todaySessions: [TrainingSession] {
        sessions(for: TrainingSession.dateKey(for: Date()))
    }

    private func load() {
        guard let data = UserDefaults.standard.data(forKey: key),
              let decoded = try? JSONDecoder().decode([TrainingSession].self, from: data) else {
            sessions = []
            return
        }
        sessions = pruneOld(decoded)
    }

    private func save() {
        sessions = pruneOld(sessions)
        guard let data = try? JSONEncoder().encode(sessions) else { return }
        UserDefaults.standard.set(data, forKey: key)
    }

    private func pruneOld(_ list: [TrainingSession]) -> [TrainingSession] {
        let cal = Calendar.current
        guard let cutoff = cal.date(byAdding: .day, value: -maxDaysToKeep, to: Date()) else { return list }
        let cutoffKey = TrainingSession.dateKey(for: cutoff)
        return list.filter { $0.dateKey >= cutoffKey }
    }
}
