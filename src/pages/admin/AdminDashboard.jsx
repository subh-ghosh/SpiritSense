import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { Users, FolderGit2, LogOut, Settings2, Loader2, UserCog, Archive, Activity, Edit, Trash2, X } from "lucide-react";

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
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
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
      <main className="flex-1 overflow-y-auto p-8">
        {activeTab === "projects" && <ProjectsView />}
        {activeTab === "users" && <UsersView />}
      </main>
    </div>
  );
}

// --- SUB-VIEWS ---

function ProjectsView() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("active"); // 'active' or 'archived'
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

  if (selectedProject) {
    return <ProjectDetailsView project={selectedProject} onBack={() => setSelectedProject(null)} />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-white">Project Matrix</h2>
        <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
          <button onClick={() => setFilter("active")} className={`px-4 py-2 rounded-md text-sm font-semibold transition-all flex items-center gap-2 ${filter === 'active' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Activity className="w-4 h-4"/> Active
          </button>
          <button onClick={() => setFilter("archived")} className={`px-4 py-2 rounded-md text-sm font-semibold transition-all flex items-center gap-2 ${filter === 'archived' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Archive className="w-4 h-4"/> Archived
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-rose-500" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((proj) => (
            <div key={proj.id} onClick={() => setSelectedProject(proj)} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-rose-500/50 cursor-pointer transition-all group">
              <h3 className="text-xl font-bold text-white group-hover:text-rose-400 transition-colors">{proj.name}</h3>
              <p className="text-slate-500 text-sm mt-2">Created by: {proj.createdBy}</p>
            </div>
          ))}
          {filteredProjects.length === 0 && <p className="text-slate-500 col-span-full">No projects found in this category.</p>}
        </div>
      )}
    </div>
  );
}

function ProjectDetailsView({ project, onBack }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMembers();
  }, [project.id]);

  const fetchMembers = async () => {
    try {
      const res = await api.get(`/api/admin/dashboard/projects/${project.id}/members`);
      setMembers(res.data);
    } catch (err) {
      toast.error("Failed to load members");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <button onClick={onBack} className="text-slate-400 hover:text-white text-sm font-semibold flex items-center gap-2 mb-4">
        &larr; Back to Projects
      </button>
      
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl">
        <h2 className="text-3xl font-bold text-white mb-2">{project.name}</h2>
        <p className="text-slate-400">ID: {project.id}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sprints (Mocked as per instruction) */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4">Active Sprints</h3>
          <div className="p-8 border-2 border-dashed border-slate-800 rounded-xl text-center">
            <p className="text-slate-500">Sprints API empty for now.</p>
          </div>
        </div>

        {/* Project Members */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4">Project Members</h3>
          {loading ? (
             <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-rose-500" /></div>
          ) : (
            <div className="space-y-3">
              {members.map(m => (
                <div key={m.userId} className="flex justify-between items-center p-4 bg-slate-950 rounded-xl border border-slate-800">
                  <div>
                    <p className="font-bold text-white">{m.username}</p>
                    <p className="text-xs text-slate-500">{m.email}</p>
                  </div>
                  <span className="px-3 py-1 bg-rose-500/10 text-rose-400 text-xs font-bold rounded-lg uppercase tracking-wider">
                    {m.role}
                  </span>
                </div>
              ))}
              {members.length === 0 && <p className="text-slate-500 text-center">No members found.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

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
      setUsers(users.filter(u => u.id !== userId)); // Remove from UI
    } catch (err) {
      toast.error("Failed to delete user");
    }
  };

  const openEditModal = (user) => {
    setEditingUser({ ...user }); // Clone object to avoid mutating state directly
    setIsEditModalOpen(true);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await api.put(`/api/admin/dashboard/users/${editingUser.id}`, editingUser);
      toast.success("User updated successfully");
      setIsEditModalOpen(false);
      fetchUsers(); // Refresh the list to get new data
    } catch (err) {
      toast.error("Failed to update user");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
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
                <tr className="bg-slate-950/50 border-b border-slate-800 text-slate-400 text-sm uppercase tracking-wider">
                  <th className="p-4 font-semibold">User</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="p-4">
                      <div className="font-bold text-white">{user.username}</div>
                      <div className="text-sm text-slate-500">{user.email}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 bg-slate-800 text-slate-300 text-xs font-bold rounded-lg uppercase tracking-wider">
                        {user.role || "USER"}
                      </span>
                    </td>
                    <td className="p-4">
  {(user.isActive || user.active) ? (
    <span className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Active
    </span>
  ) : (
    <span className="flex items-center gap-2 text-slate-500 text-sm font-semibold">
      <span className="w-2 h-2 rounded-full bg-slate-500" /> Inactive
    </span>
  )}
</td>
                    <td className="p-4 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openEditModal(user)}
                        className="p-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white rounded-lg transition-colors"
                        title="Edit User"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded-lg transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="p-8 text-center text-slate-500">No users found.</div>}
          </div>
        </div>
      )}

      {/* --- EDIT USER MODAL --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <UserCog className="w-5 h-5 text-indigo-400" /> Edit User
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Username</label>
                <input 
                  type="text" 
                  value={editingUser.username || ""} 
                  onChange={e => setEditingUser({...editingUser, username: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
                <input 
                  type="email" 
                  value={editingUser.email || ""} 
                  onChange={e => setEditingUser({...editingUser, email: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Role</label>
                <select 
                  value={editingUser.role || "USER"} 
                  onChange={e => setEditingUser({...editingUser, role: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all appearance-none"
                >
                  <option value="USER">User</option>
                  <option value="MODERATOR">Moderator</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input 
                  type="checkbox" 
                  id="isActive"
                  checked={editingUser.isActive || false}
                  onChange={e => setEditingUser({...editingUser, isActive: e.target.checked})}
                  className="w-5 h-5 rounded border-slate-700 text-indigo-500 focus:ring-indigo-500/50 bg-slate-950"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-slate-300 cursor-pointer">
                  Account is Active
                </label>
              </div>

              <div className="pt-6 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all flex justify-center items-center gap-2"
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