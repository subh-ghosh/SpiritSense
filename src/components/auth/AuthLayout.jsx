import { motion } from "framer-motion";
import { Activity } from "lucide-react";

export const AuthLayout = ({ children, title, subtitle }) => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
    {/* Animated Gradient Orbs for depth */}
    <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-600/10 blur-[120px] rounded-full animate-pulse" />
    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full opacity-50" />
    
    <motion.div 
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-md z-10"
    >
      <div className="text-center mb-10">
        <div className="inline-flex p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 mb-4 shadow-inner">
          <Activity className="text-indigo-500 w-10 h-10" />
        </div>
        <h1 className="text-4xl font-extrabold text-white tracking-tight">{title}</h1>
        <p className="text-slate-400 mt-3 text-lg">{subtitle}</p>
      </div>

      {/* Glassmorphism Card */}
      <div className="bg-slate-900/40 border border-slate-800/60 backdrop-blur-2xl p-10 rounded-[2.5rem] shadow-2xl ring-1 ring-white/5">
        {children}
      </div>
    </motion.div>
  </div>
);