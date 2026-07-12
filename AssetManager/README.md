# Asset Manager — iOS (SwiftUI)

A native iOS asset-management app inspired by the reference design. Built with
SwiftUI and Swift Charts, targeting iOS 17+.

## Features

| Requirement | Where it lives |
| --- | --- |
| 總資產數值 — net-asset total | `Views/HomeView.swift` (header), computed in `Store/AssetStore.swift` (`netAssets`) |
| 新增資產帳戶按鈕 `+` — add-account button | `HomeView` header `+` → `Views/AddAccountView.swift` |
| 各種類型的資產帳戶 — typed accounts | `Models/AssetCategory.swift` (Liquidity / Investment / Property / Receivable / Liability), listed by `Views/AccountRow.swift` |
| 可視化百分比比例圖塊 — proportion blocks | `Views/DistributionView.swift` — colour blocks sized by each category's share |
| 新增資產目標試算圖表 — goal projection chart | `Views/GoalCalculatorView.swift` — compound projection vs. target line |

Supporting screens: `AccountDetailView` (per-account history), `TrendView`
(net-asset trend with a draggable inspector), and `SettingsView`.

## Architecture

- **Models** — plain `Codable` value types (`AssetAccount`, `AssetCategory`,
  `BalancePoint`).
- **Store** — `AssetStore`, a single `@MainActor ObservableObject` that owns the
  accounts and derives every figure the UI shows (net total, category shares,
  monthly trend). Seeded with 18 months of demo data in `SampleData.swift`.
- **Views** — SwiftUI screens, each with an Xcode Preview.
- **Theme** — design tokens (colours, spacing) and money formatting.

## Running

Open `AssetManager.xcodeproj` in Xcode 16 (or newer) and run the `AssetManager`
scheme on an iOS 17 simulator or device. The project uses file-system
synchronized groups, so new files added to the `AssetManager/` folder are picked
up automatically.
