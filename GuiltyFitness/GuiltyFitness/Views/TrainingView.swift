//
//  TrainingView.swift
//  GuiltyFitness
//
//  訓練入口：開始訓練（全螢幕碼表+鎖螢幕）、訓練紀錄列表
//

import SwiftUI

struct TrainingView: View {
    @EnvironmentObject var store: DailyRecordStore
    @EnvironmentObject var trainingStore: TrainingRecordStore

    @State private var isTrainingActive = false

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                // 開始訓練：主要 CTA
                VStack(spacing: 12) {
                    Text("練完再打卡，更有感")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)

                    Button {
                        isTrainingActive = true
                    } label: {
                        Label("開始訓練", systemImage: "play.fill")
                            .font(.title2.weight(.semibold))
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 20)
                            .background(Color.orange)
                            .clipShape(RoundedRectangle(cornerRadius: 16))
                    }
                    .padding(.horizontal, 24)
                    .padding(.top, 8)
                    .padding(.bottom, 24)
                }
                .background(Color(.secondarySystemBackground))

                // 訓練紀錄
                List {
                    Section("最近訓練") {
                        let sessions = trainingStore.recentSessions(30)
                        if sessions.isEmpty {
                            Text("尚無訓練紀錄，點上方「開始訓練」開始第一次。")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                        } else {
                            ForEach(sessions) { session in
                                HStack {
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(dayLabel(session.dateKey))
                                            .font(.body.weight(.medium))
                                        Text(session.startedAt, style: .time)
                                            .font(.caption)
                                            .foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    Text(session.durationFormatted)
                                        .font(.body.monospacedDigit())
                                        .foregroundStyle(.orange)
                                }
                            }
                        }
                    }
                }
                .listStyle(.insetGrouped)
            }
            .navigationTitle("訓練")
            .navigationBarTitleDisplayMode(.inline)
            .fullScreenCover(isPresented: $isTrainingActive) {
                TrainingSessionView()
                    .environmentObject(store)
                    .environmentObject(trainingStore)
            }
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
}

#Preview {
    TrainingView()
        .environmentObject(DailyRecordStore())
        .environmentObject(TrainingRecordStore())
}
