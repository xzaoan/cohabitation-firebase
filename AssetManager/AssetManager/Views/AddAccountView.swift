import SwiftUI

/// Form for creating a new asset account. Presented as a sheet from the home
/// screen's `+` button.
struct AddAccountView: View {
    @EnvironmentObject private var store: AssetStore
    @Environment(\.dismiss) private var dismiss

    @State private var name = ""
    @State private var subtitle = ""
    @State private var category: AssetCategory = .liquidity
    @State private var amountText = ""

    private var amount: Decimal? {
        Decimal(string: amountText.filter { $0.isNumber || $0 == "." })
    }

    private var canSave: Bool {
        !name.trimmingCharacters(in: .whitespaces).isEmpty && (amount ?? 0) > 0
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Account") {
                    TextField("Name (e.g. Savings)", text: $name)
                    TextField("Note (e.g. Bank / Paypal)", text: $subtitle)
                }

                Section("Type") {
                    Picker("Category", selection: $category) {
                        ForEach(AssetCategory.allCases) { category in
                            Label(category.title, systemImage: category.systemImage)
                                .tag(category)
                        }
                    }
                    .pickerStyle(.navigationLink)

                    HStack {
                        Circle()
                            .fill(category.color)
                            .frame(width: 14, height: 14)
                        Text(category.isLiability ? "Counts against net assets" : "Adds to net assets")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }

                Section("Balance") {
                    HStack {
                        Text(category.isLiability ? "–" : "$")
                            .foregroundStyle(.secondary)
                        TextField("0", text: $amountText)
                            .keyboardType(.decimalPad)
                    }
                }
            }
            .navigationTitle("New Account")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { save() }
                        .disabled(!canSave)
                }
            }
        }
    }

    private func save() {
        guard let amount, canSave else { return }
        let account = AssetAccount(
            name: name.trimmingCharacters(in: .whitespaces),
            subtitle: subtitle.isEmpty ? category.hint : subtitle,
            category: category,
            balance: amount,
            updatedDate: Date()
        )
        store.add(account)
        dismiss()
    }
}

#Preview {
    AddAccountView().environmentObject(AssetStore())
}
