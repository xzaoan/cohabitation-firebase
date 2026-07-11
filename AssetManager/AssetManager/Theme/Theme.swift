import SwiftUI

/// Central design tokens for the app — colours, spacing and typography.
///
/// The palette mirrors the reference design: soft pastel category colours on a
/// very light neutral background, with near-black text for strong contrast.
enum Theme {

    // MARK: Layout
    static let screenPadding: CGFloat = 20
    static let cardCornerRadius: CGFloat = 18
    static let cardSpacing: CGFloat = 14

    // MARK: Neutrals
    static let background = Color(hex: 0xEDEEF2)
    static let card = Color.white
    static let primaryText = Color(hex: 0x111114)
    static let secondaryText = Color(hex: 0x9A9CA6)
    static let accent = Color(hex: 0xC9A6F0)      // the purple used for + and highlights
}

/// Convenience initialiser so we can define colours as hex literals.
extension Color {
    init(hex: UInt, alpha: Double = 1) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: alpha
        )
    }
}

// MARK: - Number formatting

enum Money {
    /// Formats a value the way the reference home screen shows the total,
    /// e.g. `$2,617,500.0`.
    static func total(_ value: Decimal) -> String {
        let formatter = NumberFormatter()
        formatter.numberStyle = .decimal
        formatter.minimumFractionDigits = 1
        formatter.maximumFractionDigits = 1
        formatter.groupingSeparator = ","
        let number = NSDecimalNumber(decimal: value)
        return "$" + (formatter.string(from: number) ?? "0.0")
    }

    /// Formats an account balance without the currency symbol,
    /// e.g. `26,200`.
    static func plain(_ value: Decimal) -> String {
        let formatter = NumberFormatter()
        formatter.numberStyle = .decimal
        formatter.maximumFractionDigits = 0
        formatter.groupingSeparator = ","
        let number = NSDecimalNumber(decimal: value.magnitude)
        return formatter.string(from: number) ?? "0"
    }
}

extension Decimal {
    // `magnitude` (absolute value) is already provided by SignedNumeric.
    var doubleValue: Double { NSDecimalNumber(decimal: self).doubleValue }
}
