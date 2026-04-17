import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, UserPlus, Loader2, Users, Mail } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";

export default function AddMemberModal({ project, onClose }) {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!userId.trim() || !email.trim()) return;
    setIsSubmitting(true);
    try {
      await api.post(`/api/projects/${project.id}/members`, {
        userId: userId.trim(),
        email: email.trim(),
        addedByName: user?.username || user?.name || "A teammate",
        role
      }, {
        headers: { "X-User-Id": user?.userId }
      });
      toast.success("Member added! An invitation email has been sent.");
      setUserId("");
      setEmail("");
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add member");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-slate-900/90 border border-slate-800 rounded-3xl w-full max-w-md p-8 shadow-2xl backdrop-blur-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-600/20 rounded-xl border border-indigo-500/20">
                <UserPlus className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h2 className="text-white font-bold text-xl tracking-tight">Add Member</h2>
                <p className="text-slate-500 text-xs">{project.name}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-slate-500 text-xs mb-8 pl-14">
            Enter the member's details — they'll receive an email invitation.
          </p>

          {/* Form */}
          <form onSubmit={handleAdd} className="space-y-4">

            {/* User ID input */}
            <div className="relative group">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 w-4 h-4 transition-colors" />
              <input
                type="text"
                placeholder="User ID (usr_xxxxxxxxxx)"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:bg-slate-800 transition-all text-sm"
                required
                autoFocus
              />
            </div>

            {/* Email input */}
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 w-4 h-4 transition-colors" />
              <input
                type="email"
                placeholder="Member's email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:bg-slate-800 transition-all text-sm"
                required
              />
            </div>

            {/* Role selector */}
            <div className="flex gap-3">
              {["MEMBER", "OWNER"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex-1 py-3 rounded-2xl text-sm font-bold border transition-all ${
                    role === r
                      ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-400 shadow-lg shadow-indigo-600/10"
                      : "bg-slate-800/40 border-slate-700/50 text-slate-500 hover:text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
            >
              {isSubmitting
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Adding...</>
                : "Add Member"
              }
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}