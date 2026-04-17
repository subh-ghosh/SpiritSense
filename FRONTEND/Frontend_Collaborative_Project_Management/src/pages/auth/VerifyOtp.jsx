import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, Loader2 } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import api from "@/lib/axios";
import { toast } from "react-toastify";

export default function VerifyOTP() {
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!email) return navigate("/forgot-password");
    
    setIsSubmitting(true);
    try {
      await api.post("api/auth/verify-otp", { email, otp });
      toast.success("Identity verified successfully.");
      // Navigate to final update page
      navigate("/update-password", { state: { email, otp } });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Verify Identity" subtitle={`Code sent to ${email}`}>
      <form onSubmit={handleVerify} className="space-y-6">
        <div className="relative">
          <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="6-Digit Code" 
            maxLength="6"
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white text-center tracking-[0.5em] text-xl font-bold focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required 
          />
        </div>
        <button 
          disabled={isSubmitting}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2"
        >
          {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : "Verify Code"}
        </button>
        <p className="text-center text-sm text-slate-500">
          Didn't receive a code? <button type="button" className="text-indigo-400 hover:underline">Resend</button>
        </p>
      </form>
    </AuthLayout>
  );
}