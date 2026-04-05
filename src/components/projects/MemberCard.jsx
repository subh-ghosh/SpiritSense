import React from "react";

const MemberCard = ({ member, onAssignTask }) => {
  return (
    <div className="bg-[#111422] border border-gray-800 p-4 rounded-xl">
      
      <h3 className="text-white font-semibold">{member.username}</h3>
      <p className="text-gray-400 text-sm">{member.email}</p>

      <button
        onClick={() => onAssignTask(member)}
        className="mt-4 w-full bg-purple-600 hover:bg-purple-700 py-2 rounded-lg text-sm"
      >
        Assign Task
      </button>
    </div>
  );
};

export default MemberCard;