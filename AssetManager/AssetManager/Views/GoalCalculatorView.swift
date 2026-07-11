import SwiftUI
import Charts

/// One projected month in the goal simulation.
private struct ProjectionPoint: Identifiable {
    let id = UUID()
    let month: Int
    let value: Double
}

/// "Goal Planner" — lets the user set a target and simulates how their assets
/// grow from a starting amount with a monthly contribution and an expected
/// annual return, plotting the projected path against the target line.
struct GoalCalculatorView: View {
    @EnvironmentObject private var store: AssetStore

    @State private var startingAmount: Double = 0
    @State private var monthlyContribution: Double = 20_000
    @State private var annualReturn: Double = 6         // percent
    @State private var years: Double = 10
    @State private var target: Double = 5_000_000
    @State private var didPrefill = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                header
                chart
                verdict
                inputs
            }
            .padding(Theme.screenPadding)
        }
        .background(Theme.background.ignoresSafeArea())
        .navigationTitle("Goal Planner")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear {
            guard !didPrefill else { return }
            startingAmount = store.netAssets.doubleValue
            didPrefill = true
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Goal Projection")
                .font(.system(size: 26, weight: .bold))
                .foregroundStyle(Theme.primaryText)
            Text("Estimate how your net assets could grow toward a target.")
                .font(.system(size: 15))
                .foregroundStyle(Theme.secondaryText)
        }
    }

    // MARK: Projection maths

    /// Compound monthly: each month applies the monthly rate then adds the
    /// contribution. Returns one point per month over the horizon.
    private var projection: [ProjectionPoint] {
        let totalMonths = max(1, Int(years * 12))
        let monthlyRate = annualReturn / 100 / 12
        var value = startingAmount
        var points: [ProjectionPoint] = [ProjectionPoint(month: 0, value: value)]
        for month in 1...totalMonths {
            value = value * (1 + monthlyRate) + monthlyContribution
            points.append(ProjectionPoint(month: month, value: value))
        }
        return points
    }

    private var finalValue: Double { projection.last?.value ?? 0 }

    /// The first month the projection meets or exceeds the target, if any.
    private var monthTargetReached: Int? {
        projection.first(where: { $0.value >= target })?.month
    }

    // MARK: Chart

    private var chart: some View {
        Chart {
            ForEach(projection) { point in
                AreaMark(
                    x: .value("Month", point.month),
                    y: .value("Value", point.value)
                )
                .interpolationMethod(.catmullRom)
                .foregroundStyle(
                    LinearGradient(
                        colors: [Theme.accent.opacity(0.35), Theme.accent.opacity(0.02)],
                        startPoint: .top, endPoint: .bottom
                    )
                )

                LineMark(
                    x: .value("Month", point.month),
                    y: .value("Value", point.value)
                )
                .interpolationMethod(.catmullRom)
                .foregroundStyle(Theme.primaryText)
                .lineStyle(StrokeStyle(lineWidth: 2))
            }

            RuleMark(y: .value("Target", target))
                .foregroundStyle(AssetCategory.investment.color)
                .lineStyle(StrokeStyle(lineWidth: 1.5, dash: [6, 4]))
                .annotation(position: .top, alignment: .leading) {
                    Text("Target " + Money.total(Decimal(target)))
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(AssetCategory.investment.color)
                }

            if let reached = monthTargetReached {
                PointMark(
                    x: .value("Month", reached),
                    y: .value("Value", target)
                )
                .foregroundStyle(AssetCategory.property.color)
                .symbolSize(90)
            }
        }
        .chartXAxis {
            AxisMarks(values: .stride(by: 12)) { value in
                AxisGridLine()
                if let month = value.as(Int.self) {
                    AxisValueLabel { Text("Y\(month / 12)") }
                }
            }
        }
        .chartYAxis {
            AxisMarks(position: .leading) { value in
                AxisGridLine()
                AxisValueLabel {
                    if let v = value.as(Double.self) {
                        Text(compact(v))
                    }
                }
            }
        }
        .frame(height: 260)
    }

    // MARK: Verdict

    private var verdict: some View {
        let reached = monthTargetReached
        let hit = reached != nil
        return VStack(alignment: .leading, spacing: 6) {
            HStack {
                Image(systemName: hit ? "checkmark.seal.fill" : "hourglass")
                    .foregroundStyle(hit ? AssetCategory.property.color : AssetCategory.investment.color)
                Text(hit ? "Target reachable" : "Target not reached in \(Int(years)) years")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Theme.primaryText)
            }
            if let reached {
                Text("Reached in about \(reached / 12) yr \(reached % 12) mo. Projected end value \(Money.total(Decimal(finalValue))).")
                    .font(.system(size: 14))
                    .foregroundStyle(Theme.secondaryText)
            } else {
                Text("Projected end value \(Money.total(Decimal(finalValue))). Try a higher contribution or longer horizon.")
                    .font(.system(size: 14))
                    .foregroundStyle(Theme.secondaryText)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(Theme.card, in: RoundedRectangle(cornerRadius: Theme.cardCornerRadius))
    }

    // MARK: Inputs

    private var inputs: some View {
        VStack(spacing: 18) {
            slider(title: "Starting amount", value: $startingAmount,
                   range: 0...5_000_000, step: 10_000, format: Money.total(Decimal(startingAmount)))
            slider(title: "Monthly contribution", value: $monthlyContribution,
                   range: 0...200_000, step: 1_000, format: Money.total(Decimal(monthlyContribution)))
            slider(title: "Expected annual return", value: $annualReturn,
                   range: 0...15, step: 0.5, format: String(format: "%.1f%%", annualReturn))
            slider(title: "Horizon", value: $years,
                   range: 1...40, step: 1, format: "\(Int(years)) years")
            slider(title: "Target", value: $target,
                   range: 100_000...20_000_000, step: 100_000, format: Money.total(Decimal(target)))
        }
        .padding(18)
        .background(Theme.card, in: RoundedRectangle(cornerRadius: Theme.cardCornerRadius))
    }

    private func slider(title: String, value: Binding<Double>,
                        range: ClosedRange<Double>, step: Double, format: String) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(title)
                    .font(.system(size: 15, weight: .medium))
                    .foregroundStyle(Theme.primaryText)
                Spacer()
                Text(format)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(Theme.secondaryText)
            }
            Slider(value: value, in: range, step: step)
                .tint(Theme.accent)
        }
    }

    /// Short axis labels like `1.2M` / `250K`.
    private func compact(_ value: Double) -> String {
        switch value {
        case 1_000_000...:
            return String(format: "%.1fM", value / 1_000_000)
        case 1_000...:
            return String(format: "%.0fK", value / 1_000)
        default:
            return String(format: "%.0f", value)
        }
    }
}

#Preview {
    NavigationStack {
        GoalCalculatorView().environmentObject(AssetStore())
    }
}
