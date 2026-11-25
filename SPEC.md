# miaxexe: Product Spec and Build Plan

## 0. Instructions for Claude Code
- The developer has basic data science coding experience and has never built an app. Explain each step in plain language.
- Build one milestone at a time. Stop after each one and wait until it is tested on a real iPhone.
- List every manual step (Xcode, Apple Developer, Firebase console) as a numbered checklist.
- Check current Apple and Firebase docs before using their APIs.
- Commit to git after each working milestone. Never commit secrets.

## 1. Overview
A private iOS app for exactly two people: Quan and his girlfriend. Daily photos, chat, streaks, a virtual dog and a shared map.
- App name: **miaxexe**
- Platform: iPhone only. Development on a Mac.
- Priority: ship a usable version as soon as possible. No hard deadline.
- Languages: English (follow phone setting, with in-app override).

## 2. Tech stack
- SwiftUI app, WidgetKit home screen widget
- Firebase: Authentication (Sign in with Apple), Firestore, Cloud Storage, Cloud Functions, Cloud Messaging (APNs)
- MapKit and Core Location
- Firebase Blaze plan is required for Cloud Storage. Set a budget alert (for example US$5).
- Paid Apple Developer account (about US$99 per year) for push notifications and TestFlight.

## 3. Design
- Theme: pink, cute, rounded corners, soft animations
- Suggested palette: primary #FF6FA5, soft pink #FFD6E5, background #FFF5F8, text #4A2C3A
- Light mode only in v1
- Tabs: Home, Chat, Map, Dog, Us (settings and dates)

## 4. Features

### 4.1 Account and pairing
- Sign in with Apple
- Allow list of two accounts, enforced in Firebase security rules, not only in the app
- Each user sets a display name and avatar

### 4.2 Daily photos
- Take with camera or upload from gallery. **Both count for the streak.**
- Unlimited photos per day
- Caption, emoji reactions, reply (reply opens in chat with the photo quoted)
- Compress before upload (long edge about 1600 px) and strip location metadata
- History kept forever, with a calendar view
- No need to post before seeing the other person's photo

### 4.3 Home screen widget
- Shows the partner's latest photo, caption and time
- Small and large sizes
- Tap opens that photo
- iOS limits widget refresh timing. Update as promptly as current APIs allow.

### 4.4 Chat
- Text, photos, stickers
- Read receipts and typing indicator
- Edit and delete own messages
- Works offline and sends when reconnected

### 4.5 Streaks
- A day counts when **both** post at least one photo
- Day runs midnight to midnight, Australia/Melbourne time (handle daylight saving)
- 2 freezes per calendar month, used automatically on a missed day
- Show current streak and longest streak
- Calculate on the server, not on the phone

### 4.6 Notifications
- New photo, new message, "I miss u"
- 8pm Melbourne reminder to anyone who has not posted
- Daily photo prompt (example: "show me your lunch")
- Anniversary reminder: 1 day before and on the day
- Show content in notifications
- Each type can be turned off

### 4.7 "I miss u" button
- Large heart button on Home
- Sends a push; receiver sees a heart animation with haptics when the app opens
- Short cooldown (10 seconds) and a daily counter

### 4.8 Days together and anniversaries
- Start date: **14 October 2026**, counted as day 1
- Milestones at 1, 2, 3, 6 and 12 months, then every year on 14 October
  - 14/11/2026 (1 month)
  - 14/12/2026 (2 months, first upcoming)
  - 14/01/2027 (3 months)
  - 14/04/2027 (6 months)
  - 14/10/2027 (1 year)
  - 14/10 each year after
- Home shows days together and a countdown to the next milestone
- Confetti on the day

### 4.9 Virtual dog
- Shared corgi. Both can rename it (default name: Mochi).
- Happy when both posted today, waiting when one posted, sad after a missed day. It never dies.
- Grows in stages by longest streak: puppy (0), young (14 days), adult (60 days)
- Tap to pet. Accessories unlock at 7, 30 and 100 day streaks.
- Start with simple placeholder art, swappable later

### 4.10 Shared map
- Target: **live location at all times**, shown as two avatars with distance apart and "last updated"
- Needs "Always" location permission from both users, with a clear explanation screen
- Use battery-friendly updates (significant changes in background, frequent only while the map is open)
- A Pause sharing switch, visible to both
- Store only the latest location, no history
- **Fallback:** if background updates are unreliable or drain battery, update only when the app is open

### 4.11 Not in v1
Video, voice notes, couple questions, mood status, bucket list, love letters, GIFs, end-to-end encryption.

## 5. Data model (starting point)
- `users/{uid}`: name, avatar, fcmToken, language, notification settings, lastLocation, locationSharing
- `couple/main`: memberIds, startDate, currentStreak, longestStreak, freezesLeft, lastCountedDay, dog
- `photos/{id}`: authorId, storagePath, caption, createdAt, dayKey, reactions
- `messages/{id}`: authorId, type, text, storagePath, replyToPhotoId, createdAt, readAt, editedAt, deletedAt

## 6. Security
- Only the two allowed accounts can read or write any data or file
- Test security rules before storing real photos
- Use HTTPS only (Firebase default)

## 7. Milestones
1. **Setup:** Xcode project, git, Firebase, run an empty pink app on both iPhones
2. **Login:** Sign in with Apple, allow list, security rules
3. **Photos:** camera, gallery, feed, captions, reactions
4. **Notifications:** push for new photo and "I miss u"
5. **Widget:** partner's latest photo
6. **TestFlight:** install for daily use (builds expire after 90 days, so re-upload)
7. **Chat**
8. **Streaks, reminders, days together, countdown**
9. **Virtual dog**
10. **Shared map**
11. **Polish:** calendar view, Vietnamese, animations, app icon

Milestones 1 to 6 are the first usable version.

## 8. Done means
- Each feature works between two real iPhones
- A photo from one phone notifies the other and appears in the widget
- A third account cannot access anything
- Streak logic has unit tests for midnight, daylight saving and freezes
