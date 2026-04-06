import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, FolderOpen, Plus, Clock, Users, ArrowLeft, LogOut, AlertTriangle, Trash2, Archive, ArchiveRestore } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import AddMemberModal from "@/components/projects/AddMemberModal";
import { useAuth } from '@/context/AuthContext';

// ── Confirm Modal ─────────────────────────────────────────────────────────────
function ConfirmModal({ title, message, confirmLabel = "Confirm", danger = false, onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onCancel}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm p-7 shadow-2xl"
        >
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${danger ? "bg-red-500/10 border border-red-500/20" : "bg-indigo-500/10 border border-indigo-500/20"}`}>
            <AlertTriangle className={`w-5 h-5 ${danger ? "text-red-400" : "text-indigo-400"}`} />
          </div>

          <h3 className="text-white font-bold text-lg mb-2 tracking-tight">{title}</h3>
          <p className="text-slate-400 text-sm mb-7 leading-relaxed">{message}</p>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold transition-all"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 py-3 rounded-2xl text-white text-sm font-bold transition-all ${
                danger
                  ? "bg-red-600 hover:bg-red-500 shadow-lg shadow-red-600/20"
                  : "bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/20"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects]                 = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [viewMode, setViewMode]                 = useState("active"); // "active" or "archived"
  const [showCreate, setShowCreate]             = useState(false);
  const [selectedProject, setSelectedProject]   = useState(null);
  const [logoutConfirm, setLogoutConfirm]       = useState(false);
  const [deleteConfirm, setDeleteConfirm]       = useState(null);
  const [archiveConfirm, setArchiveConfirm]     = useState(null); 
  const [unarchiveConfirm, setUnarchiveConfirm] = useState(null); // <-- Added unarchive state
  const { user, logout } = useAuth();

  const fetchProjects = async () => {
    try {
      const res = await api.get("/api/projects", { headers: { 'x-user-id': user.userId } });
      setProjects(res.data);
    } catch (error) {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLogoutConfirm(false);
    await logout();
    navigate('/login');
    toast.success("Logged out successfully");
  };

  const handleDeleteProject = async () => {
    if (!deleteConfirm) return;
    try {
      await api.delete(`/api/projects/${deleteConfirm.id}`, {
        headers: { 'x-user-id': user.userId }
      });
      setProjects((prev) => prev.filter((p) => p.id !== deleteConfirm.id));
      toast.success("Project deleted");
    } catch (error) {
      toast.error("Failed to delete project");
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleArchiveProject = async () => {
    if (!archiveConfirm) return;
    try {
      await api.put(`/api/projects/${archiveConfirm.id}/archive`, {}, {
        headers: { 'x-user-id': user.userId }
      });
      // Update the project's state instead of deleting it from the array
      setProjects((prev) => prev.map((p) => p.id === archiveConfirm.id ? { ...p, archived: true, isArchived: true } : p));
      toast.success("Project archived successfully");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to archive project");
    } finally {
      setArchiveConfirm(null);
    }
  };

  const handleUnarchiveProject = async () => {
    if (!unarchiveConfirm) return;
    try {
      await api.put(`/api/projects/${unarchiveConfirm.id}/unarchive`, {}, {
        headers: { 'x-user-id': user.userId }
      });
      // Update the project's state back to active
      setProjects((prev) => prev.map((p) => p.id === unarchiveConfirm.id ? { ...p, archived: false, isArchived: false } : p));
      toast.success("Project unarchived successfully");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to unarchive project");
    } finally {
      setUnarchiveConfirm(null);
    }
  };

  useEffect(() => {
    if (user?.userId) fetchProjects();
  }, [user]);

  // Safely check both Jackson serialization possibilities
  const activeProjects = projects.filter(p => !p.archived && !p.isArchived);
  const archivedProjects = projects.filter(p => p.archived || p.isArchived);
  
  const displayedProjects = viewMode === "active" ? activeProjects : archivedProjects;

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex">

      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800/60 bg-slate-950/50 backdrop-blur-xl p-6 flex flex-col gap-8">
        <div className="flex items-center gap-2 font-bold text-xl text-white">
          <Activity className="text-indigo-500 w-6 h-6" /> SprintSense
        </div>

        <nav className="space-y-1 flex-1">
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

        <div className="pt-6 border-t border-slate-800/60">
          <SidebarItem
            icon={<LogOut size={18} className="text-red-400" />}
            label="Logout"
            onClick={() => setLogoutConfirm(true)}
          />
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-y-auto">

        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Projects</h1>
            <p className="text-slate-400 text-sm mt-1">Manage your workspaces and teams</p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Toggle Active / Archived */}
            <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1">
              <button 
                onClick={() => setViewMode("active")}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${viewMode === "active" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"}`}
              >
                Active ({activeProjects.length})
              </button>
              <button 
                onClick={() => setViewMode("archived")}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${viewMode === "archived" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-300"}`}
              >
                Archived ({archivedProjects.length})
              </button>
            </div>

            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-600/20"
            >
              <Plus className="w-4 h-4" /> New Project
            </button>
          </div>
        </header>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : displayedProjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24 border-2 border-dashed border-slate-800 rounded-3xl"
          >
            <div className="w-16 h-16 bg-slate-800/60 rounded-2xl flex items-center justify-center mx-auto mb-4">
              {viewMode === "active" ? <FolderOpen className="w-8 h-8 text-slate-600" /> : <Archive className="w-8 h-8 text-slate-600" />}
            </div>
            <p className="text-slate-500 font-medium mb-1">
              {viewMode === "active" ? "No active projects." : "No archived projects."}
            </p>
            {viewMode === "active" && (
              <>
                <p className="text-slate-600 text-sm mb-5">Create your first project to get started</p>
                <button
                  onClick={() => setShowCreate(true)}
                  className="text-indigo-400 hover:text-indigo-300 text-sm font-bold transition-colors"
                >
                  + Create your first project
                </button>
              </>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedProjects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={i}
                onAddMember={() => setSelectedProject(project)}
                onArchive={() => setArchiveConfirm(project)} 
                onUnarchive={() => setUnarchiveConfirm(project)} // Pass unarchive
                onDelete={() => setDeleteConfirm(project)}
              />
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
            setViewMode("active"); // Jump to active tab if they create a new one
          }}
        />
      )}

      {selectedProject && (
        <AddMemberModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}

      {logoutConfirm && (
        <ConfirmModal
          title="Log out?"
          message="You'll need to sign in again to access your projects."
          confirmLabel="Log out"
          danger
          onConfirm={handleLogout}
          onCancel={() => setLogoutConfirm(false)}
        />
      )}

      {archiveConfirm && (
        <ConfirmModal
          title="Archive project?"
          message={`"${archiveConfirm.name}" will be archived and hidden from the dashboard. You can restore it later if needed.`}
          confirmLabel="Archive"
          onConfirm={handleArchiveProject}
          onCancel={() => setArchiveConfirm(null)}
        />
      )}

      {unarchiveConfirm && (
        <ConfirmModal
          title="Unarchive project?"
          message={`"${unarchiveConfirm.name}" will be restored to your active projects list.`}
          confirmLabel="Restore"
          onConfirm={handleUnarchiveProject}
          onCancel={() => setUnarchiveConfirm(null)}
        />
      )}

      {deleteConfirm && (
        <ConfirmModal
          title="Delete project?"
          message={`"${deleteConfirm.name}" and all its data will be permanently removed. This cannot be undone.`}
          confirmLabel="Delete"
          danger
          onConfirm={handleDeleteProject}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}
    </div>
  );
}

// ── Project Card ──────────────────────────────────────────────────────────────
function ProjectCard({ project, index, onAddMember, onArchive, onUnarchive, onDelete }) {
  const navigate = useNavigate();
  const isOwner = project.userRole === "OWNER";
  const isArchived = project.archived || project.isArchived;

  return (
    <motion.div
      onClick={() => navigate(`/projects/${project.id}`)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className={`group cursor-pointer relative border rounded-2xl p-5 transition-all duration-300 backdrop-blur-md flex flex-col gap-4 
        ${isArchived 
          ? "bg-slate-900/30 border-slate-800/40 hover:bg-slate-900/60 opacity-80" 
          : "bg-slate-900/50 border-slate-800/80 hover:border-indigo-500/30 hover:bg-slate-900/80"}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl border transition-colors ${isArchived ? 'bg-slate-800/30 border-slate-700/30' : 'bg-indigo-600/15 border-indigo-500/20 group-hover:bg-indigo-600/25'}`}>
          <FolderOpen className={`w-4 h-4 ${isArchived ? 'text-slate-500' : 'text-indigo-400'}`} />
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold tracking-wide ${
          isOwner
            ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
            : "bg-slate-800 text-slate-400 border border-slate-700/50"
        }`}>
          {project.userRole}
        </span>
      </div>

      {/* Name + date */}
      <div className="flex-1">
        <h3 className={`font-bold text-base leading-tight mb-1.5 ${isArchived ? 'text-slate-400' : 'text-white'}`}>
          {project.name}
          {isArchived && <span className="ml-2 text-xs font-normal px-2 py-0.5 bg-slate-800 text-slate-500 rounded-md border border-slate-700">Archived</span>}
        </h3>
        <p className="text-slate-500 text-xs flex items-center gap-1.5">
          <Clock className="w-3 h-3" />
          {new Date(project.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </p>
      </div>

      {/* Actions — only for owners */}
      {isOwner && (
        <div className="flex items-center gap-1 pt-3 border-t border-slate-800/60">
          
          {/* Active Actions */}
          {!isArchived && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); onAddMember(); }}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 px-2 py-1.5 rounded-lg transition-all font-medium"
              >
                <Users className="w-3.5 h-3.5" /> Add
              </button>
              
              <button
                onClick={(e) => { e.stopPropagation(); onArchive(); }}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 px-2 py-1.5 rounded-lg transition-all font-medium"
              >
                <Archive className="w-3.5 h-3.5" /> Archive
              </button>
            </>
          )}

          {/* Archived Actions */}
          {isArchived && (
            <button
              onClick={(e) => { e.stopPropagation(); onUnarchive(); }}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 px-2 py-1.5 rounded-lg transition-all font-medium"
            >
              <ArchiveRestore className="w-3.5 h-3.5" /> Restore
            </button>
          )}

          {/* Delete (Available in both states) */}
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-400 hover:bg-red-500/10 px-2 py-1.5 rounded-lg transition-all font-medium ml-auto"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      )}
    </motion.div>
  );
}

// ── Sidebar Item ──────────────────────────────────────────────────────────────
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