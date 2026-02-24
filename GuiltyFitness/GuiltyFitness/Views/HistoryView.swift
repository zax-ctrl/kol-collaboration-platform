//
//  HistoryView.swift
//  GuiltyFitness
//

import SwiftUI

struct HistoryView: View {
    @EnvironmentObject var store: DailyRecordStore
    @EnvironmentObject var trainingStore: TrainingRecordStore

    var body: some View {
        NavigationStack {
            List {
                Section("近 7 天") {
                    ForEach(store.recentDays(7)) { record in
                        HStack {
                            Text(dayLabel(record.dateKey))
                                .font(.body)
                            Spacer()
                            HStack(spacing: 8) {
                                miniPill("吃", record.eatOk)
                                miniPill("睡", record.sleepOk)
                                miniPill("練", record.trainOk)
                            }
                        }
                    }
                }
                Section("訓練紀錄") {
                    let sessions = trainingStore.recentSessions(14)
                    if sessions.isEmpty {
                        Text("尚無訓練紀錄")
                            .foregroundStyle(.secondary)
                    } else {
                        ForEach(sessions.prefix(10)) { session in
                            HStack {
                                Text(dayLabel(session.dateKey))
                                Spacer()
                                Text(session.durationFormatted)
                                    .foregroundStyle(.orange)
                                    .monospacedDigit()
                            }
                        }
                    }
                }
            }
            .navigationTitle("紀錄")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private func dayLabel(_ key: String) -> String {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        f.timeZone = TimeZone.current
        guard let d = f.date(from: key) else { return key }
        if Calendar.current.isDateInToday(d) { return "今天" }
        if Calendar.current.isDateInYesterday(d) { return "昨天" }
        let df = DateFormatter()
        df.dateFormat = "M/d (EEE)"
        df.locale = Locale(identifier: "zh_Hant_TW")
        return df.string(from: d)
    }

    private func miniPill(_ title: String, _ ok: Bool) -> some View {
        Text(title)
            .font(.caption2)
            .padding(.horizontal, 6)
            .padding(.vertical, 2)
            .background(ok ? Color.green.opacity(0.2) : Color.gray.opacity(0.2))
            .foregroundStyle(ok ? .green : .gray)
            .clipShape(Capsule())
    }
}

#Preview {
    HistoryView()
        .environmentObject(DailyRecordStore())
        .environmentObject(TrainingRecordStore())
}
