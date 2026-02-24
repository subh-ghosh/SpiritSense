import React from "react";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  Activity
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  // Mock data representing the "Awareness Engine" output [cite: 5, 33]
  const projectHealth = {
    score: 82,
    status: "HEALTHY",
    blockers: 2,
    activeSprints: 1
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-slate-800/60 bg-slate-950/50 backdrop-blur-xl p-6 flex flex-col gap-8">
        <div className="flex items-center gap-2 font-bold text-xl text-white">
          <Activity className="text-indigo-500 w-6 h-6" /> SprintSense
        </div>
        
        <nav className="space-y-1">
          <SidebarItem icon={<LayoutDashboard size={18} />} label="Observatory" active />
          <SidebarItem icon={<Users size={18} />} label="Team Focus" />
          <SidebarItem icon={<Zap size={18} />} label="Live Activity" />
          <SidebarItem icon={<Settings size={18} />} label="Settings" />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Project Observatory</h1>
            <p className="text-slate-400">Monitoring real-time team dynamics</p>
          </div>
          
          <div className="flex items-center gap-4 bg-slate-900/50 p-2 pr-4 rounded-full border border-slate-800">
            <img src={user?.profilePhotoUrl} className="w-8 h-8 rounded-full border border-indigo-500/50" alt="me" />
            <span className="text-sm font-semibold">{user?.username}</span>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard 
            title="Awareness Score" 
            value={`${projectHealth.score}%`} 
            icon={<Activity className="text-indigo-400" />} 
            trend="+4% from last hour"
          />
          <StatCard 
            title="Active Blockers" 
            value={projectHealth.blockers} 
            icon={<AlertTriangle className="text-amber-400" />} 
            color="text-amber-400"
          />
          <StatCard 
            title="Avg. Focus Time" 
            value="4.2h" 
            icon={<Clock className="text-blue-400" />} 
          />
          <StatCard 
            title="Status" 
            value={projectHealth.status} 
            icon={<CheckCircle2 className="text-emerald-400" />} 
            color="text-emerald-400"
          />
        </div>

        {/* Awareness Meter & Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-md">
            <h3 className="text-xl font-bold text-white mb-6">Real-Time Team Health</h3>
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-950/30">
              <p className="text-slate-500 italic">Kafka Activity Stream visualizing...</p>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 backdrop-blur-md">
            <h3 className="text-lg font-bold text-white mb-4">Live Timeline</h3>
            <div className="space-y-6">
              <ActivityItem user="Alex" action="started Task #402" time="2m ago" />
              <ActivityItem user="Sarah" action="blocked by Dep_90" time="15m ago" />
              <ActivityItem user="System" action="recalculated health score" time="1h ago" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Sub-components for a clean layout
function StatCard({ title, value, icon, trend, color = "text-white" }) {
  return (
    <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-slate-800 rounded-lg">{icon}</div>
      </div>
      <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
      <h4 className={`text-2xl font-bold ${color}`}>{value}</h4>
      {trend && <p className="text-xs text-emerald-400 mt-2 font-medium">{trend}</p>}
    </div>
  );
}

function ActivityItem({ user, action, time }) {
  return (
    <div className="flex gap-4 items-start">
      <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
      <div>
        <p className="text-sm text-slate-300">
          <span className="font-bold text-white">{user}</span> {action}
        </p>
        <span className="text-xs text-slate-500">{time}</span>
      </div>
    </div>
  );
}

function SidebarItem({ icon, label, active = false }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${
      active ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
    }`}>
      {icon}
      <span className="text-sm font-bold">{label}</span>
    </div>
  );
}