import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider, Toaster } from "narasphere-ui";
import "narasphere-ui/style.css";
import "./docs.css";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider storageKey="narasphere-docs-theme">
      <App />
      <Toaster />
    </ThemeProvider>
  </StrictMode>,
);
