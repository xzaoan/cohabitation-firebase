import SwiftUI

@main
struct AssetManagerApp: App {
    @StateObject private var store = AssetStore()

    var body: some Scene {
        WindowGroup {
            HomeView()
                .environmentObject(store)
                .preferredColorScheme(.light)
        }
    }
}
