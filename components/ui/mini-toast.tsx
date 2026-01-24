"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface MiniToastProps {
  message: string;
  isVisible: boolean;
  onDismiss: () => void;
  duration?: number;
  className?: string;
}

export function MiniToast({
  message,
  isVisible,
  onDismiss,
  duration = 2000,
  className,
}: MiniToastProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onDismiss();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onDismiss]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 25,
            mass: 0.8,
          }}
          className={cn(
            "fixed bottom-6 left-1/2 -translate-x-1/2 z-[100]",
            "px-4 py-2.5 text-sm font-medium",
            "bg-foreground/95 text-background",
            "rounded-full shadow-xl backdrop-blur-sm",
            "pointer-events-none select-none",
            className
          )}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

// Hook for managing toast state
export function useMiniToast() {
  const [isVisible, setIsVisible] = React.useState(false);
  const [message, setMessage] = React.useState("");

  const showToast = React.useCallback((msg: string) => {
    setMessage(msg);
    setIsVisible(true);
  }, []);

  const hideToast = React.useCallback(() => {
    setIsVisible(false);
  }, []);

  return {
    isVisible,
    message,
    showToast,
    hideToast,
  };
}
