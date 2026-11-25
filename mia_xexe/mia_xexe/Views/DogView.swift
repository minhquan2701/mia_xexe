import SwiftUI

struct DogView: View {
    var body: some View {
        PlaceholderScreen(
            emoji: "🐶",
            title: "Mochi",
            subtitle: "Your shared virtual corgi will live here. Coming in Milestone 9."
        )
    }
}

#Preview {
    DogView()
}
