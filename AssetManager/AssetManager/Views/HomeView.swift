import SwiftUI

/// The main screen: net-asset header, add button and the list of accounts,
/// with a distribution summary and quick links to the trend and goal tools.
struct HomeView: View {
    @EnvironmentObject private var store: AssetStore
    @State private var showingAdd = false
    @State private var showingSettings = false

    var body: some View {
        NavigationStack {
            ZStack {
                Theme.background.ignoresSafeArea()

                ScrollView {
                    VStack(spacing: Theme.cardSpacing) {
                        header
                        accountList
                        DistributionCard()
                        toolLinks
                    }
                    .padding(.horizontal, Theme.screenPadding)
                    .padding(.bottom, 40)
                }
            }
            .navigationBarHidden(true)
            .sheet(isPresented: $showingAdd) {
                AddAccountView()
            }
            .sheet(isPresented: $showingSettings) {
                SettingsView()
            }
        }
    }

    // MARK: Header

    private var header: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Button {
                    showingSettings = true
                } label: {
                    Image(systemName: "gearshape.fill")
                        .font(.title3)
                        .foregroundStyle(Theme.secondaryText)
                }
                Spacer()
            }
            .padding(.top, 8)

            HStack {
                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 8) {
                        Text("Net Assets")
                            .font(.system(size: 20, weight: .semibold))
                            .foregroundStyle(Theme.primaryText)
                        Button {
                            withAnimation(.easeInOut(duration: 0.15)) {
                                store.isBalanceHidden.toggle()
                            }
                        } label: {
                            Image(systemName: store.isBalanceHidden ? "eye.slash" : "eye")
                                .font(.system(size: 15))
                                .foregroundStyle(Theme.secondaryText)
                        }
                    }
                    Text(store.isBalanceHidden ? "$ ••••••••" : Money.total(store.netAssets))
                        .font(.system(size: 38, weight: .bold))
                        .foregroundStyle(Theme.primaryText)
                        .contentTransition(.numericText())
                        .minimumScaleFactor(0.6)
                        .lineLimit(1)
                }
                Spacer()
                Button {
                    showingAdd = true
                } label: {
                    Image(systemName: "plus")
                        .font(.system(size: 22, weight: .semibold))
                        .foregroundStyle(Theme.primaryText)
                        .frame(width: 52, height: 52)
                        .background(Theme.accent, in: Circle())
                }
                .accessibilityLabel("Add asset account")
            }
        }
    }

    // MARK: Account list

    private var accountList: some View {
        VStack(spacing: Theme.cardSpacing) {
            ForEach(store.orderedAccounts) { account in
                NavigationLink {
                    AccountDetailView(account: account)
                } label: {
                    AccountRow(account: account, hidden: store.isBalanceHidden)
                }
                .buttonStyle(.plain)
            }
        }
    }

    // MARK: Tool links

    private var toolLinks: some View {
        HStack(spacing: Theme.cardSpacing) {
            NavigationLink {
                TrendView()
            } label: {
                ToolTile(title: "Assets Trend",
                         subtitle: "History over time",
                         systemImage: "chart.xyaxis.line",
                         tint: AssetCategory.investment.color)
            }
            .buttonStyle(.plain)

            NavigationLink {
                GoalCalculatorView()
            } label: {
                ToolTile(title: "Goal Planner",
                         subtitle: "Project a target",
                         systemImage: "target",
                         tint: AssetCategory.property.color)
            }
            .buttonStyle(.plain)
        }
    }
}

/// A small square shortcut used under the account list.
private struct ToolTile: View {
    let title: String
    let subtitle: String
    let systemImage: String
    let tint: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Image(systemName: systemImage)
                .font(.title2)
                .foregroundStyle(tint)
            Text(title)
                .font(.system(size: 16, weight: .semibold))
                .foregroundStyle(Theme.primaryText)
            Text(subtitle)
                .font(.system(size: 13))
                .foregroundStyle(Theme.secondaryText)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(Theme.card, in: RoundedRectangle(cornerRadius: Theme.cardCornerRadius))
    }
}

#Preview {
    HomeView().environmentObject(AssetStore())
}
