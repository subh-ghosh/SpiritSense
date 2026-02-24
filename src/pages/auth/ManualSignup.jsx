import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, ShieldCheck, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { toast } from "react-toastify";

export default function ManualSignup() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setIsSubmitting(true);
    try {
      /**
       * The Spring Auth Service handles the following schema rules[cite: 3041]:
       * 1. Generates 'id' with pattern ^usr_ 
       * 2. Sets 'signupProvider' to "LOCAL" 
       * 3. Sets 'createdAt' as BSON Long [cite: 3049]
       */
      await api.post("/auth/register", {
        username: formData.username,
        email: formData.email,
        password: formData.password
      });
      
      toast.success("Account created! Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join the project observatory">
      <form onSubmit={handleSignup} className="space-y-4">
        <div className="relative group">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
          <input 
            type="text" 
            placeholder="Username" 
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            onChange={e => setFormData({...formData, username: e.target.value})}
            required 
          />
        </div>

        <div className="relative group">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
          <input 
            type="email" 
            placeholder="Email Address" 
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            onChange={e => setFormData({...formData, email: e.target.value})}
            required 
          />
        </div>

        <div className="relative group">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
          <input 
            type="password" 
            placeholder="Secure Password" 
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            onChange={e => setFormData({...formData, password: e.target.value})}
            required 
          />
        </div>

        <div className="relative group">
          <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
          <input 
            type="password" 
            placeholder="Confirm Password" 
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
            required 
          />
        </div>

        <button 
          disabled={isSubmitting}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2 mt-2"
        >
          {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Create Account"}
        </button>

        <p className="text-center text-sm text-slate-500 mt-4">
          By signing up, you agree to the coordination protocols.
        </p>
      </form>
    </AuthLayout>
  );
}