//
//  TrainingSessionView.swift
//  GuiltyFitness
//
//  訓練中全螢幕：碼表、螢幕常亮，結束後可打卡「練好」
//

import SwiftUI

struct TrainingSessionView: View {
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject var store: DailyRecordStore
    @EnvironmentObject var trainingStore: TrainingRecordStore

    @State private var startTime = Date()
    @State private var elapsedSeconds: Int = 0
    @State private var timer: Timer?
    @State private var showEndAlert = false

    private var displayTime: String {
        let h = elapsedSeconds / 3600
        let m = (elapsedSeconds % 3600) / 60
        let s = elapsedSeconds % 60
        if h > 0 {
            return String(format: "%d:%02d:%02d", h, m, s)
        }
        return String(format: "%02d:%02d", m, s)
    }

    var body: some View {
        ZStack {
            Color.black.opacity(0.92)
                .ignoresSafeArea()

            VStack(spacing: 32) {
                Text("訓練中")
                    .font(.headline)
                    .foregroundStyle(.white.opacity(0.8))

                // 碼表
                Text(displayTime)
                    .font(.system(size: 56, weight: .light, design: .monospaced))
                    .foregroundStyle(.white)

                Text("螢幕保持開啟，專心練完再結束")
                    .font(.caption)
                    .foregroundStyle(.white.opacity(0.6))

                Spacer()

                // 結束訓練（唯一主要操作，降低誤觸就離開）
                Button {
                    showEndAlert = true
                } label: {
                    Text("結束訓練")
                        .font(.headline)
                        .foregroundStyle(.white)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 16)
                        .background(Color.orange)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                }
                .padding(.horizontal, 32)
                .padding(.bottom, 48)
            }
        }
        .onAppear {
            startTime = Date()
            tick()
            timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { _ in tick() }
            keepScreenOn(true)
        }
        .onDisappear {
            timer?.invalidate()
            timer = nil
            keepScreenOn(false)
        }
        .alert("結束訓練", isPresented: $showEndAlert) {
            Button("結束並打卡練好") {
                endTraining(markTrainOk: true)
            }
            Button("只結束，不打卡") {
                endTraining(markTrainOk: false)
            }
            Button("繼續訓練", role: .cancel) {
                showEndAlert = false
            }
        } message: {
            Text("要一併幫你今天打卡「練好」嗎？")
        }
    }

    private func tick() {
        elapsedSeconds = max(0, Int(Date().timeIntervalSince(startTime)))
    }

    private func keepScreenOn(_ on: Bool) {
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
        }
    }

    private func endTraining(markTrainOk: Bool) {
        timer?.invalidate()
        timer = nil
        keepScreenOn(false)

        let session = TrainingSession(
            dateKey: TrainingSession.dateKey(for: startTime),
            startedAt: startTime,
            durationSeconds: elapsedSeconds
        )
        trainingStore.add(session)
        if markTrainOk {
            store.setTrain(true)
        }
        dismiss()
    }
}

#Preview {
    TrainingSessionView()
        .environmentObject(DailyRecordStore())
        .environmentObject(TrainingRecordStore())
}
