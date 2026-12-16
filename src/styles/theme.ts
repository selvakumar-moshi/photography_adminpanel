import { theme as antdTheme, type ThemeConfig } from "antd";
import type { ThemeMode } from "../app/slices/uiSlice";

/**
 * Two palettes, one design language: gallery-white or darkroom-black, with a restrained
 * champagne accent. Keep in sync with the CSS variables in index.css.
 */
export const palettes = {
  light: {
    bg: "#fafaf8",
    surface: "#ffffff",
    surface2: "#f5f4f1",
    surface3: "#ecebe6",
    border: "#e7e5df",
    text: "#141416",
    textMuted: "#6b6a70",
    primary: "#141416",
    primaryText: "#ffffff",
    accent: "#b98a37",
  },
  dark: {
    bg: "#0b0b0c",
    surface: "#141416",
    surface2: "#1a1a1d",
    surface3: "#232327",
    border: "#26262b",
    text: "#f3f3f4",
    textMuted: "#a0a0a8",
    primary: "#d6ad5c",
    primaryText: "#17130a",
    accent: "#d6ad5c",
  },
} as const;

export const statusColors = { success: "#2f8a63", danger: "#c0392b", warning: "#c08a2c", info: "#3a78b0" } as const;

export const fonts = {
  body: "'Inter Variable', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  display: "'Fraunces Variable', 'Fraunces', Georgia, 'Times New Roman', serif",
} as const;

/** Ant Design theme for the given mode. */
export const getAppTheme = (mode: ThemeMode): ThemeConfig => {
  const p = palettes[mode];
  const dark = mode === "dark";
  const focusRing = dark ? "0 0 0 4px rgba(214, 173, 92, 0.18)" : "0 0 0 4px rgba(185, 138, 55, 0.16)";
  const errorRing = "0 0 0 4px rgba(192, 57, 43, 0.14)";

  return {
    algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: p.primary,
      colorInfo: statusColors.info,
      colorSuccess: statusColors.success,
      colorError: statusColors.danger,
      colorWarning: statusColors.warning,
      colorLink: p.accent,
      colorLinkHover: dark ? "#e6c27a" : "#8f6a26",
      colorText: p.text,
      colorTextSecondary: p.textMuted,
      colorTextTertiary: p.textMuted,
      colorBorder: p.border,
      colorBorderSecondary: p.border,
      colorSplit: p.border,
      colorBgLayout: p.bg,
      colorBgContainer: p.surface,
      colorBgElevated: dark ? "#1a1a1d" : "#ffffff",
      colorFillTertiary: p.surface2,
      colorFillSecondary: p.surface3,
      colorFillQuaternary: p.surface2,
      fontFamily: fonts.body,
      fontSize: 14,
      borderRadius: 10,
      borderRadiusLG: 16,
      borderRadiusSM: 8,
      controlHeight: 40,
      controlHeightLG: 48,
      controlOutline: "transparent",
      boxShadowTertiary: "none",
      motionDurationMid: "0.2s",
      wireframe: false,
    },
    components: {
      Layout: { bodyBg: p.bg, headerBg: "transparent" },
      Button: {
        fontWeight: 500,
        primaryColor: p.primaryText,
        primaryShadow: "none",
        defaultShadow: "none",
        dangerShadow: "none",
        defaultBg: p.surface,
        defaultBorderColor: p.border,
        defaultHoverBorderColor: dark ? "#3a3a40" : "#cfccc3",
        defaultHoverColor: p.text,
        paddingInline: 18,
      },
      Input: {
        activeBorderColor: p.accent,
        hoverBorderColor: dark ? "#3a3a40" : "#d6d3ca",
        activeShadow: focusRing,
        errorActiveShadow: errorRing,
        warningActiveShadow: errorRing,
        activeBg: p.surface,
        hoverBg: p.surface2,
      },
      InputNumber: {
        activeBorderColor: p.accent,
        hoverBorderColor: dark ? "#3a3a40" : "#d6d3ca",
        activeShadow: focusRing,
        errorActiveShadow: errorRing,
        activeBg: p.surface,
        hoverBg: p.surface2,
      },
      Select: {
        activeBorderColor: p.accent,
        hoverBorderColor: dark ? "#3a3a40" : "#d6d3ca",
        activeOutlineColor: dark ? "rgba(214, 173, 92, 0.18)" : "rgba(185, 138, 55, 0.16)",
        optionSelectedBg: p.surface3,
        optionActiveBg: p.surface2,
        optionSelectedColor: p.text,
      },
      DatePicker: {
        activeBorderColor: p.accent,
        hoverBorderColor: dark ? "#3a3a40" : "#d6d3ca",
        activeShadow: focusRing,
      },
      Form: { labelColor: p.text, labelFontSize: 13.5, verticalLabelPadding: "0 0 6px", itemMarginBottom: 22 },
      Card: { headerFontSize: 16, paddingLG: 28 },
      Table: {
        headerBg: p.surface,
        headerColor: p.textMuted,
        headerSplitColor: "transparent",
        rowHoverBg: p.surface2,
        // Derived from the near-black primary these would be dark grey and hide the row text: use a light accent tint.
        rowSelectedBg: dark ? "rgba(214, 173, 92, 0.12)" : "rgba(185, 138, 55, 0.10)",
        rowSelectedHoverBg: dark ? "rgba(214, 173, 92, 0.18)" : "rgba(185, 138, 55, 0.16)",
        borderColor: p.border,
        cellPaddingBlock: 16,
      },
      Tabs: { inkBarColor: p.accent, itemSelectedColor: p.text, itemHoverColor: p.text, itemColor: p.textMuted, titleFontSize: 15 },
      Segmented: {
        itemSelectedBg: dark ? p.surface3 : p.surface,
        itemSelectedColor: p.text,
        itemColor: p.textMuted,
        trackBg: dark ? p.surface : p.surface3,
        trackPadding: 3,
      },
      Progress: { defaultColor: p.accent, remainingColor: p.surface3 },
      Modal: { titleFontSize: 20, contentBg: p.surface, headerBg: p.surface, footerBg: p.surface },
      Drawer: { colorBgElevated: p.surface },
      Tag: { defaultBg: p.surface2 },
      Menu: {
        itemBg: "transparent",
        itemSelectedBg: p.surface2,
        itemSelectedColor: p.text,
        itemHoverBg: p.surface2,
        itemBorderRadius: 10,
        itemHeight: 46,
      },
      Steps: { dotSize: 10 },
      Switch: { colorPrimary: dark ? p.accent : p.primary },
      Checkbox: { colorPrimary: dark ? p.accent : p.primary },
      Radio: { colorPrimary: dark ? p.accent : p.primary },
    },
  };
};
