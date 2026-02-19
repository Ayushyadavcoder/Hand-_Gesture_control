import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Hand, Library, PlusCircle } from "lucide-react";
import { motion } from "framer-motion";
import Dashboard from "./pages/Dashboard";
import AddGesture from "./pages/AddGesture";
import LiveControl from "./pages/LiveControl";

function Navbar() {
  const location = useLocation();

  const navItem = (path) =>
    `flex items-center gap-2 px-6 py-3 rounded-xl transition-all duration-300 ${
      location.pathname === path
        ? "bg-blue-600 shadow-lg shadow-blue-500/40"
        : "bg-slate-800 hover:bg-slate-700"
    }`;

  return (
    <div className="flex justify-center gap-6 mb-10">
      <Link to="/" className={navItem("/")}>
        <Hand size={18} /> Live Control
      </Link>
      <Link to="/library" className={navItem("/library")}>
        <Library size={18} /> Gesture Library
      </Link>
      <Link to="/add" className={navItem("/add")}>
        <PlusCircle size={18} /> Train New Gesture
      </Link>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-950 text-white p-10">
        
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold mb-4">
            Gesture Control
          </h1>
          <p className="text-slate-300 text-lg">
            Seamlessly interact with your digital world through intuitive hand movements.
          </p>
        </motion.div>

        <Navbar />

        <div className="max-w-6xl mx-auto bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-2xl p-12 border border-slate-800">
          <Routes>
            <Route path="/" element={<LiveControl />} />
            <Route path="/add" element={<AddGesture />} />
            <Route path="/library" element={<Dashboard />} />
          </Routes>
        </div>

      </div>
    </BrowserRouter>
  );
}

export default App;
