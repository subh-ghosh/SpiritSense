import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { AuthProvider } from "@/context/AuthContext";

import AdminLogin from "@/pages/admin/AdminLogin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import ProjectPage from "@/pages/ProjectPage";
import Home from "@/pages/Home";
import Login from "@/pages/auth/Login";
import SignUp from "@/pages/auth/SignUp";
import ManualSignup from "@/pages/auth/ManualSignup";
import GooglePrefill from "@/pages/auth/GooglePrefill";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import VerifyOTP from "@/pages/auth/VerifyOTP";
import UpdatePassword from "@/pages/auth/UpdatePassword";
import Projects from "@/pages/Projects";
import ProjectDashboard from "@/pages/ProjectDashboard";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        {/* ToastContainer configured to match SprintSense dark theme */}
        <ToastContainer 
          theme="dark" 
          position="bottom-right" 
          toastStyle={{ backgroundColor: "#111422", border: "1px solid #1f2937", color: "#fff" }}
        />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/register-manual" element={<ManualSignup />} />
          <Route path="/google-prefill" element={<GooglePrefill />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/update-password" element={<UpdatePassword />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectId" element={<ProjectPage />} />
          <Route path="/projects/:projectId/dashboard" element={<ProjectDashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}



