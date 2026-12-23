import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./design/tokens.css";
import "./styles/shell.css";
import "./styles/topbar.css";
import "./styles/rack.css";
import "./styles/tray.css";
import "./styles/chips.css";
import "./styles/victory.css";
import "./fx/fx.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
