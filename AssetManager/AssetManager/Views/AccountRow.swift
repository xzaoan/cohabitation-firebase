import SwiftUI

/// A single account card in the home list: coloured category tab on the left,
/// name and hint, then the balance and last-updated date on the right.
struct AccountRow: View {
    let account: AssetAccount
    var hidden: Bool = false

    var body: some View {
        HStack(spacing: 0) {
            // Coloured category tab.
            account.category.color
                .frame(width: 8)

            HStack(alignment: .center) {
                VStack(alignment: .leading, spacing: 6) {
                    Text(account.name)
                        .font(.system(size: 19, weight: .semibold))
                        .foregroundStyle(Theme.primaryText)
                    Text(account.subtitle)
                        .font(.system(size: 14))
                        .foregroundStyle(Theme.secondaryText)
                    Image(systemName: "ellipsis")
                        .font(.system(size: 13, weight: .bold))
                        .foregroundStyle(Theme.secondaryText.opacity(0.6))
                        .padding(.top, 2)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 6) {
                    balanceLabel
                    Text("updated on \(updatedText)")
                        .font(.system(size: 12))
                        .foregroundStyle(Theme.secondaryText)
                }
            }
            .padding(.horizontal, 18)
            .padding(.vertical, 18)
        }
        .background(Theme.card)
        .clipShape(RoundedRectangle(cornerRadius: Theme.cardCornerRadius))
    }

    private var balanceLabel: some View {
        HStack(spacing: 4) {
            if account.category.isLiability {
                Image(systemName: "minus.circle.fill")
                    .font(.system(size: 15))
                    .foregroundStyle(Theme.primaryText)
            } else {
                Text("$")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Theme.primaryText)
                    .baselineOffset(6)
            }
            Text(hidden ? "••••••" : Money.plain(account.balance))
                .font(.system(size: 24, weight: .bold))
                .foregroundStyle(Theme.primaryText)
        }
    }

    private var updatedText: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMM d"
        return formatter.string(from: account.updatedDate)
    }
}

#Preview {
    VStack {
        AccountRow(account: AssetStore.sampleAccounts()[0])
        AccountRow(account: AssetStore.sampleAccounts()[4])
    }
    .padding()
    .background(Theme.background)
}
