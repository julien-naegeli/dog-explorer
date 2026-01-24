"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { useEffect } from "react";

interface BlueprintModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/**
 * Blueprint-styled modal that matches the Physical section aesthetic.
 * Uses the same blue gradient and grid styling.
 */
export default function BlueprintModal({ 
  isOpen, 
  onClose, 
  title, 
  children 
}: BlueprintModalProps) {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={cn(
              "fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
              "w-[90vw] max-w-2xl max-h-[80vh]",
              "rounded-2xl overflow-hidden",
              "shadow-2xl shadow-black/30"
            )}
          >
            {/* Blueprint gradient background - fixed */}
            <div className="absolute inset-0 blueprint-modal-gradient" />

            {/* Content */}
            <div className="relative z-10 flex flex-col max-h-[80vh]">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 shrink-0">
                <h3 className="text-lg font-display font-semibold text-white">
                  {title}
                </h3>
                <button
                  onClick={onClose}
                  className={cn(
                    "p-2 rounded-lg",
                    "text-white/60 hover:text-white",
                    "hover:bg-white/10 transition-colors"
                  )}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body - scrollable with grid that scrolls with content */}
              <div className="px-6 py-6 overflow-y-auto flex-1">
                <div className="relative">
                  {/* Grid background - scrolls with content */}
                  <div 
                    className="absolute inset-0 blueprint-grid pointer-events-none"
                    style={{
                      top: "-24px",
                      bottom: "-24px",
                      left: "-24px",
                      right: "-24px",
                    }}
                  />
                  <div className="relative z-10">
                    {children}
                  </div>
                </div>
              </div>
            </div>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

