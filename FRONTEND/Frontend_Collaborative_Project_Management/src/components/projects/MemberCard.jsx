import React, { useState } from "react";
import { Plus } from "lucide-react";

const MemberCard = ({ member, onAssignTask }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl hover:border-indigo-500/30 transition-colors flex flex-col gap-4">
      <div className="flex items-center gap-3">
         
         {/* --- Profile Image or Fallback Initial --- */}
         {member.profilePhotoUrl && !imgError ? (
            <img 
              src={member.profilePhotoUrl} 
              alt={member.username} 
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-10 h-10 rounded-full object-cover border border-indigo-500/30 shadow-lg shadow-indigo-500/10"
            />
         ) : (
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-600/20">
                {member.username?.charAt(0).toUpperCase() || 'U'}
            </div>
         )}

         <div className="truncate">
            <h3 className="text-white font-bold leading-tight truncate">{member.username || "Unknown Member"}</h3>
            <p className="text-slate-400 text-xs truncate">{member.email || "No email provided"}</p>
         </div>
      </div>

      <button
        onClick={() => onAssignTask(member)}
        className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white py-2.5 rounded-xl text-sm font-bold transition-all"
      >
        <Plus className="w-4 h-4" /> Assign Task
      </button>
    </div>
  );
};

export default MemberCard;