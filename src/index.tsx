import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { OpenAPI } from "./services/generated";

// Cấu hình OpenAPI client tự động gửi HttpOnly Cookie và dùng proxy hiện tại
OpenAPI.BASE = "";
OpenAPI.WITH_CREDENTIALS = true;
OpenAPI.CREDENTIALS = "include";
OpenAPI.ENCODE_PATH = encodeURIComponent;
OpenAPI.TOKEN = async () => localStorage.getItem("accessToken") || "";

async function enableMocking() {
  if (process.env.NODE_ENV !== "development") {
    return;
  }
  if (process.env.REACT_APP_ENABLE_MSW === "false") {
    return;
  }
  const { worker } = await import("./mocks/browser");
  return worker.start({
    onUnhandledRequest: "bypass",
  });
}

enableMocking().then(() => {
  const root = ReactDOM.createRoot(
    document.getElementById("root") as HTMLElement,
  );
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
  reportWebVitals();
});
