"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useToastStore } from "@/stores/toast-store";

export function Toast() {
  const message = useToastStore((state) => state.message);

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 24, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 24, x: "-50%" }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed bottom-7 left-1/2 z-100 rounded-full bg-ink px-7 py-3.5 text-[14.5px] font-medium text-cream shadow-[0_18px_40px_rgba(36,46,82,0.3)]"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
