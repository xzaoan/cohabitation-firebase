import SwiftUI
import Charts

/// Detail screen for a single account: current balance, category and its own
/// balance history as a small line chart.
struct AccountDetailView: View {
    @EnvironmentObject private var store: AssetStore
    @Environment(\.dismiss) private var dismiss
    let account: AssetAccount

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                headerCard

                if !account.history.isEmpty {
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Balance History")
                            .font(.system(size: 17, weight: .semibold))
                            .foregroundStyle(Theme.primaryText)
                        historyChart
                            .frame(height: 200)
                    }
                    .padding(18)
                    .background(Theme.card, in: RoundedRectangle(cornerRadius: Theme.cardCornerRadius))
                }
            }
            .padding(Theme.screenPadding)
        }
        .background(Theme.background.ignoresSafeArea())
        .navigationTitle(account.name)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button(role: .destructive) {
                    store.delete(account)
                    dismiss()
                } label: {
                    Image(systemName: "trash")
                }
            }
        }
    }

    private var headerCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Circle().fill(account.category.color).frame(width: 12, height: 12)
                Text(account.category.title)
                    .font(.system(size: 15, weight: .medium))
                    .foregroundStyle(Theme.secondaryText)
            }
            Text((account.category.isLiability ? "– " : "$ ") + Money.plain(account.balance))
                .font(.system(size: 34, weight: .bold))
                .foregroundStyle(Theme.primaryText)
            Text(account.subtitle)
                .font(.system(size: 15))
                .foregroundStyle(Theme.secondaryText)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(18)
        .background(Theme.card, in: RoundedRectangle(cornerRadius: Theme.cardCornerRadius))
    }

    private var historyChart: some View {
        Chart(account.history) { point in
            LineMark(
                x: .value("Date", point.date),
                y: .value("Balance", point.value.doubleValue)
            )
            .interpolationMethod(.catmullRom)
            .foregroundStyle(account.category.color)
            .lineStyle(StrokeStyle(lineWidth: 2))

            AreaMark(
                x: .value("Date", point.date),
                y: .value("Balance", point.value.doubleValue)
            )
            .interpolationMethod(.catmullRom)
            .foregroundStyle(
                LinearGradient(colors: [account.category.color.opacity(0.3), .clear],
                               startPoint: .top, endPoint: .bottom)
            )
        }
        .chartXAxis {
            AxisMarks(values: .stride(by: .month, count: 4)) { _ in
                AxisGridLine()
                AxisValueLabel(format: .dateTime.year(.twoDigits).month(.twoDigits))
            }
        }
    }
}

#Preview {
    NavigationStack {
        AccountDetailView(account: AssetStore.sampleAccounts()[1])
            .environmentObject(AssetStore())
    }
}
