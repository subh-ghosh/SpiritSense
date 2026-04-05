import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import MemberCard from "./MemberCard";
import TaskForm from "@/components/tasks/TaskForm";
import { useAuth } from "@/context/AuthContext";

const MembersPage = ({ projectId }) => {
  const [members, setMembers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { user } = useAuth();

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await api.get(`/api/projects/${projectId}/members`);
        setMembers(res.data);
      } catch (err) {
        console.error("Failed to fetch members", err);
      }
    };

    if (projectId) fetchMembers();
  }, [projectId]);

  const openAssignTask = (member) => {
    setSelectedUser(member);
    setIsModalOpen(true);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Project Members</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
      />
    </div>
  );
};

export default MembersPage;