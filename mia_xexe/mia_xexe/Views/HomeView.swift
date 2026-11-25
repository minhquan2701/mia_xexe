import SwiftUI
import UIKit

struct HomeView: View {
    @State private var isPulsing = false
    @State private var showCamera = false
    @State private var showNoCameraAlert = false
    @State private var capturedImage: UIImage?
    @State private var showSendPlaceholder = false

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

                if let capturedImage {
                    Image(uiImage: capturedImage)
                        .resizable()
                        .scaledToFill()
                        .frame(width: 220, height: 220)
                        .clipShape(RoundedRectangle(cornerRadius: 20))
                        .overlay(
                            RoundedRectangle(cornerRadius: 20)
                                .stroke(Color.miaPrimary, lineWidth: 3)
                        )

                    HStack(spacing: 12) {
                        Button {
                            self.capturedImage = nil
                        } label: {
                            Text("Retake")
                                .font(.system(size: 15, weight: .semibold, design: .rounded))
                                .foregroundStyle(Color.miaText)
                                .padding(.horizontal, 20)
                                .padding(.vertical, 10)
                                .background(Color.white)
                                .clipShape(Capsule())
                        }

                        Button {
                            showSendPlaceholder = true
                        } label: {
                            Text("Send 💌")
                                .font(.system(size: 15, weight: .semibold, design: .rounded))
                                .foregroundStyle(.white)
                                .padding(.horizontal, 20)
                                .padding(.vertical, 10)
                                .background(Color.miaPrimary)
                                .clipShape(Capsule())
                        }
                    }
                } else {
                    Button {
                        if UIImagePickerController.isSourceTypeAvailable(.camera) {
                            showCamera = true
                        } else {
                            showNoCameraAlert = true
                        }
                    } label: {
                        HStack(spacing: 8) {
                            Image(systemName: "camera.fill")
                            Text("Take a photo")
                        }
                        .font(.system(size: 17, weight: .semibold, design: .rounded))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 24)
                        .padding(.vertical, 14)
                        .background(Color.miaPrimary)
                        .clipShape(Capsule())
                    }
                }
            }
            .padding(32)
            .background(
                RoundedRectangle(cornerRadius: 24)
                    .fill(Color.miaSoftPink)
            )
            .padding()
        }
        .onAppear { isPulsing = true }
        .fullScreenCover(isPresented: $showCamera) {
            CameraPicker { image in
                capturedImage = image
            }
            .ignoresSafeArea()
        }
        .alert("No camera here", isPresented: $showNoCameraAlert) {
            Button("OK", role: .cancel) {}
        } message: {
            Text("The Simulator doesn't have a camera. Try this on a real iPhone.")
        }
        .alert("Not connected yet", isPresented: $showSendPlaceholder) {
            Button("OK", role: .cancel) {}
        } message: {
            Text("Sending to your partner needs accounts and Firebase set up first — that's the next milestone. For now this just saves the photo on your screen.")
        }
    }
}

#Preview {
    HomeView()
}
