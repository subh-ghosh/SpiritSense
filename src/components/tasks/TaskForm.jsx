import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";

const TaskForm = ({ isOpen, onClose, onTaskCreated, user: assignedUser, projectId, sprint }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user: authUser } = useAuth(); // The project manager making the request

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Title is required");
    if (!assignedUser?.userId) return toast.error("No user selected");

    setIsSubmitting(true);

    try {
      const res = await api.post(
        "/api/tasks",
        {
          projectId: projectId,
          sprintId: sprint.id, // Included for backend linking
          title: title.trim(),
          description: description.trim(),
          priority: priority,
          ownerId: assignedUser.userId,
          // MAGIC TRICK: Lock task dates to the sprint timeline dynamically!
          startTime: sprint.startTime || Date.now(),
          endTime: sprint.endTime || (Date.now() + 86400000) 
        },
        { headers: { "X-User-Id": authUser?.userId } } // Gateway auth passthrough
      );

      toast.success("Task assigned successfully");
      onTaskCreated(res.data);

      setTitle(""); setDescription(""); setPriority("MEDIUM");
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create task");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-8 shadow-2xl">
        
        <div className="flex justify-between items-center mb-6">
          <div>
             <h2 className="text-xl font-bold text-white tracking-tight">Assign Task</h2>
             <p className="text-slate-400 text-xs">For Sprint {sprint?.id?.split('_')[1].substring(0,6)}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-xl transition-all">
            <X size={20} />
          </button>
        </div>

        <div className="mb-6 p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 flex items-center gap-3">
           <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
               {assignedUser?.username?.charAt(0).toUpperCase()}
           </div>
           <div className="text-sm">
               <span className="text-slate-400">Assigning to: </span>
               <span className="text-white font-bold">{assignedUser?.username}</span>
           </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Task Title" value={title} onChange={(e) => setTitle(e.target.value)} disabled={isSubmitting} className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-all text-sm" />
          
          <textarea placeholder="Task Description" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} disabled={isSubmitting} className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-all resize-none text-sm" />
          
          <select value={priority} onChange={(e) => setPriority(e.target.value)} disabled={isSubmitting} className="w-full bg-slate-800/40 border border-slate-700/50 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 transition-all text-sm appearance-none">
            <option value="LOW">Low Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="HIGH">High Priority</option>
          </select>
          
          <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-2xl transition-all disabled:opacity-50 flex justify-center items-center gap-2 shadow-lg shadow-indigo-600/20 text-sm">
            {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin"/> Assigning...</> : "Assign Task"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;