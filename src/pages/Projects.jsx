import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Activity, FolderOpen, Plus, Clock, Users, ArrowLeft, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { Trash2 } from "lucide-react";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import AddMemberModal from "@/components/projects/AddMemberModal";
import {useAuth} from '@/context/AuthContext';

export default function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects]               = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [showCreate, setShowCreate]           = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const {user,logout}= useAuth();
  
  const fetchProjects = async () => {
    try {
      const res = await api.get("/api/projects",  { headers: { 'x-user-id': user.userId } });
      console.log(res.data);
      setProjects(res.data);
    } catch(error){
      console.log(res.error.data);
      toast.error("Failed to load projects");
    }
    finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
  if (window.confirm("Are you sure you want to log out?")) {
    logout();
    navigate('/login');
    toast.success("Logged out successfully");
  }
};
  const handleDeleteProject = async (projectId) => {
  if (!window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;

  try {
    await api.delete(`/api/projects/${projectId}`, {
      headers: { 'x-user-id': user.userId }
    });
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    toast.success("Project deleted successfully");
  } catch (error) {
    toast.error("Failed to delete project");
    console.error(error);
  }
};

  // useEffect(() => { fetchProjects(); }, []);
  useEffect(() => {
  if (user?.userId) {
    fetchProjects();
  }
}, [user]);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex">

      {/* Sidebar — same as Dashboard */}
      <aside className="w-64 border-r border-slate-800/60 bg-slate-950/50 backdrop-blur-xl p-6 flex flex-col gap-8">
  <div className="flex items-center gap-2 font-bold text-xl text-white">
    <Activity className="text-indigo-500 w-6 h-6" /> SprintSense
  </div>
  
  <nav className="space-y-1 flex-1"> {/* Added flex-1 to push footer down */}
    <SidebarItem 
      icon={<ArrowLeft size={18} />} 
      label="Back to Dashboard" 
      onClick={() => navigate('/dashboard')} 
    />
    <SidebarItem 
      icon={<FolderOpen size={18} />} 
      label="Projects" 
      active 
    />
  </nav>

  {/* Logout Button Section */}
  <div className="pt-6 border-t border-slate-800/60">
    <SidebarItem 
      icon={<LogOut size={18} className="text-red-500" />} 
      label="Logout" 
      onClick={handleLogout}
    />
  </div>
</aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-y-auto">

        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Projects</h1>
            <p className="text-slate-400">Manage your workspaces and teams</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        </header>

        {/* Projects Grid */}
        {loading ? (
          <div className="text-slate-500 text-sm py-20 text-center">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-3xl">
            <FolderOpen className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500">No projects yet.</p>
            <button
              onClick={() => setShowCreate(true)}
              className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm font-bold transition-colors"
            >
              + Create your first project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500/40 transition-all group backdrop-blur-md"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-indigo-600/20 rounded-xl border border-indigo-500/20">
                    <FolderOpen className="w-4 h-4 text-indigo-400" />
                  </div>
                  <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-lg font-medium">
                    {project.userRole}
                  </span>
                </div>

                <h3 className="text-white font-bold text-base mb-1">{project.name}</h3>
                <p className="text-slate-500 text-xs mb-4 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(project.createdAt).toLocaleDateString()}
                </p>

                {project.userRole === "OWNER" && (
  <div className="flex items-center gap-4">
    <button
      onClick={() => setSelectedProject(project)}
      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition-colors font-medium"
    >
      <Users className="w-3.5 h-3.5" /> Add Member
    </button>
    
    <button
      onClick={() => handleDeleteProject(project.id)}
      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-400 transition-colors font-medium"
    >
      <Trash2 className="w-3.5 h-3.5" /> Delete
    </button>
  </div>
)}
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreated={(newProject) => {
            setProjects((prev) => [newProject, ...prev]);
            setShowCreate(false);
          }}
        />
      )}

      {selectedProject && (
        <AddMemberModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </div>
  );
}

function SidebarItem({ icon, label, active = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${
        active
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
          : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
      }`}
    >
      {icon}
      <span className="text-sm font-bold">{label}</span>
    </div>
  );
}

