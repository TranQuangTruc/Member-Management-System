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
OpenAPI.TOKEN = async () =>
  localStorage.getItem("accessToken") ||
  sessionStorage.getItem("accessToken") ||
  "";

async function enableMocking() {
  // Khởi chạy MSW và duy trì Service Worker luôn thức khi ở môi trường dev
  if (process.env.NODE_ENV !== "development") {
    return;
  }
  if (process.env.REACT_APP_ENABLE_MSW === "false") {
    return;
  }
  const { worker } = await import("./mocks/browser");
  await worker.start({
    onUnhandledRequest: "bypass",
  });

  // Gửi heartbeat định kỳ 20 giây để trình duyệt không cho Service Worker đi ngủ
  setInterval(() => {
    if (navigator.serviceWorker?.controller) {
      navigator.serviceWorker.controller.postMessage("PING");
    }
  }, 20000);

  // Đánh thức lại Service Worker ngay khi người dùng mở lại tab
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && navigator.serviceWorker?.controller) {
      navigator.serviceWorker.controller.postMessage("PING");
    }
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
