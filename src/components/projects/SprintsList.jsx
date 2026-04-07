import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PlayCircle, Calendar, Plus, ArrowLeft, Loader2, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";

export default function SprintsList({ projectId, onSelectSprint, userRole }) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [sprints, setSprints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    const fetchSprints = async () => {
        try {
            const res = await api.get(`/api/projects/${projectId}/sprints`, {
                headers: { "X-User-Id": user?.userId }
            });
            
            // 🚀 MAGIC HAPPENS HERE: Assign sequential numbers based on order!
            const sequencedSprints = res.data.map((sprint, index) => ({
                ...sprint,
                sprintNumber: index + 1
            }));
            
            setSprints(sequencedSprints);
        } catch (err) {
            toast.error("Failed to load sprints");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSprints();
    }, [projectId, user]);

    const handleCreateSprint = async () => {
        setIsCreating(true);
        try {
            const res = await api.post(`/api/projects/${projectId}/sprints`, {}, {
                headers: { "X-User-Id": user?.userId }
            });
            
            // 🚀 Attach the NEXT number to the newly created sprint
            const newSprint = {
                ...res.data,
                sprintNumber: sprints.length + 1
            };
            
            setSprints([...sprints, newSprint]);
            toast.success("New sprint planned!");
        } catch (err) {
            toast.error(err.response?.data?.error || "Failed to plan sprint");
        } finally {
            setIsCreating(false);
        }
    };

    const handleStartSprint = async (sprintId, e) => {
        e.stopPropagation(); 
        try {
            await api.put(`/api/projects/${projectId}/sprints/${sprintId}/start`, {}, {
                headers: { "X-User-Id": user?.userId }
            });
            toast.success("Sprint Started!");
            fetchSprints(); 
        } catch (err) {
            toast.error(err.response?.data?.error || "Failed to start sprint");
        }
    };

    const activeSprint = sprints.find(s => s.status === "ACTIVE");
    const plannedSprints = sprints.filter(s => s.status === "PLANNED");

    if (loading) return <div className="flex flex-1 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500"/></div>;

    return (
        <div className="flex-1 p-8 overflow-y-auto w-full max-w-5xl mx-auto">
            <header className="flex justify-between items-center mb-10 border-b border-slate-800/60 pb-6">
              <div>
                <button onClick={() => navigate('/projects')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors text-sm font-semibold">
                    <ArrowLeft className="w-4 h-4" /> Back to Projects
                </button>
                <h1 className="text-3xl font-bold text-white tracking-tight">Project Sprints</h1>
                <p className="text-slate-400 text-sm mt-1">Manage your active workload and backlog</p>
              </div>
              
              {userRole === "OWNER" && (
                <button onClick={handleCreateSprint} disabled={isCreating} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-600/20">
                  {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Plan New Sprint
                </button>
              )}
            </header>

            {/* ── ACTIVE SPRINT SECTION ── */}
            <div className="mb-10">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><PlayCircle className="text-indigo-400"/> Current Active Sprint</h2>
                <AnimatePresence mode="popLayout">
                    {activeSprint ? (
                        <motion.div 
                            key={`active-${activeSprint.id}`}
                            layoutId={`sprint-${activeSprint.id}`}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            onClick={() => onSelectSprint(activeSprint)} 
                            className="cursor-pointer bg-slate-900/50 border border-indigo-500/30 rounded-2xl p-6 hover:bg-slate-900 hover:border-indigo-500/60 transition-all shadow-lg shadow-indigo-500/10"
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    {/* 🚀 Changed to sprintNumber */}
                                    <h3 className="text-lg font-bold text-white">Sprint {activeSprint.sprintNumber}</h3>
                                    <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
                                        <Calendar className="w-4 h-4"/> Ends: {new Date(activeSprint.endTime).toLocaleDateString()}
                                    </p>
                                </div>
                                <span className="bg-indigo-500/20 text-indigo-400 px-3 py-1 rounded-lg text-sm font-bold border border-indigo-500/30">ACTIVE</span>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 text-slate-500 italic"
                        >
                            No active sprint running.
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ── PLANNED SPRINTS SECTION ── */}
            <div>
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Calendar className="text-slate-400"/> Future Sprints (Planned)</h2>
                <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence mode="popLayout">
                        {plannedSprints.map((sprint) => (
                            <motion.div 
                                layoutId={`sprint-${sprint.id}`}
                                initial={{ opacity: 0, scale: 0.9 }} 
                                animate={{ opacity: 1, scale: 1 }} 
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                key={sprint.id} 
                                onClick={() => onSelectSprint(sprint)} 
                                className="cursor-pointer group bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:bg-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between"
                            >
                                <div>
                                    {/* 🚀 Changed to sprintNumber */}
                                    <h3 className="text-white font-bold mb-2">Sprint {sprint.sprintNumber}</h3>
                                    <p className="text-slate-500 text-xs flex items-center gap-1.5 mb-4">
                                        <Calendar className="w-3 h-3"/> {sprint.startTime ? new Date(sprint.startTime).toLocaleDateString() : 'TBD'} - {sprint.endTime ? new Date(sprint.endTime).toLocaleDateString() : 'TBD'}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between mt-2 pt-4 border-t border-slate-800/60">
                                    <span className="text-slate-500 text-xs font-semibold">PLANNED</span>
                                    
                                    {userRole === "OWNER" && (
                                        <button 
                                            onClick={(e) => handleStartSprint(sprint.id, e)}
                                            className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-white hover:bg-indigo-600 bg-indigo-500/10 px-3 py-1.5 rounded-lg transition-all"
                                        >
                                            <Play className="w-3.5 h-3.5" /> Start
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    {plannedSprints.length === 0 && <p className="text-slate-500 italic col-span-full">No future sprints planned.</p>}
                </motion.div>
            </div>
        </div>
    )
}