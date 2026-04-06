import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, LogIn } from "lucide-react";
import api from "@/lib/axios"; // your predefined axios instance

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);
  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const res = await api.get("api/auth/me");
        if (isMounted) {
          setUser(res.data);
        }
      } catch (err) {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, []); // IMPORTANT: empty dependency array

  const handleLogout = async () => {
    try {
      await api.post("api/auth/logout");
      setUser(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <nav className="flex justify-between items-center p-6 border-b border-slate-800/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2 font-bold text-2xl text-white">
          <Activity className="text-indigo-500" /> SprintSense
        </div>

        <div className="flex items-center gap-4">
          {loading ? null : user ? (
          <>
          {user?.profilePhotoUrl && !imgError ? (
  <img
    src={user.profilePhotoUrl}
    alt="profile"
    referrerPolicy="no-referrer"
    onError={() => setImgError(true)}
    className="w-9 h-9 rounded-full border border-slate-700 object-cover"
  />
) : (
  <div className="w-9 h-9 rounded-full border border-slate-700 bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
    {user?.username?.charAt(0)?.toUpperCase() || "U"}
  </div>
)}
            
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-6 py-2 bg-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 px-6 py-2 bg-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20"
            >
              <LogIn size={16} /> Login
            </Link>
          )}
        </div>
      </nav>

      <main className="max-w-4xl mx-auto pt-32 text-center relative z-10">
        <h1 className="text-7xl font-extrabold text-white mb-6 tracking-tighter">
          Awareness is <span className="text-indigo-500">Project Reality.</span>
        </h1>
        <p className="text-slate-400 text-xl mb-12">
          The first coordination observatory for real-time teams.
        </p>

        <Link
          to="/projects"
          className="px-10 py-4 bg-white text-slate-950 rounded-full font-bold text-lg hover:bg-slate-200 transition-all"
        >
          Start Building with Intelligence
        </Link>
      </main>
    </div>
  );
}