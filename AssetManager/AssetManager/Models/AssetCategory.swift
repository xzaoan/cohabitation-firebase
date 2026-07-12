import SwiftUI

/// The fixed set of account types shown in the reference design.
///
/// Each category owns the accent colour used for its list tab and for its
/// block in the distribution chart. `Liability` is the only type that counts
/// negatively toward net assets.
enum AssetCategory: String, CaseIterable, Identifiable, Codable {
    case liquidity
    case investment
    case property
    case receivable
    case liability

    var id: String { rawValue }

    var title: String {
        switch self {
        case .liquidity:  return "Liquidity"
        case .investment: return "Investment"
        case .property:   return "Property"
        case .receivable: return "Receivable"
        case .liability:  return "Liability"
        }
    }

    /// A short hint shown under the title, matching the mock-up.
    var hint: String {
        switch self {
        case .liquidity:  return "Salary / Paypal"
        case .investment: return "MSFT / Fund"
        case .property:   return "House / Car"
        case .receivable: return "Lending"
        case .liability:  return "Credit Card / Loan"
        }
    }

    var color: Color {
        switch self {
        case .liquidity:  return Color(hex: 0xC9A6F0)   // purple
        case .investment: return Color(hex: 0xF0805A)   // orange
        case .property:   return Color(hex: 0x1EC0B4)   // teal
        case .receivable: return Color(hex: 0x8BE0A4)   // green
        case .liability:  return Color(hex: 0xFAD26E)   // yellow
        }
    }

    /// Liabilities reduce net assets; everything else adds to it.
    var isLiability: Bool { self == .liability }

    var systemImage: String {
        switch self {
        case .liquidity:  return "banknote"
        case .investment: return "chart.line.uptrend.xyaxis"
        case .property:   return "house"
        case .receivable: return "arrow.uturn.left.circle"
        case .liability:  return "creditcard"
        }
    }
}
