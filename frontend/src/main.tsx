import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import "./app/styles/index.css";
import "./features/director-dashboard/styles/director-costum.css";
import "./games/typing-race/Typing-style.css";
import "./games/bug-detective/Typing-style.css";
import { useThemeStore } from "./shared/store/theme/useThemeStore";
import "./shared/config/i18n/i18n";
import { BrowserRouter } from "react-router-dom";
import { QueryProvider } from "./app/providers/QueryProvider";

useThemeStore.getState().initTheme();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryProvider>
  </React.StrictMode>,
);
