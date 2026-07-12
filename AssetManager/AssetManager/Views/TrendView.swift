import SwiftUI
import Charts

/// "Assets Trend" — a line chart of net assets over time with a draggable
/// inspector that shows the value at the touched date, mirroring the reference
/// design's tooltip and vertical guide line.
struct TrendView: View {
    @EnvironmentObject private var store: AssetStore
    @State private var selected: TrendPoint?

    private var points: [TrendPoint] { store.trend }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                Text("Assets Trend")
                    .font(.system(size: 26, weight: .bold))
                    .foregroundStyle(Theme.primaryText)
                Text(store.trendRangeText)
                    .font(.system(size: 15))
                    .foregroundStyle(Theme.secondaryText)

                chart
                    .frame(height: 300)
                    .padding(.top, 24)

                summary
            }
            .padding(Theme.screenPadding)
        }
        .background(Theme.background.ignoresSafeArea())
        .navigationTitle("Trend")
        .navigationBarTitleDisplayMode(.inline)
    }

    private var chart: some View {
        Chart {
            ForEach(points) { point in
                LineMark(
                    x: .value("Date", point.date),
                    y: .value("Net", point.value.doubleValue)
                )
                .interpolationMethod(.catmullRom)
                .foregroundStyle(Theme.primaryText)
                .lineStyle(StrokeStyle(lineWidth: 2))
            }

            if let selected {
                RuleMark(x: .value("Date", selected.date))
                    .foregroundStyle(Theme.accent.opacity(0.8))
                    .lineStyle(StrokeStyle(lineWidth: 1))
                    .annotation(position: .top, overflowResolution: .init(x: .fit(to: .chart), y: .disabled)) {
                        Text(Money.total(selected.value))
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(Theme.primaryText)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(Theme.accent.opacity(0.35),
                                        in: Capsule())
                    }

                PointMark(
                    x: .value("Date", selected.date),
                    y: .value("Net", selected.value.doubleValue)
                )
                .foregroundStyle(Theme.accent)
                .symbolSize(90)
            }
        }
        .chartYAxis {
            AxisMarks(position: .leading)
        }
        .chartXAxis {
            AxisMarks(values: .stride(by: .month, count: 3)) { value in
                AxisGridLine()
                AxisValueLabel(format: .dateTime.year().month(.twoDigits))
            }
        }
        .chartOverlay { proxy in
            GeometryReader { geo in
                Rectangle()
                    .fill(Color.clear)
                    .contentShape(Rectangle())
                    .gesture(
                        DragGesture(minimumDistance: 0)
                            .onChanged { drag in
                                updateSelection(at: drag.location, proxy: proxy, geo: geo)
                            }
                            .onEnded { _ in selected = nil }
                    )
            }
        }
    }

    private var summary: some View {
        let first = points.first?.value ?? 0
        let last = points.last?.value ?? 0
        let change = last - first
        let pct = first.doubleValue == 0 ? 0 : (change.doubleValue / first.doubleValue) * 100
        let up = change >= 0

        return HStack(spacing: 16) {
            statTile(title: "Current", value: Money.total(last), tint: Theme.primaryText)
            statTile(
                title: "Change",
                value: (up ? "+" : "") + Money.total(change),
                tint: up ? AssetCategory.property.color : AssetCategory.investment.color,
                caption: String(format: "%@%.1f%%", up ? "+" : "", pct)
            )
        }
        .padding(.top, 24)
    }

    private func statTile(title: String, value: String, tint: Color, caption: String? = nil) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.system(size: 13))
                .foregroundStyle(Theme.secondaryText)
            Text(value)
                .font(.system(size: 20, weight: .bold))
                .foregroundStyle(tint)
                .minimumScaleFactor(0.6)
                .lineLimit(1)
            if let caption {
                Text(caption)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(tint)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(Theme.card, in: RoundedRectangle(cornerRadius: Theme.cardCornerRadius))
    }

    /// Snap the inspector to the nearest month sample under the finger.
    private func updateSelection(at location: CGPoint, proxy: ChartProxy, geo: GeometryProxy) {
        guard let plotFrame = proxy.plotFrame else { return }
        let origin = geo[plotFrame].origin
        let xPosition = location.x - origin.x
        guard let date: Date = proxy.value(atX: xPosition) else { return }
        selected = points.min(by: {
            abs($0.date.timeIntervalSince(date)) < abs($1.date.timeIntervalSince(date))
        })
    }
}

#Preview {
    NavigationStack {
        TrendView().environmentObject(AssetStore())
    }
}
