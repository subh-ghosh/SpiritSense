import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Sidebar from "@/components/projects/Sidebar";
import MembersPage from "@/components/projects/MemberPage";
import SprintsList from "@/components/projects/SprintsList";
import MyTasks from "@/components/tasks/MyTasks"; // <-- Import the new component
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";

const ProjectPage = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  
  const [userRole, setUserRole] = useState(null); // 'OWNER' or 'MEMBER'
  const [activeTab, setActiveTab] = useState("my-tasks"); // Default everyone to my-tasks initially
  const [selectedSprint, setSelectedSprint] = useState(null);

  // Fetch role so we know what tabs and buttons to show!
  useEffect(() => {
    const fetchRole = async () => {
      try {
        const res = await api.get(`/api/projects/${projectId}/members`, {
          headers: { "X-User-Id": user?.userId }
        });
        const currentUserData = res.data.find(m => m.userId === user?.userId);
        if (currentUserData) {
          setUserRole(currentUserData.role);
          // If Owner, default to assigning tasks. If Member, default to My Tasks.
          setActiveTab(currentUserData.role === "OWNER" ? "members" : "my-tasks");
        }
      } catch (err) {
        console.error("Failed to fetch user role");
      }
    };
    if (projectId && user) fetchRole();
  }, [projectId, user]);

  return (
    <div className="flex h-screen bg-[#020617] text-white">
      {!selectedSprint ? (
         <SprintsList 
            projectId={projectId} 
            onSelectSprint={setSelectedSprint} 
            userRole={userRole} // <-- Pass role to hide buttons
         />
      ) : (
        <>
          <Sidebar 
             activeTab={activeTab} 
             setActiveTab={setActiveTab} 
             sprint={selectedSprint} 
             onBack={() => setSelectedSprint(null)}
             userRole={userRole} // <-- Pass role to Sidebar
          />
          <div className="flex-1 p-8 overflow-y-auto">
            {activeTab === "my-tasks" && (
              <MyTasks projectId={projectId} sprint={selectedSprint} />
            )}

            {/* Only render MembersPage if they navigate to it (Owners) */}
            {activeTab === "members" && (
              <MembersPage projectId={projectId} sprint={selectedSprint} userRole={userRole} />
            )}

            {activeTab === "chat" && (
              <div className="text-slate-400 border-2 border-dashed border-slate-800 rounded-3xl p-12 text-center mt-10">
                Chatroom for Sprint {selectedSprint.sprintNumber} Coming Soon
              </div>
            )}
            
            {activeTab === "dashboard" && (
              <div className="text-slate-400 border-2 border-dashed border-slate-800 rounded-3xl p-12 text-center mt-10">
                Dashboard metrics for Sprint {selectedSprint.sprintNumber} Coming Soon
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ProjectPage;