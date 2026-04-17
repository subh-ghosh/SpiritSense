import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { Users, FolderGit2, LogOut, Settings2, Loader2, UserCog, Archive, Activity, Edit, Trash2, X, ChevronRight, CheckCircle2, CircleDashed, BarChart2 } from "lucide-react";
import ProjectDashboard from "@/pages/ProjectDashboard";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("projects");
  const navigate = useNavigate();
  const adminData = JSON.parse(localStorage.getItem("adminData") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("adminData");
    navigate("/admin/login");
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-10 shadow-xl">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 text-rose-500 font-bold text-xl mb-1">
            <Settings2 className="w-6 h-6" /> System Admin
          </div>
          <p className="text-slate-400 text-sm">@{adminData.adminUsername || "admin"}</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab("projects")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'projects' ? 'bg-rose-500/10 text-rose-400' : 'hover:bg-slate-800 text-slate-400'}`}
          >
            <FolderGit2 className="w-5 h-5" /> Projects
          </button>
          <button 
            onClick={() => setActiveTab("users")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'users' ? 'bg-rose-500/10 text-rose-400' : 'hover:bg-slate-800 text-slate-400'}`}
          >
            <Users className="w-5 h-5" /> Users
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-all text-sm font-semibold">
                <LogOut className="w-4 h-4" /> Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        {activeTab === "projects" && <ProjectsView />}
        {activeTab === "users" && <UsersView />}
      </main>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// ── LEVEL 1: ALL PROJECTS VIEW ────────────────────────────────────────────
// ──────────────────────────────────────────────────────────────────────────

function ProjectsView() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("active");
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/api/admin/dashboard/projects");
      setProjects(res.data);
    } catch (err) {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter(p => filter === "active" ? !p.archived : p.archived);

  // Drill down to Level 2
  if (selectedProject) {
    return <ProjectDetailsView project={selectedProject} onBack={() => setSelectedProject(null)} />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <FolderGit2 className="w-8 h-8 text-rose-500" /> Project Matrix
        </h2>
        <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800 shadow-sm">
          <button onClick={() => setFilter("active")} className={`px-4 py-2 rounded-md text-sm font-semibold transition-all flex items-center gap-2 ${filter === 'active' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>
            <Activity className="w-4 h-4"/> Active
          </button>
          <button onClick={() => setFilter("archived")} className={`px-4 py-2 rounded-md text-sm font-semibold transition-all flex items-center gap-2 ${filter === 'archived' ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>
            <Archive className="w-4 h-4"/> Archived
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-rose-500" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((proj) => (
            <div key={proj.id} onClick={() => setSelectedProject(proj)} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-rose-500/50 cursor-pointer transition-all shadow-lg group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-bl-full -z-0 transition-transform group-hover:scale-110" />
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-white group-hover:text-rose-400 transition-colors mb-2 truncate">{proj.name}</h3>
                <p className="text-slate-500 text-xs font-mono mb-4 truncate">ID: {proj.id}</p>
                <div className="flex justify-between items-center border-t border-slate-800 pt-4">
                  <span className="text-slate-400 text-sm font-medium">By: {proj.createdBy ? proj.createdBy.substring(0, 8) + "..." : "System"}</span>
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-rose-400 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </div>
          ))}
          {filteredProjects.length === 0 && (
            <div className="col-span-full p-12 border-2 border-dashed border-slate-800 rounded-2xl text-center bg-slate-900/50">
              <FolderGit2 className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-lg font-medium">No projects found in this category.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// ── LEVEL 2: PROJECT DETAILS (SPRINTS & MEMBERS) ──────────────────────────
// ──────────────────────────────────────────────────────────────────────────

function ProjectDetailsView({ project, onBack }) {
  const [members, setMembers] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [loadingSprints, setLoadingSprints] = useState(true);
  
  // Drill down to Level 3
  const [selectedSprint, setSelectedSprint] = useState(null);

  useEffect(() => {
    fetchMembers();
    fetchSprints();
  }, [project.id]);

  const fetchMembers = async () => {
    try {
      const res = await api.get(`/api/admin/dashboard/projects/${project.id}/members`);
      setMembers(res.data);
    } catch (err) {
      toast.error("Failed to load members");
    } finally {
      setLoadingMembers(false);
    }
  };

  const fetchSprints = async () => {
    try {
      const res = await api.get(`/api/admin/dashboard/projects/${project.id}/sprints`);
      
      // 🚀 Add sequential sprintNumber based on order
      const sequencedSprints = res.data.map((sprint, index) => ({
        ...sprint,
        sprintNumber: index + 1
      }));
      
      setSprints(sequencedSprints);
    } catch (err) {
      toast.error("Failed to load sprints");
    } finally {
      setLoadingSprints(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "N/A";
    return new Date(Number(timestamp)).toLocaleDateString();
  };

  if (selectedSprint) {
    return <SprintTasksView project={project} sprint={selectedSprint} onBack={() => setSelectedSprint(null)} />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in slide-in-from-right-4 duration-300">
      <button onClick={onBack} className="text-slate-400 hover:text-white text-sm font-semibold flex items-center gap-2 mb-2 transition-colors">
        &larr; Back to Projects
      </button>
      
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-lg flex justify-between items-center relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
           <FolderGit2 className="w-64 h-64 -mb-12 -mr-12" />
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-white mb-2">{project.name}</h2>
          <p className="text-slate-400">Project ID: <span className="font-mono text-xs ml-1">{project.id}</span></p>
        </div>
        <span className={`px-4 py-1.5 text-xs font-bold rounded-lg uppercase tracking-wider ${project.archived ? 'bg-slate-800 text-slate-400' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
          {project.archived ? "Archived" : "Active Project"}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* --- SPRINTS PANEL --- */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col shadow-lg max-h-[600px]">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 pb-2 border-b border-slate-800">
            <Activity className="w-5 h-5 text-indigo-400" /> Project Sprints
          </h3>
          
          {loadingSprints ? (
            <div className="flex-1 flex justify-center items-center p-8"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>
          ) : (
            <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar">
              {sprints.map(sprint => (
                <div 
                  key={sprint.id} 
                  onClick={() => setSelectedSprint(sprint)}
                  className="p-5 bg-slate-950 rounded-xl border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900 cursor-pointer transition-all group relative overflow-hidden"
                >
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-indigo-400">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                  
                  <div className="flex justify-between items-start mb-3 pr-8">
                    {/* 🚀 Using sequential sprintNumber instead of random titles */}
                    <h4 className="font-bold text-white text-md group-hover:text-indigo-300 transition-colors truncate">
                      Sprint {sprint.sprintNumber}
                    </h4>
                    <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider shrink-0 ml-2 ${
                      sprint.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      sprint.status === 'COMPLETED' ? 'bg-slate-800 text-slate-400 border border-slate-700' :
                      'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {sprint.status || "PLANNED"}
                    </span>
                  </div>
                  
                  {/* Removed Sprint Goal here */}
                  
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mt-2 pt-3 border-t border-slate-800/50">
                    <div className="flex gap-4">
                      <span>Start: <span className="text-slate-300">{formatDate(sprint.startTime)}</span></span>
                      <span>End: <span className="text-slate-300">{formatDate(sprint.endTime)}</span></span>
                    </div>
                  </div>
                </div>
              ))}
              
              {sprints.length === 0 && (
                <div className="p-12 border-2 border-dashed border-slate-800/50 rounded-xl text-center bg-slate-950/50 my-4">
                  <Activity className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-400 font-medium text-lg">No sprints active</p>
                  <p className="text-slate-500 text-sm mt-1">This project hasn't started any sprints yet.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* --- MEMBERS PANEL --- */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col shadow-lg max-h-[600px]">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 pb-2 border-b border-slate-800">
            <Users className="w-5 h-5 text-rose-400" /> Team Members
          </h3>
          
          {loadingMembers ? (
             <div className="flex-1 flex justify-center items-center p-8"><Loader2 className="w-6 h-6 animate-spin text-rose-500" /></div>
          ) : (
            <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar">
              {members.map(m => (
                <div key={m.userId} className="flex justify-between items-center p-4 bg-slate-950 rounded-xl border border-slate-800 hover:border-rose-500/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold text-sm border border-rose-500/20 shrink-0">
                      {m.username ? m.username.charAt(0).toUpperCase() : "?"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-white text-sm truncate">{m.username}</p>
                      <p className="text-xs text-slate-500 truncate">{m.email}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-slate-800 text-slate-300 text-[10px] font-bold rounded-lg uppercase tracking-wider border border-slate-700 ml-2 shrink-0">
                    {m.role}
                  </span>
                </div>
              ))}
              
              {members.length === 0 && (
                 <div className="p-12 border-2 border-dashed border-slate-800/50 rounded-xl text-center bg-slate-950/50 my-4">
                   <Users className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                   <p className="text-slate-400 font-medium text-lg">No members found</p>
                 </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// ── LEVEL 3: SPRINT TASKS VIEW ────────────────────────────────────────────
// ──────────────────────────────────────────────────────────────────────────

function SprintTasksView({ project, sprint, onBack }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("tasks"); // New tab controller

  useEffect(() => {
    fetchTasks();
  }, [sprint.id]);

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/api/admin/dashboard/projects/${project.id}/sprints/${sprint.id}/tasks`);
      setTasks(res.data);
    } catch (err) {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority?.toUpperCase()) {
      case 'HIGH': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      case 'MEDIUM': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'LOW': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      default: return 'text-slate-400 bg-slate-800 border-slate-700';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-2 mb-2">
        <button onClick={onBack} className="text-slate-400 hover:text-white text-sm font-semibold flex items-center gap-1 transition-colors">
          &larr; Back to Sprints
        </button>
      </div>
      
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-lg border-l-4 border-l-indigo-500">
        <div className="flex justify-between items-start gap-4">
          <div className="min-w-0">
            <p className="text-indigo-400 font-bold text-xs mb-2 uppercase tracking-wider flex items-center gap-2">
               <FolderGit2 className="w-3 h-3" /> {project.name}
            </p>
            {/* 🚀 Using sprintNumber here too */}
            <h2 className="text-3xl font-bold text-white mb-2 truncate">Sprint {sprint.sprintNumber}</h2>
            {/* Removed sprint.goal from here */}
          </div>
          <span className="px-4 py-1.5 bg-slate-950 text-slate-300 text-xs font-bold rounded-lg uppercase tracking-wider border border-slate-800 shrink-0 shadow-inner">
            {sprint.status || "PLANNED"}
          </span>
        </div>
      </div>

      <div className="flex gap-6 border-b border-slate-800 mb-6 px-2">
        <button 
           onClick={() => setActiveTab("tasks")}
           className={`pb-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 ${activeTab === "tasks" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-slate-300"}`}
        ><CheckCircle2 className="w-4 h-4" /> Task Roster</button>
        <button 
           onClick={() => setActiveTab("analytics")}
           className={`pb-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 ${activeTab === "analytics" ? "border-rose-500 text-rose-400" : "border-transparent text-slate-500 hover:text-slate-300"}`}
        ><BarChart2 className="w-4 h-4" /> Project Analytics & Reports</button>
      </div>

      {activeTab === "tasks" ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in fade-in duration-300">
          <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Sprint Tasks
            </h3>
            <span className="bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-xs font-bold border border-indigo-500/20">
              {tasks.length} Tasks
            </span>
          </div>

          {loading ? (
            <div className="flex justify-center p-16"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
          ) : (
            <div className="divide-y divide-slate-800/50 bg-slate-900">
              {tasks.map(task => (
                <div key={task.id} className="p-6 hover:bg-slate-800/40 transition-colors flex gap-4 items-start group">
                  {task.status === 'DONE' || task.status === 'COMPLETED' ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5 opacity-80" />
                  ) : (
                    <CircleDashed className="w-6 h-6 text-slate-600 shrink-0 mt-0.5 group-hover:text-indigo-400 transition-colors" />
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className={`text-lg font-bold truncate ${task.status === 'DONE' || task.status === 'COMPLETED' ? 'text-slate-500 line-through' : 'text-slate-100'}`}>
                        {task.title}
                      </h4>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${getPriorityColor(task.priority)} shrink-0`}>
                        {task.priority || "NORMAL"}
                      </span>
                    </div>
                    
                    <p className="text-sm text-slate-400 mb-4">{task.description || "No description provided."}</p>
                    
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                      <span className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                        Status: <span className={task.status === 'DONE' || task.status === 'COMPLETED' ? 'text-emerald-400 font-bold ml-1' : 'text-slate-300 font-bold ml-1'}>{task.status || "TODO"}</span>
                      </span>
                      {task.assigneeId && (
                        <span className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                          <UserCog className="w-3.5 h-3.5 text-slate-400" />
                          Assignee: <span className="text-indigo-300 font-mono ml-0.5">{task.assigneeId.substring(0, 8)}...</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {tasks.length === 0 && (
                <div className="p-20 text-center">
                  <CheckCircle2 className="w-16 h-16 text-slate-700 mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-bold text-slate-300 mb-1">No tasks assigned</h3>
                  <p className="text-slate-500">The team hasn't added any tasks to this sprint yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl animate-in fade-in duration-300">
           <ProjectDashboard sprint={sprint} projectId={project.id} isAdmin={true} />
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// ── USERS VIEW (ALL USERS MANAGEMENT) ─────────────────────────────────────
// ──────────────────────────────────────────────────────────────────────────

function UsersView() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/api/admin/dashboard/users");
      setUsers(res.data);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    
    try {
      await api.delete(`/api/admin/dashboard/users/${userId}`);
      toast.success("User deleted successfully");
      setUsers(users.filter(u => u.id !== userId));
    } catch (err) {
      toast.error("Failed to delete user");
    }
  };

  const openEditModal = (user) => {
    setEditingUser({ ...user });
    setIsEditModalOpen(true);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.put(`/api/admin/dashboard/users/${editingUser.id}`, editingUser);
      toast.success("User updated successfully");
      setIsEditModalOpen(false);
      fetchUsers(); 
    } catch (err) {
      toast.error("Failed to update user");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <Users className="w-8 h-8 text-rose-500" /> System Users
        </h2>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-rose-500" /></div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                  <th className="p-5 font-semibold">User Details</th>
                  <th className="p-5 font-semibold">Role</th>
                  <th className="p-5 font-semibold">Status</th>
                  <th className="p-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="p-5">
                      <div className="font-bold text-slate-200">{user.username}</div>
                      <div className="text-sm text-slate-500 mt-0.5">{user.email}</div>
                    </td>
                    <td className="p-5">
                      <span className="px-3 py-1 bg-slate-950 border border-slate-700 text-slate-300 text-[10px] font-bold rounded-lg uppercase tracking-wider shadow-inner">
                        {user.role || "USER"}
                      </span>
                    </td>
                    <td className="p-5">
                      {(user.isActive || user.active) ? (
                        <span className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.5)]" /> Active
                        </span>
                      ) : (
                        <span className="flex items-center gap-2 text-slate-500 text-sm font-semibold">
                          <span className="w-2 h-2 rounded-full bg-slate-600" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="p-5 flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openEditModal(user)}
                        className="p-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white rounded-lg transition-all border border-indigo-500/20 hover:border-transparent"
                        title="Edit User"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded-lg transition-all border border-rose-500/20 hover:border-transparent"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="p-12 text-center text-slate-500 font-medium text-lg">No users found in the system.</div>}
          </div>
        </div>
      )}

      {/* --- EDIT USER MODAL --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/80">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <UserCog className="w-5 h-5 text-indigo-400" /> Edit User Profile
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white hover:rotate-90 transition-all p-1 rounded-md hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Username</label>
                <input 
                  type="text" 
                  value={editingUser.username || ""} 
                  onChange={e => setEditingUser({...editingUser, username: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Email Address</label>
                <input 
                  type="email" 
                  value={editingUser.email || ""} 
                  onChange={e => setEditingUser({...editingUser, email: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-400 outline-none cursor-not-allowed"
                  disabled
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">System Role</label>
                <select 
                  value={editingUser.role || "USER"} 
                  onChange={e => setEditingUser({...editingUser, role: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value="USER">Standard User</option>
                  <option value="MODERATOR">Moderator</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <input 
                  type="checkbox" 
                  id="isActive"
                  checked={editingUser.isActive || editingUser.active || false}
                  onChange={e => setEditingUser({...editingUser, isActive: e.target.checked})}
                  className="w-5 h-5 rounded border-slate-700 text-indigo-500 focus:ring-indigo-500/50 bg-slate-900 cursor-pointer"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-slate-300 cursor-pointer select-none">
                  Account is Active (Can Login)
                </label>
              </div>

              <div className="pt-6 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex justify-center items-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}