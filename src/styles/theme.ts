import type { ThemeConfig } from "antd";

/** Ant Design theme tokens used across the app. */
export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: "#1677ff",
    borderRadius: 8,
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
  },
  components: {
    Layout: {
      headerBg: "#ffffff",
      siderBg: "#001529",
    },
  },
};
