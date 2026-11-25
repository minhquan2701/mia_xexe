//
//  ContentView.swift
//  mia_xexe
//
//  Created by Quan Nguyen on 25/11/2026.
//

import SwiftUI

struct ContentView: View {
    var body: some View {
        TabView {
            HomeView()
                .tabItem { Label("Home", systemImage: "house.fill") }
            ChatView()
                .tabItem { Label("Chat", systemImage: "message.fill") }
            MapView()
                .tabItem { Label("Map", systemImage: "map.fill") }
            DogView()
                .tabItem { Label("Dog", systemImage: "pawprint.fill") }
            UsView()
                .tabItem { Label("Us", systemImage: "heart.fill") }
        }
        .tint(Color.miaPrimary)
    }
}

#Preview {
    ContentView()
}
