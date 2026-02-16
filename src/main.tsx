import { createRoot } from "react-dom/client";
import { loadConfig } from "./services/config.service";
import App from "./App.tsx";
import "./index.css";

// Load runtime config before rendering
loadConfig().then(() => {
  createRoot(document.getElementById("root")!).render(<App />);
});
