import React from "react";

const Sidebar = ({ activeTab, setActiveTab }) => {
  return (
    <div className="w-64 bg-[#111422] border-r border-gray-800 p-4">
      <h2 className="text-xl font-bold mb-6">Project</h2>

      <div className="space-y-3">
        <button onClick={() => setActiveTab("chat")}
          className={`w-full text-left px-4 py-2 rounded ${
            activeTab === "chat" ? "bg-purple-600" : "hover:bg-gray-800"
          }`}>
          Chatroom
        </button>

        <button onClick={() => setActiveTab("members")}
          className={`w-full text-left px-4 py-2 rounded ${
            activeTab === "members" ? "bg-purple-600" : "hover:bg-gray-800"
          }`}>
          Members
        </button>

        <button onClick={() => setActiveTab("dashboard")}
          className={`w-full text-left px-4 py-2 rounded ${
            activeTab === "dashboard" ? "bg-purple-600" : "hover:bg-gray-800"
          }`}>
          Dashboard
        </button>
      </div>
    </div>
  );
};

export default Sidebar;