import { createRoot } from "react-dom/client";
import App from "./App";

const root = document.getElementById("root");
if (!root) {
  throw new Error("#root missing");
}

// No StrictMode — double-mount would re-inject Slater DOM / double-init animations.
createRoot(root).render(<App />);
