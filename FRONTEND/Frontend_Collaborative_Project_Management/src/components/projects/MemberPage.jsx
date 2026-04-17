import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import MemberCard from "./MemberCard";
import TaskForm from "@/components/tasks/TaskForm"; 
import { useAuth } from "@/context/AuthContext";

const MembersPage = ({ projectId, sprint }) => {
  const [members, setMembers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();

useEffect(() => {
    const fetchMembers = async () => {
      try {
        // 🚀 HERE IS THE API CALL 🚀
        const res = await api.get(`/api/projects/${projectId}/members`, {
            headers: { "X-User-Id": user?.userId }
        });
        console.log("Fetched members with enriched data:", res.data); // Check the enriched member data in the console
        // The enriched data is saved to the state here, 
        // which then passes down to your MemberCards!
        setMembers(res.data);
        
      } catch (err) {
        console.error("Failed to fetch members", err);
      }
    };
    if (projectId) fetchMembers();
  }, [projectId, user]);

  const openAssignTask = (member) => {
    setSelectedUser(member);
    setIsModalOpen(true);
  };

  return (
    <div>
      <div className="mb-8">
          <h2 className="text-2xl font-bold text-white tracking-tight">Assign Tasks</h2>
          <p className="text-slate-400 text-sm mt-1">Assign tasks to members for this specific sprint timeline.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {members.map((member) => (
          <MemberCard
            key={member.userId}
            member={member}
            onAssignTask={openAssignTask}
          />
        ))}
      </div>

      {/* TASK FORM MODAL */}
      <TaskForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onTaskCreated={() => setIsModalOpen(false)}
        projectId={projectId}
        user={selectedUser}
        sprint={sprint} // <--- Pass sprint context down
      />
    </div>
  );
};

export default MembersPage;