import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f5f7f7",
    foreground: "#10181a",
    card: "#ffffff",
    cardForeground: "#10181a",
    primary: "#0e5f66",
    primaryForeground: "#ffffff",
    secondary: "#e6eaea",
    secondaryForeground: "#10181a",
    muted: "#e6eaea",
    mutedForeground: "#566266",
    destructive: "#c4281c",
    destructiveForeground: "#ffffff",
    border: "#dfe4e4",
    input: "#e6eaea",
  },
  dark: {
    background: "#0a1012",
    foreground: "#eef4f4",
    card: "#141c1f",
    cardForeground: "#eef4f4",
    primary: "#72d0d5",
    primaryForeground: "#04262a",
    secondary: "#1e282b",
    secondaryForeground: "#eef4f4",
    muted: "#1e282b",
    mutedForeground: "#9aa7aa",
    destructive: "#ff6b5e",
    destructiveForeground: "#2a0500",
    border: "#27322f",
    input: "#1e282b",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
