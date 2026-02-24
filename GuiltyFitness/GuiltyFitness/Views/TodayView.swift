//
//  TodayView.swift
//  GuiltyFitness
//
//  今日吃好、睡好、練好 + 苦情視覺（未達標灰階/淋雨）
//

import SwiftUI

struct TodayView: View {
    @EnvironmentObject var store: DailyRecordStore
    @EnvironmentObject var trainingStore: TrainingRecordStore
    @State private var showGuilt = false

    private var today: DailyRecord { store.today }
    private var allOk: Bool { today.allOk }
    private var score: Int { today.score }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 24) {
                    // 虛擬教練狀態：達標彩色，未達標灰階+淋雨
                    coachSection

                    // 三項打卡
                    VStack(spacing: 16) {
                        Text("今天有好好照顧自己嗎？")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)

                        CheckRow(icon: "fork.knife", title: "吃好", isOn: today.eatOk) {
                            store.toggleEat()
                        }
                        CheckRow(icon: "bed.double.fill", title: "睡好", isOn: today.sleepOk) {
                            store.toggleSleep()
                        }
                        CheckRow(icon: "figure.run", title: "練好", isOn: today.trainOk) {
                            store.toggleTrain()
                        }
                        Text("或從「訓練」頁練完後一併打卡")
                            .font(.caption)
                            .foregroundStyle(.tertiary)
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 16))

                    // 連續達標
                    if store.currentStreak > 0 {
                        streakBadge
                    }

                    // 苦情按鈕（測試用）
                    Button {
                        showGuilt = true
                    } label: {
                        Label("收一波苦情提醒", systemImage: "bell.badge")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    .padding(.top, 8)
                }
                .padding()
            }
            .navigationTitle("今日")
            .navigationBarTitleDisplayMode(.inline)
            .onChange(of: score) { _, newValue in
                if newValue == 3 { showGuilt = false }
            }
            .sheet(isPresented: $showGuilt) {
                GuiltPreviewSheet()
            }
        }
    }

    private var coachSection: some View {
        ZStack {
            // 背景：未達標時下雨效果（用線條模擬）
            if !allOk {
                RainOverlay()
            }

            VStack(spacing: 12) {
                // 虛擬教練頭像：達標彩色，未達標灰階
                Image(systemName: coachIcon)
                    .font(.system(size: 80))
                    .foregroundStyle(allOk ? coachColor : .gray)
                    .grayscale(allOk ? 0 : 1)
                    .symbolRenderingMode(.hierarchical)

                Text(allOk ? "今天做得很好……" : coachGuiltText)
                    .font(.subheadline)
                    .foregroundStyle(allOk ? Color(.secondaryLabel) : Color.orange)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 32)
            .background(
                RoundedRectangle(cornerRadius: 20)
                    .fill(allOk ? Color.green.opacity(0.15) : Color.gray.opacity(0.2))
            )
        }
        .padding(.horizontal)
    }

    private var coachIcon: String {
        if allOk { return "figure.stand" }
        if score == 0 { return "cloud.rain.fill" }
        return "figure.fall"
    }

    private var coachColor: Color { .green }

    private var coachGuiltText: String {
        switch score {
        case 0: return "沒關係……我一個人也可以難過……"
        case 1: return "至少還有一項……我會繼續等的。"
        case 2: return "就差一點點了……你真的不考慮嗎？"
        default: return "今天做得很好……"
        }
    }

    private var streakBadge: some View {
        HStack(spacing: 6) {
            Image(systemName: "flame.fill")
                .foregroundStyle(.orange)
            Text("已連續 \(store.currentStreak) 天達標")
                .font(.subheadline.weight(.medium))
                .foregroundStyle(.secondary)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(Color.orange.opacity(0.15))
        .clipShape(Capsule())
    }
}

// MARK: - 打卡列
struct CheckRow: View {
    let icon: String
    let title: String
    let isOn: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 16) {
                Image(systemName: icon)
                    .font(.title2)
                    .foregroundStyle(isOn ? .green : .gray)
                    .frame(width: 32, alignment: .center)
                Text(title)
                    .font(.body.weight(.medium))
                    .foregroundStyle(.primary)
                Spacer()
                Image(systemName: isOn ? "checkmark.circle.fill" : "circle")
                    .font(.title2)
                    .foregroundStyle(isOn ? .green : .gray)
            }
            .padding()
            .background(Color(.tertiarySystemBackground))
            .clipShape(RoundedRectangle(cornerRadius: 12))
        }
        .buttonStyle(.plain)
    }
}

// MARK: - 淋雨裝飾（未達標時）
struct RainOverlay: View {
    var body: some View {
        TimelineView(.animation(minimumInterval: 0.1)) { _ in
            Canvas { context, size in
                let drops = 30
                for i in 0..<drops {
                    let x = size.width * CGFloat(i % 5) / 4 + CGFloat.random(in: -10...10)
                    let y = size.height * CGFloat((i * 7) % 10) / 9
                    var path = Path()
                    path.move(to: CGPoint(x: x, y: y))
                    path.addLine(to: CGPoint(x: x + 2, y: y + 12))
                    context.stroke(path, with: .color(.gray.opacity(0.5)), lineWidth: 1)
                }
            }
        }
        .allowsHitTesting(false)
    }
}

// MARK: - 苦情預覽小窗（可觸發一則本地通知）
struct GuiltPreviewSheet: View {
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject var notificationService: NotificationService

    private let messages = NotificationService.guiltMessages

    var body: some View {
        NavigationStack {
            List {
                ForEach(Array(messages.enumerated()), id: \.offset) { _, m in
                    Button {
                        notificationService.scheduleGuilt(category: m.category)
                        dismiss()
                    } label: {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(categoryLabel(m.category))
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            Text(m.text)
                                .font(.body)
                                .foregroundStyle(.primary)
                        }
                        .padding(.vertical, 4)
                    }
                }
            }
            .navigationTitle("苦情語錄")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("關閉") { dismiss() }
                }
            }
        }
    }

    private func categoryLabel(_ c: String) -> String {
        switch c {
        case "eat": return "吃好"
        case "sleep": return "睡好"
        case "train": return "練好"
        default: return "通用"
        }
    }
}

#Preview {
    TodayView()
        .environmentObject(DailyRecordStore())
        .environmentObject(NotificationService.shared)
        .environmentObject(TrainingRecordStore())
}
