import React from "react";
import ReactDOM from "react-dom/client";
import "@excalidraw/excalidraw/index.css";
import "./index.scss";
import { HashRouter } from "react-router-dom";
import App from "./components/App";

window.EXCALIDRAW_ASSET_PATH = import.meta.env.BASE_URL;

const PRELOAD_RELOAD_KEY = "sketchbook:preload-reloaded";

window.addEventListener("vite:preloadError", () => {
  if (!window.sessionStorage.getItem(PRELOAD_RELOAD_KEY)) {
    window.sessionStorage.setItem(PRELOAD_RELOAD_KEY, "1");
    window.location.reload();
  }
});

window.addEventListener("load", () => {
  window.sessionStorage.removeItem(PRELOAD_RELOAD_KEY);
});

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
