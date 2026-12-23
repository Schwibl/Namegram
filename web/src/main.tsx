import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./design/tokens.css";
import "./styles/shell.css";
import "./styles/topbar.css";
import "./styles/topbar-sm.css";
import "./styles/rack.css";
import "./styles/tray.css";
import "./styles/chips.css";
import "./styles/scroll.css";
import "./styles/filter.css";
import "./styles/shuffle.css";
import "./styles/shuffle-fx.css";
import "./styles/victory.css";
import "./styles/victory-memes.css";
import "./styles/victory-anagram.css";
import "./styles/name-gate.css";
import "./fx/fx.css";
import "./styles/meme-fx.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
