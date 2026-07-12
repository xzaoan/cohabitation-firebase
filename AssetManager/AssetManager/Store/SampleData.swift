import Foundation

extension AssetStore {

    /// Builds a set of demo accounts with 18 months of month-end history so the
    /// home screen, distribution chart and trend chart all have data to show.
    static func sampleAccounts(referenceDate: Date = Date()) -> [AssetAccount] {
        let calendar = Calendar.current

        func date(monthsAgo: Int) -> Date {
            calendar.date(byAdding: .month, value: -monthsAgo, to: referenceDate) ?? referenceDate
        }

        // A gently rising history ending at `current`, with a little noise so
        // the trend line has some shape instead of a straight ramp.
        func history(current: Decimal, monthlyDrift: Double, noise: [Double]) -> [BalancePoint] {
            let months = 18
            var points: [BalancePoint] = []
            for offset in stride(from: months - 1, through: 0, by: -1) {
                let stepsBack = Double(offset)
                let base = current.doubleValue - monthlyDrift * stepsBack
                let jitter = noise[(months - 1 - offset) % noise.count]
                let value = max(0, base * (1 + jitter))
                points.append(
                    BalancePoint(
                        date: date(monthsAgo: offset),
                        value: Decimal(value.rounded())
                    )
                )
            }
            return points
        }

        return [
            AssetAccount(
                name: "Liquidity",
                subtitle: "Salary / Paypal",
                category: .liquidity,
                balance: 262_000,
                updatedDate: date(monthsAgo: 0),
                history: history(current: 262_000, monthlyDrift: 4_500,
                                 noise: [0.01, -0.02, 0.03, -0.01, 0.02, -0.03])
            ),
            AssetAccount(
                name: "Investment",
                subtitle: "MSFT / Fund",
                category: .investment,
                balance: 218_800,
                updatedDate: date(monthsAgo: 0),
                history: history(current: 218_800, monthlyDrift: 6_200,
                                 noise: [0.05, -0.06, 0.08, -0.04, 0.09, -0.07])
            ),
            AssetAccount(
                name: "Property",
                subtitle: "House / Car",
                category: .property,
                balance: 1_950_000,
                updatedDate: date(monthsAgo: 1),
                history: history(current: 1_950_000, monthlyDrift: 8_000,
                                 noise: [0.005, -0.004, 0.006, -0.003, 0.004, -0.005])
            ),
            AssetAccount(
                name: "Receivable",
                subtitle: "Lending",
                category: .receivable,
                balance: 9_700,
                updatedDate: date(monthsAgo: 0),
                history: history(current: 9_700, monthlyDrift: 200,
                                 noise: [0.02, -0.01, 0.03, -0.02, 0.01, -0.03])
            ),
            AssetAccount(
                name: "Credit Card",
                subtitle: "Credit Card / Loan",
                category: .liability,
                balance: 118_500,
                updatedDate: date(monthsAgo: 0),
                history: history(current: 118_500, monthlyDrift: -1_500,
                                 noise: [0.03, -0.05, 0.04, -0.02, 0.06, -0.03])
            )
        ]
    }
}
