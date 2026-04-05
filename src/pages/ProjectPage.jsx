import React, { useState } from "react";
import { useParams } from "react-router-dom";
import Sidebar from "@/components/projects/Sidebar";
import MembersPage from "@/components/projects/MemberPage";

const ProjectPage = () => {
  const { projectId } = useParams();
  const [activeTab, setActiveTab] = useState("members");

  return (
    <div className="flex h-screen bg-[#090b13] text-white">
      
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 p-6 overflow-y-auto">
        {activeTab === "members" && (
          <MembersPage projectId={projectId} />
        )}

        {activeTab === "chat" && <div>Chatroom Coming Soon</div>}
        {activeTab === "dashboard" && <div>Dashboard Coming Soon</div>}
      </div>
    </div>
  );
};

export default ProjectPage;