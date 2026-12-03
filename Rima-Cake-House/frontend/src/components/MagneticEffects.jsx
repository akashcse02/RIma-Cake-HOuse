import { useEffect } from "react";

export default function MagneticEffects() {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || window.matchMedia?.("(pointer: coarse)").matches || navigator.connection?.saveData) return;
    const selector = ".btn, .header-account, .language-toggle";
    const move = event => {
      const element = event.target.closest?.(selector);
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) / Math.max(rect.width, 1);
      const y = (event.clientY - rect.top - rect.height / 2) / Math.max(rect.height, 1);
      element.style.setProperty("--mag-x", `${x * 7}px`);
      element.style.setProperty("--mag-y", `${y * 6}px`);
      element.style.setProperty("--ripple-x", `${event.clientX - rect.left}px`);
      element.style.setProperty("--ripple-y", `${event.clientY - rect.top}px`);
    };
    const leave = event => {
      const element = event.target.closest?.(selector);
      if (!element || (event.relatedTarget && element.contains(event.relatedTarget))) return;
      element.style.setProperty("--mag-x", "0px");
      element.style.setProperty("--mag-y", "0px");
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
    };
  }, []);
  return null;
}
