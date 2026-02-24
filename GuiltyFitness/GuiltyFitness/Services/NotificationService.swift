//
//  NotificationService.swift
//  GuiltyFitness
//

import UserNotifications
import SwiftUI

final class NotificationService: NSObject, ObservableObject {
    static let shared = NotificationService()

    private let center = UNUserNotificationCenter.current()

    /// 苦情語錄 - 林黛玉式
    static let guiltMessages: [(category: String, text: String)] = [
        ("eat", "冰箱裡的青菜在問：今天輪到我了嗎……"),
        ("eat", "你的胃在群組裡已讀不回三天了。"),
        ("sleep", "手機說它想睡了，你呢？"),
        ("sleep", "床鋪空等了你兩小時……"),
        ("train", "啞鈴說它很想念你手心的溫度……"),
        ("train", "瑜珈墊問：我們還是朋友嗎？"),
        ("train", "跑步機上的灰塵，都是想你的形狀。"),
        ("general", "我又不會怪你……只是有點難過而已。"),
        ("general", "沒關係，你忙你的，我一個人也可以……"),
    ]

    override init() {
        super.init()
        center.delegate = self
    }

    func requestAuthorization() {
        center.requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in }
    }

    func scheduleDefaultReminders() {
        cancelAll()

        // 早上提醒 - 吃好
        schedule(
            id: "reminder_eat_morning",
            title: "吃好",
            body: NotificationService.guiltMessages.first { $0.category == "eat" }?.text ?? "記得好好吃飯……",
            hour: 8,
            minute: 0
        )
        // 晚上提醒 - 睡好、練好
        schedule(
            id: "reminder_evening",
            title: "睡好・練好",
            body: "今天……有好好照顧自己嗎？",
            hour: 21,
            minute: 0
        )
    }

    func schedule(id: String, title: String, body: String, hour: Int, minute: Int) {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default

        var date = DateComponents()
        date.hour = hour
        date.minute = minute
        let trigger = UNCalendarNotificationTrigger(dateMatching: date, repeats: true)
        let request = UNNotificationRequest(identifier: id, content: content, trigger: trigger)
        center.add(request)
    }

    func scheduleGuilt(category: String) {
        let options = Self.guiltMessages.filter { $0.category == category || $0.category == "general" }
        let msg = options.randomElement() ?? options.first
        guard let text = msg?.text else { return }

        let content = UNMutableNotificationContent()
        content.title = "苦情提醒"
        content.body = text
        content.sound = .default

        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false)
        let request = UNNotificationRequest(identifier: "guilt_\(UUID().uuidString)", content: content, trigger: trigger)
        center.add(request)
    }

    func cancelAll() {
        center.removeAllPendingNotificationRequests()
    }
}

extension NotificationService: UNUserNotificationCenterDelegate {
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner, .sound, .badge]
    }
}
