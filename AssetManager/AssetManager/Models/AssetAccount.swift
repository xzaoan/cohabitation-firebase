import Foundation

/// A single asset (or liability) account owned by the user.
///
/// `balance` is stored as a positive magnitude; whether it adds to or subtracts
/// from net assets is decided by the category. Each account keeps a short
/// history of month-end balances so the app can draw a trend line.
struct AssetAccount: Identifiable, Codable, Equatable {
    var id: UUID = UUID()
    var name: String
    var subtitle: String
    var category: AssetCategory
    var balance: Decimal
    var updatedDate: Date
    var history: [BalancePoint] = []

    /// Signed contribution to net assets.
    var signedBalance: Decimal {
        category.isLiability ? -balance : balance
    }
}

/// A month-end balance sample used to build the trend chart.
struct BalancePoint: Identifiable, Codable, Equatable {
    var id: UUID = UUID()
    var date: Date
    var value: Decimal
}
