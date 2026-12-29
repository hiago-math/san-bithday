import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import ReducedMotionGate from "./components/ReducedMotionGate";
import "./styles/global.css";
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ReducedMotionGate>
      <App />
    </ReducedMotionGate>
  </React.StrictMode>
);
