import { motion } from "framer-motion";
import { Terminal, FolderOpen, RefreshCw, Info } from "lucide-react";

const steps = [
  {
    icon: <Terminal size={22} />,
    title: "Open a terminal in the backend folder",
    description: "Navigate to your Project_Backend directory in the terminal.",
    code: "cd Project_Backend",
  },
  {
    icon: <FolderOpen size={22} />,
    title: "Run the data collection script",
    description: "This opens your webcam. Press C to capture a landmark sample, Q to quit when done.",
    code: "python collect_data.py",
  },
  {
    icon: <RefreshCw size={22} />,
    title: "Retrain the model",
    description: "After collecting at least 100 samples for the new gesture, retrain the KNN model.",
    code: "python train_model.py",
  },
  {
    icon: <RefreshCw size={22} />,
    title: "Restart the backend server",
    description: "Restart FastAPI so it loads the new model and picks up the new gesture.",
    code: "uvicorn main:app --reload",
  },
];

export default function AddGesture() {
  return (
    <div className="flex flex-col gap-8 max-w-2xl mx-auto">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-200">Train a New Gesture</h2>
        <p className="text-slate-400 text-sm mt-1">
          New gestures are trained offline via the terminal. Follow these steps:
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {steps.map((step, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5"
          >
            <div className="flex items-start gap-4">
              {/* Step number */}
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm">
                {i + 1}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-blue-400">{step.icon}</span>
                  <h3 className="font-semibold text-slate-100">{step.title}</h3>
                </div>
                <p className="text-slate-400 text-sm mb-3">{step.description}</p>
                <code className="block bg-slate-950 text-emerald-400 text-sm px-4 py-2 rounded-lg font-mono">
                  {step.code}
                </code>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tips */}
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-5 flex gap-3">
        <Info size={20} className="text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-slate-300 space-y-1">
          <p className="font-medium text-blue-300">Tips for best results</p>
          <p>• Collect at least <strong>150–200 samples</strong> per gesture for good accuracy.</p>
          <p>• Vary hand angle and distance from camera slightly between captures.</p>
          <p>• Make sure your gesture name has <strong>no spaces</strong> (e.g. <code className="bg-slate-800 px-1 rounded">openpalm</code>).</p>
          <p>• After retraining, go to <strong>Gesture Library</strong> to map your new gesture to an action.</p>
        </div>
      </div>
    </div>
  );
}
