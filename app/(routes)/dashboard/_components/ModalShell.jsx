"use client";

import { AnimatePresence, motion } from "framer-motion";

// Shared animated dialog: blurred backdrop + panel that scales in and out
export default function ModalShell({
  open,
  onClose,
  children,
  label = "Dialog",
  z = "z-[110]",
  maxWidth = "max-w-md",
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className={`fixed inset-0 ${z} flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md`}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className={`relative w-full ${maxWidth} rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-2xl sm:p-7`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}