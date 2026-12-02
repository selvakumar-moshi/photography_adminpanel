import { useEffect, useMemo } from "react";
import { App as AntApp, ConfigProvider } from "antd";
import { RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import { useAppSelector } from "./hooks";
import { persistThemeMode } from "./slices/uiSlice";
import router from "./utils/AppRoutes";
import { getAppTheme } from "../styles/theme";
import "../App.css";

/** Applies the light/dark theme to Ant Design and to the CSS variables (via <html data-theme>). */
const ThemedApp = () => {
  const mode = useAppSelector((s) => s.ui.themeMode);
  const theme = useMemo(() => getAppTheme(mode), [mode]);

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
    persistThemeMode(mode);
  }, [mode]);

  return (
    <ConfigProvider theme={theme} variant="filled">
      <AntApp>
        <RouterProvider router={router} />
      </AntApp>
    </ConfigProvider>
  );
};

/** Root: Redux store → themed Ant Design + message context → router. */
const App = () => (
  <Provider store={store}>
    <ThemedApp />
  </Provider>
);

export default App;
