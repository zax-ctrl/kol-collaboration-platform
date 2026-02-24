//
//  DailyRecord.swift
//  GuiltyFitness
//

import Foundation

/// 每日三項：吃好、睡好、練好
struct DailyRecord: Codable, Identifiable {
    var id: String { dateKey }
    let dateKey: String  // yyyy-MM-dd
    var eatOk: Bool
    var sleepOk: Bool
    var trainOk: Bool
    var updatedAt: Date

    init(dateKey: String, eatOk: Bool = false, sleepOk: Bool = false, trainOk: Bool = false, updatedAt: Date = Date()) {
        self.dateKey = dateKey
        self.eatOk = eatOk
        self.sleepOk = sleepOk
        self.trainOk = trainOk
        self.updatedAt = updatedAt
    }

    var allOk: Bool { eatOk && sleepOk && trainOk }
    var score: Int { [eatOk, sleepOk, trainOk].filter { $0 }.count }
}

extension DailyRecord {
    static var todayKey: String {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        f.timeZone = TimeZone.current
        return f.string(from: Date())
    }

    static func empty(for date: Date = Date()) -> DailyRecord {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        f.timeZone = TimeZone.current
        return DailyRecord(dateKey: f.string(from: date))
    }
}
