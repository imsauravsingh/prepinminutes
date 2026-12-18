// Mounts the PrepMotion lab on a plain page for headless browser validation (no Next, no auth).
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import MotionLab from "../../lab/MotionLab";

const errors: string[] = [];
window.addEventListener("error", (e) => errors.push(String(e.message)));
(window as unknown as { __errors: string[] }).__errors = errors;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionLab />
  </StrictMode>,
);
