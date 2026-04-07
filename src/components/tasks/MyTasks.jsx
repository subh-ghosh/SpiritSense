import React, { useState, useEffect } from "react";
import { Loader2, CheckCircle2, Circle, Clock } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";

export default function MyTasks({ projectId, sprint }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchMyTasks = async () => {
      try {
        // Adjust this endpoint based on your actual Task Service API
        // This assumes an endpoint that gets tasks for a sprint
            const res = await api.get(
              `/api/tasks/project/${projectId}/sprint/${sprint.id}`,
              {
                headers: { "X-User-Id": user?.userId }
              }
            );
        // Filter tasks so the member only sees their own
        const myAssignedTasks = res.data.filter(
  task => task.ownerId === user.userId
);
        setTasks(myAssignedTasks);
      } catch (err) {
        console.error("Failed to fetch tasks", err);
      } finally {
        setLoading(false);
      }
    };
    if (sprint?.id) fetchMyTasks();
  }, [projectId, sprint, user]);

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      // Adjust this endpoint to match your Task Controller's update route
      await api.put(`/api/tasks/${taskId}/status`, { status: newStatus }, {
        headers: { "X-User-Id": user?.userId }
      });
      
      setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
      toast.success("Task updated!");
    } catch (err) {
      toast.error("Failed to update task");
    }
  };

  if (loading) return <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-indigo-500" /></div>;

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white tracking-tight">My Tasks</h2>
<p className="text-slate-400 text-sm mt-1">Manage your workload for Sprint {sprint.sprintNumber}.</p>
      </div>

      {tasks.length === 0 ? (
        <div className="border-2 border-dashed border-slate-800 rounded-3xl p-12 text-center">
          <p className="text-slate-500 font-medium">No tasks assigned to you in this sprint.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map(task => (
            <div key={task.id} className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex flex-col gap-4">
              <div>
                <h3 className="text-white font-bold">{task.title}</h3>
                <p className="text-slate-400 text-xs mt-1 line-clamp-2">{task.description}</p>
              </div>
              
              <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">Status</span>
                <select
                  value={task.status || "TODO"}
                  onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg outline-none cursor-pointer border ${
                    task.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                    task.status === "IN_PROGRESS" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                    "bg-slate-800 text-slate-300 border-slate-700"
                  }`}
                >
                 <option value="ACTIVE">In Progress</option>
                <option value="DONE">Completed</option>
                <option value="WAITING">Blocked</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}