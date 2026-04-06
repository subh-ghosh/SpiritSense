import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { toast } from "react-toastify";
import { Mail, Lock, Loader2, ArrowRight, Shield } from "lucide-react";

export default function Login() {
  const [creds, setCreds] = useState({ email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await login(creds.email, creds.password);
      toast.success("Welcome to the Observatory");
      navigate("/");
    } catch (err) {
      toast.error("Invalid credentials");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Sign In" subtitle="Continue to your project observatory">
      <form onSubmit={handleLogin} className="space-y-6">
        <div className="group relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
          <input 
            type="email" 
            placeholder="Email Address" 
            className="w-full bg-slate-800/30 border border-slate-700/50 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all"
            onChange={e => setCreds({...creds, email: e.target.value})}
            required 
          />
        </div>

        <div className="group relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
          <input 
            type="password" 
            placeholder="Password" 
            className="w-full bg-slate-800/30 border border-slate-700/50 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all"
            onChange={e => setCreds({...creds, password: e.target.value})}
            required 
          />
        </div>

        <button 
          disabled={isSubmitting}
          className="group w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2"
        >
          {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : (
            <>
              Sign In <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>

        <div className="flex flex-col gap-3 pt-2">
          <Link to="/forgot-password" size="sm" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors text-center">
            Forgot Password?
          </Link>
          <div className="h-px bg-slate-800 w-full" />
          <p className="text-center text-slate-500 text-sm">
            Don't have an account?{" "}
            <Link to="/signup" className="text-white hover:text-indigo-400 font-semibold transition-colors">
              Create Account
            </Link>
          </p>
          
          {/* Admin Login Button */}
          <Link to="/admin/login" className="mt-4 py-3 border border-slate-700/50 hover:bg-slate-800/50 text-slate-400 hover:text-indigo-400 font-semibold rounded-xl transition-all flex justify-center items-center gap-2 text-sm">
            <Shield className="w-4 h-4" /> Go to Admin Portal
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}