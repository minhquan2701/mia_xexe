import SwiftUI
import UIKit

struct HomeView: View {
    @StateObject private var camera = CameraModel()
    @State private var showSendPlaceholder = false

    var body: some View {
        ZStack {
            Color.miaBackground.ignoresSafeArea()

            VStack(spacing: 16) {
                Text("miaxexe")
                    .font(.system(size: 28, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.miaText)

                cameraArea
                    .frame(height: 440)
                    .clipShape(RoundedRectangle(cornerRadius: 24))
                    .overlay(
                        RoundedRectangle(cornerRadius: 24)
                            .stroke(Color.miaPrimary, lineWidth: 3)
                    )

                if camera.capturedImage != nil {
                    HStack(spacing: 12) {
                        Button {
                            camera.retake()
                        } label: {
                            Text("Retake")
                                .font(.system(size: 15, weight: .semibold, design: .rounded))
                                .foregroundStyle(Color.miaText)
                                .padding(.horizontal, 20)
                                .padding(.vertical, 10)
                                .background(Color.miaSoftPink)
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
                } else if camera.permissionState == .authorized {
                    Button {
                        camera.capturePhoto()
                    } label: {
                        Circle()
                            .fill(.white)
                            .frame(width: 70, height: 70)
                            .overlay(Circle().stroke(Color.miaPrimary, lineWidth: 4))
                    }
                }
            }
            .padding()
        }
        .onAppear { camera.start() }
        .onDisappear { camera.stop() }
        .alert("Not connected yet", isPresented: $showSendPlaceholder) {
            Button("OK", role: .cancel) {}
        } message: {
            Text("Sending to your partner needs accounts and Firebase set up first — that's the next milestone. For now this just saves the photo on your screen.")
        }
    }

    @ViewBuilder
    private var cameraArea: some View {
        if let image = camera.capturedImage {
            Image(uiImage: image)
                .resizable()
                .scaledToFill()
        } else {
            switch camera.permissionState {
            case .authorized:
                CameraPreviewView(session: camera.session)
            case .denied:
                permissionMessage(
                    icon: "camera.fill",
                    text: "Camera access is off. Enable it in Settings to take photos."
                )
            case .unavailable:
                permissionMessage(
                    icon: "camera.fill",
                    text: "No camera here. The Simulator doesn't have one — try this on a real iPhone."
                )
            case .unknown:
                permissionMessage(icon: "camera.fill", text: "Starting camera…")
            }
        }
    }

    private func permissionMessage(icon: String, text: String) -> some View {
        ZStack {
            Color.miaSoftPink
            VStack(spacing: 12) {
                Image(systemName: icon)
                    .font(.system(size: 36))
                    .foregroundStyle(Color.miaPrimary)
                Text(text)
                    .font(.system(size: 15, design: .rounded))
                    .foregroundStyle(Color.miaText.opacity(0.8))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 32)
            }
        }
    }
}

#Preview {
    HomeView()
}
