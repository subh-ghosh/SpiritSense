import React from "react";
import { ArrowLeft, MessageSquare, Users, LayoutDashboard, CheckSquare } from "lucide-react";

const Sidebar = ({ activeTab, setActiveTab, sprint, onBack, userRole }) => {
  return (
    <div className="w-64 bg-slate-950/80 backdrop-blur-xl border-r border-slate-800/60 p-6 flex flex-col gap-6">
      
      <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-semibold">
        <ArrowLeft className="w-4 h-4" /> All Sprints
      </button>
      
      <div className="pb-4 border-b border-slate-800/60">
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider mb-2 inline-block ${sprint.status === 'ACTIVE' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
            {sprint.status}
        </span>
        <h2 className="text-xl font-bold text-white tracking-tight">Sprint {sprint.sprintNumber}</h2>
      </div>

      <div className="space-y-2 mt-2 flex-1">
        {/* Everyone sees their own tasks */}
        <SidebarBtn icon={<CheckSquare size={18}/>} label="My Tasks" active={activeTab === "my-tasks"} onClick={() => setActiveTab("my-tasks")} />
        
        {/* Only OWNERS see the assign tasks menu */}
        {userRole === "OWNER" && (
            <SidebarBtn icon={<Users size={18}/>} label="Assign Tasks" active={activeTab === "members"} onClick={() => setActiveTab("members")} />
        )}
        
        <SidebarBtn icon={<MessageSquare size={18}/>} label="Chatroom" active={activeTab === "chat"} onClick={() => setActiveTab("chat")} />
        <SidebarBtn icon={<LayoutDashboard size={18}/>} label="Dashboard" active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} />
      </div>
    </div>
  );
};

function SidebarBtn({ icon, label, active, onClick }) {
    return (
        <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm ${active ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}>
            {icon} {label}
        </button>
    )
}
export default Sidebar;