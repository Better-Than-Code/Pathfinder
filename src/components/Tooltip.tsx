import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { motion, AnimatePresence } from "motion/react";

interface TooltipProps {
  content: string | React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
}

export const TooltipProvider = TooltipPrimitive.Provider;

export function Tooltip({ children, content, side = "top", align = "center" }: TooltipProps) {
  return (
    <TooltipPrimitive.Root delayDuration={400}>
      <TooltipPrimitive.Trigger asChild>
        {children}
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          align={align}
          sideOffset={8}
          className="z-50"
        >
          <AnimatePresence>
            <motion.div
              key="tooltip-box"
              initial={{ opacity: 0, scale: 0.95, y: side === "top" ? 4 : -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: side === "top" ? 4 : -4 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="px-3 py-1.5 bg-natural-deep/95 backdrop-blur-sm text-white text-[10px] font-medium tracking-wide rounded shadow-xl border border-white/10"
            >
              {content}
              <TooltipPrimitive.Arrow className="fill-natural-deep/95" />
            </motion.div>
          </AnimatePresence>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
