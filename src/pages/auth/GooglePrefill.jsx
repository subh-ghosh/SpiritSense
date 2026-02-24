import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Lock, CheckCircle, Loader2, User, Mail } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import api from "@/lib/axios";
import { toast } from "react-toastify";

export default function GooglePrefill() {
  const navigate = useNavigate();
  const location = useLocation();
  const [passwords, setPasswords] = useState({ password: "", confirm: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Extract data from URL Search Params [cite: 2915]
  const queryParams = new URLSearchParams(location.search);
  const googleData = {
    name: decodeURIComponent(queryParams.get("name") || ""),
    email: queryParams.get("email") || "",
    photoUrl: decodeURIComponent(queryParams.get("photo") || "")
  };

  const handleCompleteSignup = async (e) => {
    e.preventDefault();
    if (passwords.password !== passwords.confirm) {
      return toast.error("Passwords do not match");
    }

    setIsSubmitting(true);
    try {
      const payload={
        username: googleData.name,
        email: googleData.email,
        password: passwords.password,
        profilePhotoUrl: googleData.photoUrl,
        provider: "GOOGLE_PROFILE" // Matches users collection schema [cite: 1861, 2753]
      }
      console.log("Payload for registration:", payload); // Debug log for payload structure
      // POST to Spring /auth/register via Node Gateway [cite: 2916, 2917]
      await api.post("/api/auth/register",payload );
      
      toast.success("Account secured successfully!");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Finalize Account" subtitle="Set your password to complete registration">
      <div className="flex flex-col items-center mb-8">
        <div className="relative">
          <img 
          referrerPolicy="no-referrer"
            src={googleData.photoUrl} 
            className="w-20 h-20 rounded-full border-4 border-indigo-500/30 shadow-2xl object-cover" 
            alt="Profile" 
          />
          <div className="absolute -bottom-1 -right-1 bg-indigo-600 rounded-full p-1.5 border-2 border-slate-950">
            <CheckCircle className="w-3 h-3 text-white" />
          </div>
        </div>
        <h3 className="text-white font-bold text-xl mt-4">{googleData.name}</h3>
        <p className="text-slate-500 text-sm">{googleData.email}</p>
      </div>

      <form onSubmit={handleCompleteSignup} className="space-y-4">
        <div className="relative group">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
          <input 
            type="password" 
            placeholder="New Password" 
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            onChange={e => setPasswords({...passwords, password: e.target.value})}
            required
          />
        </div>
        <div className="relative group">
          <CheckCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
          <input 
            type="password" 
            placeholder="Confirm Password" 
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
            onChange={e => setPasswords({...passwords, confirm: e.target.value})}
            required
          />
        </div>
        <button 
          disabled={isSubmitting}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex justify-center items-center"
        >
          {isSubmitting ? <Loader2 className="animate-spin w-6 h-6" /> : "Complete Registration"}
        </button>
      </form>
    </AuthLayout>
  );
}