import SwiftUI

extension Color {
    static let miaPrimary = Color(red: 1.0, green: 0.435, blue: 0.647)    // #FF6FA5
    static let miaSoftPink = Color(red: 1.0, green: 0.839, blue: 0.898)   // #FFD6E5
    static let miaBackground = Color(red: 1.0, green: 0.961, blue: 0.973) // #FFF5F8
    static let miaText = Color(red: 0.290, green: 0.173, blue: 0.227)     // #4A2C3A
}

struct MiaCard<Content: View>: View {
    @ViewBuilder var content: Content

    var body: some View {
        content
            .padding(24)
            .background(
                RoundedRectangle(cornerRadius: 24)
                    .fill(Color.miaSoftPink)
            )
    }
}

struct PlaceholderScreen: View {
    let emoji: String
    let title: String
    let subtitle: String

    var body: some View {
        ZStack {
            Color.miaBackground.ignoresSafeArea()
            VStack(spacing: 16) {
                Text(emoji).font(.system(size: 56))
                Text(title)
                    .font(.system(size: 28, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.miaText)
                Text(subtitle)
                    .font(.system(size: 15, design: .rounded))
                    .foregroundStyle(Color.miaText.opacity(0.7))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 32)
            }
        }
    }
}
