import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function Reveal({ children, className = "", delay = 0, direction = "up" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduceMotion || !("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.unobserve(node); }
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduceMotion]);
  const offset = direction === "left" ? -26 : direction === "right" ? 26 : 0;
  return <motion.div ref={ref} className={`reveal reveal-${direction} ${visible ? "is-visible" : ""} ${className}`}
    initial={false} animate={visible ? { opacity: 1, y: 0, x: 0 } : { opacity: 0, y: direction === "up" ? 24 : 0, x: offset }}
    transition={reduceMotion ? { duration: 0 } : { duration: 0.7, delay: delay / 1000, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </motion.div>;
}
