import { ReactNode, useLayoutEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface PageTransitionProps {
  children: ReactNode;
}

const PageTransition = ({ children }: PageTransitionProps) => {
  const shouldReduceMotion = useReducedMotion();
  const movecoEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  if (shouldReduceMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      className="page-transition-shell"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.34, ease: movecoEase }}
    >
      <motion.div
        className="route-frame-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.32, ease: movecoEase }}
      >
        <span className="route-frame-edge route-frame-edge-top" />
        <span className="route-frame-edge route-frame-edge-right" />
        <span className="route-frame-edge route-frame-edge-bottom" />
        <span className="route-frame-edge route-frame-edge-left" />
      </motion.div>

      <motion.div
        className="route-curtain"
        initial={{ scaleY: 1, originY: 1 }}
        animate={{ scaleY: 0, originY: 1 }}
        exit={{ scaleY: 1, originY: 0 }}
        transition={{ duration: 0.58, ease: movecoEase }}
      >
        <span className="route-curtain-band" />
      </motion.div>

      <motion.div
        className="page-transition-content"
        initial={{ opacity: 0, y: 28, scale: 0.996 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.996 }}
        transition={{ duration: 0.5, ease: movecoEase }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

export default PageTransition;
