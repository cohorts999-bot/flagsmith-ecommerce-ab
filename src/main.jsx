import React from "react";
import ReactDOM from "react-dom/client";
import flagsmith from "@flagsmith/flagsmith";
import { FlagsmithProvider } from "@flagsmith/flagsmith/react";
import App from "./App";
import "./styles.css";

const envKey = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY;
const apiUrl = import.meta.env.VITE_FLAGSMITH_API_URL;
const eventsUrl = import.meta.env.VITE_FLAGSMITH_EVENTS_URL;

window.addEventListener("beforeunload", () => {
  if (typeof flagsmith.flushEvents === "function") {
    flagsmith.flushEvents();
  }
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <FlagsmithProvider
      flagsmith={flagsmith}
      options={{
        environmentID: envKey,
        ...(apiUrl ? { api: apiUrl } : {}),
        enableEvents: true,
        ...(eventsUrl ? { eventProcessorConfig: { eventsApiUrl: eventsUrl } } : {}),
        defaultFlags: {
          checkout_offer: { enabled: true, value: "control" }
        }
      }}
    >
      <App />
    </FlagsmithProvider>
  </React.StrictMode>
);