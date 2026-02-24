import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { Mail, ArrowLeft, Loader2 } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import api from "@/lib/axios";
import { toast } from "react-toastify";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // POST request to Spring Auth via Node Gateway
      await api.post("api/auth/forgot-password", { email });
      toast.info("Verification code sent to your email.");
      // State is passed to VerifyOTP to maintain context
      navigate("/verify-otp", { state: { email } });
    } catch (err) {
      const msg = err.response?.data?.message || "Could not process request. Please try again.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Recover Account" subtitle="Enter your email to receive a reset code">
      <form onSubmit={handleSendOTP} className="space-y-6">
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
          <input 
            type="email" 
            placeholder="Email Address" 
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
          />
        </div>
        <button 
          disabled={isSubmitting}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2"
        >
          {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Send Reset Code"}
        </button>
        <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </Link>
      </form>
    </AuthLayout>
  );
}