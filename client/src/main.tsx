import * as Sentry from "@sentry/react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

Sentry.init({
  dsn: "https://98045df27823993316d4678e9fb96a301@o4511107503489024.ingest.us.sentry.io/4511160257544192",
  sendDefaultPii: true,
});

createRoot(document.getElementById("root")!).render(<App />);
