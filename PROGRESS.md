# miaxexe — Progress

## Done
- Reviewed SPEC.md, checked Mac setup (macOS 15.7.3, Xcode 16.3 — both current)
- Created a dedicated git repo for this project (separate from unrelated repos on this Mac), pushed to https://github.com/phanminhquannguyen/mia_xexe
- Created Xcode project `mia_xexe` (SwiftUI, iOS-only, project folder moved to `~/Desktop/For Mia`)
- Fixed project settings: restricted to iPhone only (removed accidental macOS/visionOS multiplatform targets Xcode added by default), lowered deployment target to iOS 17.0
- Built the 5-tab skeleton with the pink theme: Home, Chat, Map, Dog, Us (Chat/Map/Dog/Us are placeholders for now)
- Added `Theme.swift` (color palette + reusable placeholder screen) and `Models.swift` (plain Swift structs matching SPEC.md section 5 — not wired to Firebase yet)
- Downloading the iOS 18.4 Simulator runtime (Xcode 16.3's bundled SDK needs it; only 17.5 was installed) so `Cmd+R` will work in Xcode
- Added camera capture to the Home tab: a "Take a photo" button opens the iPhone camera, shows a preview with Retake/Send, and the camera usage permission string is wired into the project settings. Verified it compiles with `xcodebuild`. Camera doesn't work on the Simulator (no hardware camera) — the button shows a friendly alert there and needs a real iPhone to actually test taking a photo. The "Send" button currently just shows a placeholder message, since there's no partner account or Firebase yet to send to.

## Next — needs you
- Once the simulator runtime finishes downloading: open Xcode, pick an iPhone simulator from the device dropdown, hit Run, confirm you see the 5 tabs with the pink Home screen
- Try "Take a photo" on a real iPhone (not the Simulator) to confirm the camera opens and takes a photo
- After that's confirmed: create the Firebase project (needs your Google login + accepting a few console prompts) — this is the next thing I can't do for you. That unlocks real sending to your partner.

## Notes / decisions
- Using temporary Firebase email login instead of Sign in with Apple until the paid Apple Developer Program ($99/yr) is purchased. Must switch before Milestone 4 (push notifications need the paid account regardless).
- Testing only on Quan's iPhone for now; girlfriend's iPhone comes in later (TestFlight, Milestone 6) to avoid weekly reinstalls on a free Apple account.
- No CocoaPods — using Swift Package Manager for Firebase.
