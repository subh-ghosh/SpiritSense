import React, { useState } from "react";
import { useParams } from "react-router-dom";
import Sidebar from "@/components/projects/Sidebar";
import MembersPage from "@/components/projects/MemberPage";
import SprintsList from "@/components/projects/SprintsList";

const ProjectPage = () => {
  const { projectId } = useParams();
  const [activeTab, setActiveTab] = useState("members");
  const [selectedSprint, setSelectedSprint] = useState(null);

  return (
    <div className="flex h-screen bg-[#020617] text-white">
      {!selectedSprint ? (
         <SprintsList projectId={projectId} onSelectSprint={setSelectedSprint} />
      ) : (
        <>
          <Sidebar 
             activeTab={activeTab} 
             setActiveTab={setActiveTab} 
             sprint={selectedSprint} 
             onBack={() => setSelectedSprint(null)} 
          />
          <div className="flex-1 p-8 overflow-y-auto">
            {activeTab === "members" && (
              <MembersPage projectId={projectId} sprint={selectedSprint} />
            )}

            {activeTab === "chat" && (
              <div className="text-slate-400 border-2 border-dashed border-slate-800 rounded-3xl p-12 text-center mt-10">
                 Chatroom for Sprint {selectedSprint.id.split('_')[1].substring(0,6)} Coming Soon
              </div>
            )}
            
            {activeTab === "dashboard" && (
              <div className="text-slate-400 border-2 border-dashed border-slate-800 rounded-3xl p-12 text-center mt-10">
                 Dashboard metrics for Sprint {selectedSprint.id.split('_')[1].substring(0,6)} Coming Soon
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ProjectPage;