import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Lock, CheckCircle2, Loader2 } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import api from "@/lib/axios";
import { toast } from "react-toastify";

export default function UpdatePassword() {
  const [passwords, setPasswords] = useState({ newPassword: "", confirmPassword: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("Passwords do not match.");
    }

    setIsSubmitting(true);
    try {
      await api.post("api/auth/update-password", {
        email: location.state?.email,
        otp: location.state?.otp,
        password: passwords.newPassword
      });
      toast.success("Password updated! Please login.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="New Password" subtitle="Set a secure password for your account">
      <form onSubmit={handleUpdate} className="space-y-4">
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
          <input 
            type="password" 
            placeholder="New Password" 
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
            required 
          />
        </div>
        <div className="relative">
          <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
          <input 
            type="password" 
            placeholder="Confirm New Password" 
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
            required 
          />
        </div>
        <button 
          disabled={isSubmitting}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2"
        >
          {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Update Password"}
        </button>
      </form>
    </AuthLayout>
  );
}