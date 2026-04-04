import * as Sentry from "@sentry/react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

Sentry.init({
  dsn: "https://98045df27823993316d4678e9fb96a301@o4511107503489024.ingest.us.sentry.io/4511160257544192",
  sendDefaultPii: true,
});

function ErrorButton() {
  return (
    <button
      onClick={() => {
        throw new Error('This is your first error!');
      }}
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 9999,
        background: "#ff4ecd",
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        padding: "10px 18px",
        cursor: "pointer",
        fontWeight: "bold",
        fontSize: "13px",
      }}
    >
      Break the world
    </button>
  );
}

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <ErrorButton />
  </>
);
