import SwiftUI

struct HomeView: View {
    @State private var isPulsing = false

    var body: some View {
        ZStack {
            Color.miaBackground.ignoresSafeArea()

            VStack(spacing: 16) {
                Text("💗")
                    .font(.system(size: 64))
                    .scaleEffect(isPulsing ? 1.1 : 1.0)
                    .animation(.easeInOut(duration: 1.2).repeatForever(autoreverses: true), value: isPulsing)

                Text("miaxexe")
                    .font(.system(size: 36, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.miaText)

                Text("Setup is working!")
                    .font(.system(size: 16, design: .rounded))
                    .foregroundStyle(Color.miaText.opacity(0.7))
            }
            .padding(32)
            .background(
                RoundedRectangle(cornerRadius: 24)
                    .fill(Color.miaSoftPink)
            )
            .padding()
        }
        .onAppear { isPulsing = true }
    }
}

#Preview {
    HomeView()
}
