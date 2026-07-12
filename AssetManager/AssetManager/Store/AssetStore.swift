import SwiftUI
import Combine

/// A slice of net assets for one category, used by the distribution chart.
struct CategoryShare: Identifiable {
    var id: AssetCategory { category }
    let category: AssetCategory
    let total: Decimal          // signed magnitude used for the bar size
    let fraction: Double        // 0...1 share of the whole
}

/// One aggregated month-end net-asset value for the trend chart.
struct TrendPoint: Identifiable, Equatable {
    let id = UUID()
    let date: Date
    let value: Decimal
}

/// The single source of truth for the app. Owns the accounts and derives every
/// figure the UI needs (net total, category shares, trend series).
@MainActor
final class AssetStore: ObservableObject {
    @Published var accounts: [AssetAccount]
    @Published var isBalanceHidden = false

    init(accounts: [AssetAccount] = AssetStore.sampleAccounts()) {
        self.accounts = accounts
    }

    // MARK: Derived values

    /// Net assets = every asset minus every liability.
    var netAssets: Decimal {
        accounts.reduce(0) { $0 + $1.signedBalance }
    }

    /// Accounts sorted the way the reference home screen lists them: by
    /// category order, then largest balance first.
    var orderedAccounts: [AssetAccount] {
        accounts.sorted { lhs, rhs in
            if lhs.category != rhs.category {
                return categoryIndex(lhs.category) < categoryIndex(rhs.category)
            }
            return lhs.balance > rhs.balance
        }
    }

    /// One share per category that has accounts, sized by absolute total so the
    /// blocks are always visible even for liabilities.
    var categoryShares: [CategoryShare] {
        var totals: [AssetCategory: Decimal] = [:]
        for account in accounts {
            totals[account.category, default: 0] += account.balance
        }
        let grand = totals.values.reduce(0, +)
        guard grand > 0 else { return [] }

        return AssetCategory.allCases.compactMap { category in
            guard let total = totals[category], total > 0 else { return nil }
            return CategoryShare(
                category: category,
                total: total,
                fraction: total.doubleValue / grand.doubleValue
            )
        }
    }

    /// Net assets aggregated by month across every account.
    var trend: [TrendPoint] {
        var buckets: [Date: Decimal] = [:]
        let calendar = Calendar.current

        for account in accounts {
            let sign: Decimal = account.category.isLiability ? -1 : 1
            for point in account.history {
                let month = calendar.dateInterval(of: .month, for: point.date)?.start ?? point.date
                buckets[month, default: 0] += sign * point.value
            }
        }
        return buckets
            .map { TrendPoint(date: $0.key, value: $0.value) }
            .sorted { $0.date < $1.date }
    }

    var trendRangeText: String {
        guard let first = trend.first?.date, let last = trend.last?.date else { return "" }
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy/MM/dd"
        return "\(formatter.string(from: first)) – \(formatter.string(from: last))"
    }

    // MARK: Mutations

    func add(_ account: AssetAccount) {
        var account = account
        if account.history.isEmpty {
            account.history = [BalancePoint(date: account.updatedDate, value: account.balance)]
        }
        accounts.append(account)
    }

    func delete(_ account: AssetAccount) {
        accounts.removeAll { $0.id == account.id }
    }

    private func categoryIndex(_ category: AssetCategory) -> Int {
        AssetCategory.allCases.firstIndex(of: category) ?? 0
    }
}
