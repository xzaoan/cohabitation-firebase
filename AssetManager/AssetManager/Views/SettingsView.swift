import SwiftUI

/// Lightweight settings sheet reached from the gear icon on the home screen.
struct SettingsView: View {
    @EnvironmentObject private var store: AssetStore
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            Form {
                Section("Display") {
                    Toggle("Hide balances", isOn: $store.isBalanceHidden)
                }
                Section("Summary") {
                    LabeledContent("Accounts", value: "\(store.accounts.count)")
                    LabeledContent("Net assets", value: Money.total(store.netAssets))
                }
                Section {
                    Text("Asset Manager keeps a simple picture of what you own and owe, with distribution and goal-planning tools.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }
}

#Preview {
    SettingsView().environmentObject(AssetStore())
}
