import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/main.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element in index.html");

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Prerendered pages have element children; `vite dev` has only the placeholder comment.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
