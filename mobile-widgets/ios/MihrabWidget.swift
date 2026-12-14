import WidgetKit
import SwiftUI

struct PrayerEntry: TimelineEntry {
    let date: Date
    let nextPrayer: String
    let arabicName: String
    let adhanTime: Date
    let city: String
    let completedToday: Int
}

struct MihrabTimelineProvider: TimelineProvider {
    func placeholder(in context: Context) -> PrayerEntry {
        PrayerEntry(
            date: Date(),
            nextPrayer: "Maghrib",
            arabicName: "المغرب",
            adhanTime: Date().addingTimeInterval(3600),
            city: "Makkah",
            completedToday: 3
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) {
        completion(placeholder(in: context))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        let entry = loadFromAppGroup() ?? placeholder(in: context)
        let nextRefresh = Calendar.current.date(byAdding: .minute, value: 15, to: Date()) ?? Date()
        completion(Timeline(entries: [entry], policy: .after(nextRefresh)))
    }

    private func loadFromAppGroup() -> PrayerEntry? {
        guard let defaults = UserDefaults(suiteName: "group.app.mihrab.prayerwidget"),
              let nextPrayer = defaults.string(forKey: "nextPrayer"),
              let arabicName = defaults.string(forKey: "arabicName"),
              let city = defaults.string(forKey: "city") else {
            return nil
        }
        let timestamp = defaults.double(forKey: "adhanTimestamp")
        let completed = defaults.integer(forKey: "completedToday")
        return PrayerEntry(
            date: Date(),
            nextPrayer: nextPrayer,
            arabicName: arabicName,
            adhanTime: Date(timeIntervalSince1970: timestamp),
            city: city,
            completedToday: completed
        )
    }
}

struct MihrabWidgetView: View {
    var entry: PrayerEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(entry.city)
                .font(.caption2)
                .foregroundStyle(.secondary)
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(entry.nextPrayer)
                    .font(.title2.bold())
                    .foregroundStyle(.white)
                Text(entry.arabicName)
                    .font(.headline)
                    .foregroundStyle(Color(red: 0.83, green: 0.69, blue: 0.22))
            }
            Text(entry.adhanTime, style: .timer)
                .font(.system(.title3, design: .monospaced).weight(.semibold))
                .foregroundStyle(Color(red: 0.96, green: 0.88, blue: 0.64))
            Spacer(minLength: 4)
            Text("Logged \(entry.completedToday)/5 today")
                .font(.caption2)
                .foregroundStyle(Color(red: 0.2, green: 0.83, blue: 0.6))
        }
        .padding()
        .containerBackground(for: .widget) {
            Color(red: 0.04, green: 0.07, blue: 0.13)
        }
    }
}
