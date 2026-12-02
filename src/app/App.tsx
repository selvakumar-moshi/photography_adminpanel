import { App as AntApp, ConfigProvider } from "antd";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import AppRoutes from "./AppRoutes";
import { appTheme } from "../styles/theme";
import "../App.css";

/** Root: Redux store → Ant Design theme / message context → router. */
const App = () => (
  <Provider store={store}>
    <ConfigProvider theme={appTheme}>
      <AntApp>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  </Provider>
);

export default App;
