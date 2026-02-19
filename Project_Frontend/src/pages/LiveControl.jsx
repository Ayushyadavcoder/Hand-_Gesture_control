import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Video, VideoOff, Hand, Zap, ZapOff } from "lucide-react";
import { useGestureStream } from "../hooks/useGestureStream";

const BACKEND = "http://localhost:8000";

// Maps action strings to human-readable labels
const ACTION_LABELS = {
  left_click: "Left Click",
  right_click: "Right Click",
  move: "Move Cursor",
  volume_up: "Volume Up",
  volume_down: "Volume Down",
  pause: "Pause",
  play: "Play",
  alt_tab: "Alt + Tab",
};

export default function LiveControl() {
  const [isRunning, setIsRunning] = useState(false);
  const [gesture, setGesture] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [executionEnabled, setExecutionEnabled] = useState(true);
  const [error, setError] = useState(null);

  const handleResult = useCallback((data) => {
    if (data.gesture) {
      setGesture(data.gesture);
      setConfidence(data.confidence ?? null);
      setError(null);
    }
  }, []);

  const handleError = useCallback((err) => {
    setError(err.message);
  }, []);

  const { videoRef, canvasRef, start, stop } = useGestureStream({
    onResult: handleResult,
    onError: handleError,
  });

  const toggleCamera = async () => {
    if (isRunning) {
      stop();
      setIsRunning(false);
      setGesture(null);
      setConfidence(null);
    } else {
      setError(null);
      await start();
      setIsRunning(true);
    }
  };

  const toggleExecution = async () => {
    try {
      const res = await fetch(`${BACKEND}/toggle-execution`, { method: "POST" });
      const data = await res.json();
      setExecutionEnabled(data.execution_enabled);
    } catch {
      setError("Could not reach backend.");
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-2xl font-semibold text-slate-200">Live Gesture Control</h2>

      {/* Video Feed */}
      <div className="relative w-full max-w-2xl aspect-video bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-xl">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover scale-x-[-1]"
        />
        {/* Hidden canvas used for frame capture only */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Offline overlay */}
        {!isRunning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 gap-3">
            <VideoOff size={48} className="text-slate-500" />
            <p className="text-slate-400">Camera is off — press Start to begin</p>
          </div>
        )}

        {/* Live gesture badge */}
        <AnimatePresence>
          {isRunning && gesture && (
            <motion.div
              key={gesture}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-blue-600/90 backdrop-blur px-6 py-2 rounded-full flex items-center gap-3 shadow-lg"
            >
              <Hand size={16} />
              <span className="font-semibold tracking-wide capitalize">{gesture}</span>
              {confidence !== null && (
                <span className="text-blue-200 text-xs">
                  {(confidence * 100).toFixed(0)}%
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recording indicator */}
        {isRunning && (
          <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/50 px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-white">LIVE</span>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="text-red-400 text-sm bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20">
          ⚠ {error}
        </p>
      )}

      {/* Controls */}
      <div className="flex gap-4 flex-wrap justify-center">
        <button
          onClick={toggleCamera}
          className={`flex items-center gap-3 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
            isRunning
              ? "bg-red-600 hover:bg-red-700 shadow-lg shadow-red-500/30"
              : "bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/30"
          }`}
        >
          {isRunning ? <><VideoOff size={20} /> Stop Camera</> : <><Video size={20} /> Start Camera</>}
        </button>

        <button
          onClick={toggleExecution}
          className={`flex items-center gap-3 px-6 py-4 rounded-xl font-semibold transition-all duration-300 ${
            executionEnabled
              ? "bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-500/30"
              : "bg-slate-700 hover:bg-slate-600"
          }`}
        >
          {executionEnabled ? <><Zap size={18} /> Actions ON</> : <><ZapOff size={18} /> Actions OFF</>}
        </button>
      </div>

      {/* Gesture cheat sheet */}
      <div className="w-full max-w-2xl">
        <h3 className="text-slate-400 text-sm font-medium mb-3 text-center">Gesture Reference</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { gesture: "finger1", emoji: "☝️", label: "1 Finger", action: "Left Click" },
            { gesture: "finger2", emoji: "✌️", label: "2 Fingers", action: "Move Cursor" },
            { gesture: "finger3", emoji: "🤟", label: "3 Fingers", action: "Right Click" },
            { gesture: "thumbsup", emoji: "👍", label: "Thumbs Up", action: "Volume Up" },
            { gesture: "thumbsdown", emoji: "👎", label: "Thumbs Down", action: "Volume Down" },
            { gesture: "palm", emoji: "🖐️", label: "Open Palm", action: "Pause" },
            { gesture: "closefist", emoji: "✊", label: "Close Fist", action: "Play" },
            { gesture: "verticalpalm", emoji: "🤚", label: "Vertical Palm", action: "Alt+Tab" },
          ].map((item) => (
            <div
              key={item.gesture}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${
                gesture === item.gesture
                  ? "bg-blue-600/20 border-blue-500 shadow-md shadow-blue-500/20"
                  : "bg-slate-800/60 border-slate-700"
              }`}
            >
              <span className="text-2xl">{item.emoji}</span>
              <span className="text-xs text-slate-300 font-medium">{item.label}</span>
              <span className="text-xs text-slate-500">{item.action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
