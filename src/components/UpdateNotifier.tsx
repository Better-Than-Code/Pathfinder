import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, Smartphone, X, ChevronDown, ChevronUp, RefreshCw, CheckCircle2, Sparkles } from "lucide-react";
import { useUpdateChecker, ReleaseManifest } from "../hooks/useUpdateChecker";

export default function UpdateNotifier() {
  const { manifest, updateAvailable, isChecking, checkNow, markInstalled, dismiss } = useUpdateChecker();
  const [showFeatures, setShowFeatures] = useState<boolean>(false);

  if (!updateAvailable || !manifest) return null;

  const formattedDate = new Date(manifest.buildTime).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const sizeMb = (manifest.sizeBytes / (1024 * 1024)).toFixed(2);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        className="fixed top-4 right-4 z-50 max-w-md w-full px-4"
      >
        <div className="bg-natural-heading text-white p-5 rounded-3xl shadow-2xl border border-white/10 backdrop-blur-md relative overflow-hidden">
          {/* Subtle Accent Glow */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-start justify-between gap-3 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0 text-emerald-400">
                <Smartphone size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1">
                    <Sparkles size={11} /> Android APK Update Available
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white mt-0.5">
                  {manifest.appName} v{manifest.version}
                </h4>
                <p className="text-[11px] text-natural-muted/80 mt-0.5">
                  Build: {formattedDate} • {sizeMb} MB
                </p>
              </div>
            </div>

            <button
              onClick={dismiss}
              className="p-1.5 text-natural-muted hover:text-white hover:bg-white/10 rounded-full transition-colors shrink-0"
              title="Remind me later"
            >
              <X size={16} />
            </button>
          </div>

          {/* Features toggle */}
          {manifest.features && manifest.features.length > 0 && (
            <div className="mt-3 pt-3 border-t border-white/10 relative z-10">
              <button
                onClick={() => setShowFeatures(!showFeatures)}
                className="flex items-center justify-between w-full text-[11px] font-medium text-emerald-300 hover:text-emerald-200 transition-colors"
              >
                <span>What's new in this build?</span>
                {showFeatures ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              <AnimatePresence>
                {showFeatures && (
                  <motion.ul
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 space-y-1.5 text-[11px] text-natural-muted/90 list-none pl-0 overflow-hidden"
                  >
                    {manifest.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 size={12} className="text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-4 flex items-center gap-2 relative z-10">
            <a
              href="/download/apk"
              download="pathfinder-release.apk"
              onClick={markInstalled}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-emerald-950/40"
            >
              <Download size={14} /> Install Update (APK)
            </a>

            <button
              onClick={dismiss}
              className="py-2.5 px-3 bg-white/10 hover:bg-white/15 text-white/80 rounded-2xl text-xs font-semibold transition-colors"
            >
              Later
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
