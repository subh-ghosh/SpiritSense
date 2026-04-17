import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { toast } from "react-toastify";
import { Shield, Lock, Loader2, ArrowRight } from "lucide-react";

export default function AdminLogin() {
  const [creds, setCreds] = useState({ username: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await api.post("/api/admin/login", creds);
      // Save admin data to session/local storage
      localStorage.setItem("adminData", JSON.stringify(res.data.admin));
      toast.success("Admin access granted.");
      navigate("/admin/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid admin credentials");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Admin Portal" subtitle="System configuration and oversight">
      <form onSubmit={handleLogin} className="space-y-6">
        <div className="group relative">
          <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-rose-400 transition-colors w-5 h-5" />
          <input 
            type="text" 
            placeholder="Admin Username" 
            className="w-full bg-slate-800/30 border border-slate-700/50 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500/50 outline-none transition-all"
            onChange={e => setCreds({...creds, username: e.target.value})}
            required 
          />
        </div>

        <div className="group relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-rose-400 transition-colors w-5 h-5" />
          <input 
            type="password" 
            placeholder="Password" 
            className="w-full bg-slate-800/30 border border-slate-700/50 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500/50 outline-none transition-all"
            onChange={e => setCreds({...creds, password: e.target.value})}
            required 
          />
        </div>

        <button 
          disabled={isSubmitting}
          className="group w-full py-4 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-rose-600/20 flex justify-center items-center gap-2"
        >
          {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : (
            <>
              Authorize <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}