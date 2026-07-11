import SwiftUI

/// Compact "Assets Distribution" card shown on the home screen. Tapping it
/// opens the full-height proportion view.
struct DistributionCard: View {
    @EnvironmentObject private var store: AssetStore

    var body: some View {
        NavigationLink {
            DistributionView()
        } label: {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Text("Assets Distribution")
                        .font(.system(size: 17, weight: .semibold))
                        .foregroundStyle(Theme.primaryText)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(Theme.secondaryText)
                }

                // Horizontal proportion strip as a preview.
                GeometryReader { geo in
                    HStack(spacing: 3) {
                        ForEach(store.categoryShares) { share in
                            share.category.color
                                .frame(width: max(4, geo.size.width * share.fraction - 3))
                        }
                    }
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                }
                .frame(height: 16)

                // Legend.
                FlowLegend(shares: store.categoryShares)
            }
            .padding(18)
            .background(Theme.card, in: RoundedRectangle(cornerRadius: Theme.cardCornerRadius))
        }
        .buttonStyle(.plain)
    }
}

/// A simple wrapping legend of category swatches.
private struct FlowLegend: View {
    let shares: [CategoryShare]

    var body: some View {
        HStack(spacing: 14) {
            ForEach(shares) { share in
                HStack(spacing: 5) {
                    Circle()
                        .fill(share.category.color)
                        .frame(width: 8, height: 8)
                    Text(share.category.title)
                        .font(.system(size: 12))
                        .foregroundStyle(Theme.secondaryText)
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Full-screen distribution: vertical blocks whose heights are proportional to
/// each category's share of total assets — the treemap-style view from the
/// reference design.
struct DistributionView: View {
    @EnvironmentObject private var store: AssetStore

    var body: some View {
        GeometryReader { geo in
            VStack(spacing: 4) {
                ForEach(store.categoryShares) { share in
                    ProportionBlock(share: share, hidden: store.isBalanceHidden)
                        .frame(height: blockHeight(for: share, in: geo.size.height))
                }
            }
            .padding(.horizontal, Theme.screenPadding)
            .padding(.vertical, 12)
        }
        .background(Theme.background.ignoresSafeArea())
        .navigationTitle("Assets Distribution")
        .navigationBarTitleDisplayMode(.inline)
    }

    /// Give every block a readable minimum so tiny categories stay visible,
    /// then distribute the remaining height by fraction.
    private func blockHeight(for share: CategoryShare, in available: CGFloat) -> CGFloat {
        let count = CGFloat(store.categoryShares.count)
        let spacing: CGFloat = 4 * (count - 1) + 24
        let usable = max(0, available - spacing)
        let minHeight: CGFloat = 64
        let flexible = max(0, usable - minHeight * count)
        return minHeight + flexible * share.fraction
    }
}

/// One coloured block showing the percentage and category name.
private struct ProportionBlock: View {
    let share: CategoryShare
    var hidden: Bool

    var body: some View {
        ZStack(alignment: .topLeading) {
            share.category.color
            VStack(alignment: .leading, spacing: 2) {
                Text(percentText)
                    .font(.system(size: percentFontSize, weight: .bold))
                    .foregroundStyle(Theme.primaryText)
                Text(share.category.title)
                    .font(.system(size: 17, weight: .medium))
                    .foregroundStyle(Theme.primaryText.opacity(0.85))
                if !hidden {
                    Text("$ " + Money.plain(share.total))
                        .font(.system(size: 13, weight: .medium))
                        .foregroundStyle(Theme.primaryText.opacity(0.6))
                }
            }
            .padding(18)
        }
        .clipShape(RoundedRectangle(cornerRadius: 14))
    }

    private var percentText: String {
        "\(Int((share.fraction * 100).rounded()))%"
    }

    /// Larger blocks get larger numerals, like the mock.
    private var percentFontSize: CGFloat {
        share.fraction > 0.4 ? 46 : (share.fraction > 0.18 ? 34 : 26)
    }
}

#Preview {
    NavigationStack {
        DistributionView().environmentObject(AssetStore())
    }
}
