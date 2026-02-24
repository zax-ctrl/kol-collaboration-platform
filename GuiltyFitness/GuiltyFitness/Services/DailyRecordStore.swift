//
//  DailyRecordStore.swift
//  GuiltyFitness
//

import Foundation
import SwiftUI

final class DailyRecordStore: ObservableObject {
    private let key = "guilty_fitness_daily_records"
    private let maxDaysToKeep = 90

    @Published private(set) var records: [String: DailyRecord] = [:]

    init() {
        load()
    }

    var today: DailyRecord {
        let key = DailyRecord.todayKey
        return records[key] ?? DailyRecord.empty()
    }

    func toggleEat() { setToday { $0.eatOk.toggle() } }
    func toggleSleep() { setToday { $0.sleepOk.toggle() } }
    func toggleTrain() { setToday { $0.trainOk.toggle() } }

    func setEat(_ value: Bool) { setToday { $0.eatOk = value } }
    func setSleep(_ value: Bool) { setToday { $0.sleepOk = value } }
    func setTrain(_ value: Bool) { setToday { $0.trainOk = value } }

    private func setToday(_ update: (inout DailyRecord) -> Void) {
        let key = DailyRecord.todayKey
        var r = records[key] ?? DailyRecord.empty()
        update(&r)
        r.updatedAt = Date()
        records[key] = r
        save()
    }

    func recentDays(_ count: Int = 7) -> [DailyRecord] {
        let keys = (0..<count).compactMap { day -> String? in
            guard let d = Calendar.current.date(byAdding: .day, value: -day, to: Date()) else { return nil }
            let f = DateFormatter()
            f.dateFormat = "yyyy-MM-dd"
            f.timeZone = TimeZone.current
            return f.string(from: d)
        }
        return keys.map { records[$0] ?? DailyRecord(dateKey: $0) }
    }

    var currentStreak: Int {
        let recent = recentDays(30)
        var streak = 0
        let todayKey = DailyRecord.todayKey
        for r in recent {
            guard r.dateKey <= todayKey else { continue }
            if r.allOk { streak += 1 } else { break }
        }
        return streak
    }

    private func load() {
        guard let data = UserDefaults.standard.data(forKey: key),
              let decoded = try? JSONDecoder().decode([String: DailyRecord].self, from: data) else {
            records = [:]
            return
        }
        records = pruneOld(decoded)
    }

    private func save() {
        records = pruneOld(records)
        guard let data = try? JSONEncoder().encode(records) else { return }
        UserDefaults.standard.set(data, forKey: key)
    }

    private func pruneOld(_ dict: [String: DailyRecord]) -> [String: DailyRecord] {
        let cal = Calendar.current
        guard let cutoff = cal.date(byAdding: .day, value: -maxDaysToKeep, to: Date()) else { return dict }
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        f.timeZone = TimeZone.current
        let cutoffKey = f.string(from: cutoff)
        return dict.filter { $0.key >= cutoffKey }
    }
}
