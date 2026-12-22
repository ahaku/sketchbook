import React from "react";
import ReactDOM from "react-dom/client";
import "@excalidraw/excalidraw/index.css";
import "./index.scss";
import { HashRouter } from "react-router-dom";
import App from "./components/App";

window.EXCALIDRAW_ASSET_PATH = import.meta.env.BASE_URL;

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
