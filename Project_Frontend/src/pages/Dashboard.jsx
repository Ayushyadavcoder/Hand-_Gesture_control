import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Edit2, Save, X } from "lucide-react";

const BACKEND = "http://localhost:8000";

const AVAILABLE_ACTIONS = [
  "move",
  "left_click",
  "right_click",
  "volume_up",
  "volume_down",
  "pause",
  "play",
  "alt_tab",
];

const GESTURE_EMOJIS = {
  finger1: "☝️",
  finger2: "✌️",
  finger3: "🤟",
  thumbsup: "👍",
  thumbsdown: "👎",
  palm: "🖐️",
  closefist: "✊",
  verticalpalm: "🤚",
};

export default function Dashboard() {
  const [mappings, setMappings] = useState({});
  const [editing, setEditing] = useState(null); // gesture key being edited
  const [tempAction, setTempAction] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load current mappings from backend
  useEffect(() => {
    // Backend doesn't have a GET /mappings endpoint, so we use the known default
    // and let users update via the UI. In production you could add a GET endpoint.
    setMappings({
      finger1: "left_click",
      finger2: "move",
      finger3: "right_click",
      thumbsup: "volume_up",
      thumbsdown: "volume_down",
      palm: "pause",
      closefist: "play",
      verticalpalm: "alt_tab",
    });
    setLoading(false);
  }, []);

  const startEdit = (gesture, currentAction) => {
    setEditing(gesture);
    setTempAction(currentAction);
    setStatus(null);
  };

  const cancelEdit = () => {
    setEditing(null);
    setTempAction("");
  };

  const saveMapping = async (gesture) => {
    try {
      const res = await fetch(`${BACKEND}/update-mapping`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gesture, action: tempAction }),
      });
      if (!res.ok) throw new Error("Failed to update");
      setMappings((prev) => ({ ...prev, [gesture]: tempAction }));
      setStatus({ type: "success", msg: `Updated: ${gesture} → ${tempAction}` });
      setEditing(null);
    } catch {
      setStatus({ type: "error", msg: "Could not reach backend." });
    }
  };

  if (loading) {
    return <p className="text-slate-400 text-center">Loading gesture library...</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-200">Gesture Library</h2>
        <p className="text-slate-400 text-sm mt-1">Click the edit button to remap any gesture to a different action.</p>
      </div>

      {status && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-sm px-4 py-2 rounded-lg text-center ${
            status.type === "success"
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-red-500/10 text-red-400 border border-red-500/20"
          }`}
        >
          {status.msg}
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Object.entries(mappings).map(([gesture, action], i) => (
          <motion.div
            key={gesture}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 flex items-center gap-4"
          >
            {/* Emoji */}
            <span className="text-4xl">{GESTURE_EMOJIS[gesture] ?? "🤲"}</span>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-100 capitalize">{gesture}</p>

              {editing === gesture ? (
                <select
                  value={tempAction}
                  onChange={(e) => setTempAction(e.target.value)}
                  className="mt-1 w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  {AVAILABLE_ACTIONS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              ) : (
                <p className="text-slate-400 text-sm mt-0.5">{action}</p>
              )}
            </div>

            {/* Action buttons */}
            {editing === gesture ? (
              <div className="flex gap-2">
                <button
                  onClick={() => saveMapping(gesture)}
                  className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 transition"
                  title="Save"
                >
                  <Save size={16} />
                </button>
                <button
                  onClick={cancelEdit}
                  className="p-2 rounded-lg bg-slate-600 hover:bg-slate-500 transition"
                  title="Cancel"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => startEdit(gesture, action)}
                className="p-2 rounded-lg bg-slate-700 hover:bg-blue-600 transition"
                title="Edit mapping"
              >
                <Edit2 size={16} />
              </button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
