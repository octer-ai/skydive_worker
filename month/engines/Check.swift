// Run from this folder with: swift Check.swift
// In-memory date arithmetic only. This does not open Calendar or EventKit.
import Foundation

let data = try Data(contentsOf: URL(fileURLWithPath: "worker.json"))
let cases = try JSONDecoder().decode([String: [String]].self, from: data)
var gregorian = Calendar(identifier: .gregorian)
gregorian.timeZone = TimeZone(secondsFromGMT: 0)!
let day = DateFormatter()
day.locale = Locale(identifier: "en_US_POSIX")
day.calendar = gregorian
day.timeZone = gregorian.timeZone
day.dateFormat = "yyyy-MM-dd"

for start in cases.keys.sorted() {
    let expected = cases[start]!
    let rule = Calendar.RecurrenceRule.monthly(
        calendar: gregorian,
        end: .afterOccurrences(expected.count),
        matchingPolicy: .strict,
        daysOfTheMonth: Array(28...Int(start.suffix(2))!),
        setPositions: [-1]
    )
    let actual = rule.recurrences(of: day.date(from: start)!).map { day.string(from: $0) }
    print(start, actual == expected ? "OK" : "DIFF", actual.joined(separator: " "))
}
