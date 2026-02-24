import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Activity, UserPlus } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";

export default function SignUp() {
  const handleGoogleSignup = () => {
    // Add '/api/auth' to the path so the Gateway knows to proxy it to Spring Auth
    window.location.href = `${import.meta.env.VITE_GATEWAY_URL}/api/auth/oauth2/authorization/google`;
  };

  return (
    <AuthLayout title="Join SprintSense" subtitle="The first observatory for team coordination">
      <div className="space-y-6">
        {/* Google Data Provider Flow */}
        <button
            className="mt-4 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-zinc-800 bg-none hover:bg-accent hover:text-accent-foreground h-10 px-4 w-full text-white py-6"
            type="button"
            onClick={handleGoogleSignup}
          >
            <span className="mr-2">
              <svg stroke="currentColor" fill="currentColor" strokeWidth="0" version="1.1" viewBox="0 0 48 48" className="h-5 w-5" xmlns="http://www.w3.org/2000/svg">
                <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12
c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24
c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
                <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657
C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
                <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36
c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
                <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571
c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
              </svg>
            </span>
            <span>Sign Up With Google</span>
          </button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-800"></span></div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0f172a] px-4 text-slate-500 font-semibold tracking-widest">Or manual signup</span>
          </div>
        </div>

        {/* Manual Signup leads to a standard form */}
        <Link 
          to="/register-manual"
          className="w-full flex items-center justify-center gap-2 py-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-white font-semibold rounded-2xl transition-all"
        >
          <UserPlus className="w-5 h-5" />
          Create with Email
        </Link>

        <p className="text-center text-sm text-slate-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-bold">
            Sign In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}