import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App";
import { store } from "./app/store";
import "./index.css";

// Apply the saved / system theme before the first paint to avoid a light→dark flash.
document.documentElement.dataset.theme = store.getState().ui.themeMode;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
