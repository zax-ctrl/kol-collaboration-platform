//
//  TrainingSession.swift
//  GuiltyFitness
//

import Foundation

/// 單次訓練紀錄：開始時間、持續秒數、所屬日期
struct TrainingSession: Codable, Identifiable {
    let id: UUID
    let dateKey: String   // yyyy-MM-dd
    let startedAt: Date
    let durationSeconds: Int
    var activityType: String?  // 選填，如 "重訓"、"有氧"

    init(id: UUID = UUID(), dateKey: String, startedAt: Date, durationSeconds: Int, activityType: String? = nil) {
        self.id = id
        self.dateKey = dateKey
        self.startedAt = startedAt
        self.durationSeconds = durationSeconds
        self.activityType = activityType
    }

    var durationFormatted: String {
        let h = durationSeconds / 3600
        let m = (durationSeconds % 3600) / 60
        let s = durationSeconds % 60
        if h > 0 {
            return String(format: "%d:%02d:%02d", h, m, s)
        }
        return String(format: "%d:%02d", m, s)
    }
}

extension TrainingSession {
    static func dateKey(for date: Date) -> String {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        f.timeZone = TimeZone.current
        return f.string(from: date)
    }
}
