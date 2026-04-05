import React, { useState } from "react";
import { X } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";

const TaskForm = ({ isOpen, onClose, onTaskCreated, user, projectId }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (!user?.userId) {
      toast.error("No user selected");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await api.post(
        "/api/tasks",
        {
          projectId: projectId,
          title: title.trim(),
          description: description.trim(),
          priority: priority,
          ownerId: user.userId,
          startTime: Date.now(),
          endTime: Date.now() + 86400000 // +1 day
        }
      );

      toast.success("Task assigned successfully");

      onTaskCreated(res.data);

      // reset form
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");

      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Failed to create task");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-[#111422] border border-gray-800 w-full max-w-md rounded-2xl p-6 shadow-2xl">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">
            Assign Task
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* USER INFO */}
        <div className="mb-4 text-sm text-gray-400">
          Assigning to: <span className="text-white">{user?.username}</span>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* TITLE */}
          <input
            type="text"
            placeholder="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
            className="w-full bg-[#090b13] border border-gray-800 rounded-lg px-4 py-2 text-white outline-none focus:border-purple-500"
          />

          {/* DESCRIPTION */}
          <textarea
            placeholder="Task Description"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmitting}
            className="w-full bg-[#090b13] border border-gray-800 rounded-lg px-4 py-2 text-white outline-none focus:border-purple-500 resize-none"
          />

          {/* PRIORITY */}
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={isSubmitting}
            className="w-full bg-[#090b13] border border-gray-800 rounded-lg px-4 py-2 text-white outline-none focus:border-purple-500"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
          >
            {isSubmitting ? "Assigning..." : "Assign Task"}
          </button>

        </form>
      </div>
    </div>
  );
};

export default TaskForm;