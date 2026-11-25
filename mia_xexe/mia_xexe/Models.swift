import Foundation

// Matches the data model sketch in SPEC.md section 5.
// Not yet wired to Firebase — plain structs for now.

struct UserProfile: Identifiable, Codable {
    var id: String
    var name: String
    var avatarURL: String?
    var fcmToken: String?
    var language: String
    var locationSharing: Bool
}

struct Couple: Codable {
    var memberIds: [String]
    var startDate: Date
    var currentStreak: Int
    var longestStreak: Int
    var freezesLeft: Int
    var lastCountedDay: String? // "yyyy-MM-dd" in Australia/Melbourne
    var dogName: String
}

struct Photo: Identifiable, Codable {
    var id: String
    var authorId: String
    var storagePath: String
    var caption: String?
    var createdAt: Date
    var dayKey: String // "yyyy-MM-dd" in Australia/Melbourne
    var reactions: [String: String] // userId -> emoji
}

enum MessageType: String, Codable {
    case text, photo, sticker
}

struct Message: Identifiable, Codable {
    var id: String
    var authorId: String
    var type: MessageType
    var text: String?
    var storagePath: String?
    var replyToPhotoId: String?
    var createdAt: Date
    var readAt: Date?
    var editedAt: Date?
    var deletedAt: Date?
}
