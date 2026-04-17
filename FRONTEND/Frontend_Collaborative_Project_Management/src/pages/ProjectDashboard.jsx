import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, ShieldCheck, AlertTriangle, ShieldAlert, Wifi, WifiOff, Download, CheckCircle2, Circle, Clock } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const ProjectDashboard = ({ sprint, projectId: propProjectId, isAdmin }) => {
  const params = useParams();
  const projectId = propProjectId || params.projectId;
  
  // Conditionally hook Auth context; Admin might not use UserAuth
  let user = null;
  try {
      const auth = useAuth();
      user = auth?.user;
  } catch (e) {}

  const [healthData, setHealthData] = useState(null);
  const [taskData, setTaskData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Initial fetch
    const fetchData = async () => {
      try {
        const taskEndpoint = isAdmin 
            ? `/api/admin/dashboard/projects/${projectId}/sprints/${sprint?.id}/tasks`
            : `/api/tasks/project/${projectId}/sprint/${sprint?.id}`;

        const [healthRes, tasksRes] = await Promise.all([
          api.get(`/api/dashboard/${projectId}/health`),
          api.get(taskEndpoint, { headers: { "X-User-Id": user?.userId } })
        ]);
        setHealthData(healthRes.data);
        setTaskData(tasksRes.data);
      } catch (err) {
        console.error("Failed to load dashboard intelligence", err);
      } finally {
        setLoading(false);
      }
    };
    if (sprint?.id) fetchData();

    // Socket setup
    const newSocket = io("http://localhost:3000", { withCredentials: true });
    
    // Internal refetch helper to pull tasks dynamically when events fire
    const refetchTasks = async () => {
        if (!sprint?.id) return;
        try {
            const taskEndpoint = isAdmin 
                ? `/api/admin/dashboard/projects/${projectId}/sprints/${sprint.id}/tasks`
                : `/api/tasks/project/${projectId}/sprint/${sprint.id}`;
            const res = await api.get(taskEndpoint, { headers: { "X-User-Id": user?.userId } });
            setTaskData(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    newSocket.on("connect", () => {
      setConnected(true);
      newSocket.emit("joinRoom", projectId);
    });

    newSocket.on("disconnect", () => {
      setConnected(false);
    });

    newSocket.on("dashboardUpdate", (data) => {
       setHealthData(prev => ({
           ...prev,
           healthScore: data.healthScore,
           healthStatus: data.healthStatus,
           history: data.history || (prev?.history || [])
       }));
       refetchTasks(); // Dynamically update counts
    });

    return () => newSocket.disconnect();
  }, [projectId, sprint, user]);

  const handleDownloadCSV = () => {
    const csvRows = [
      'SPRINT SENSE PROJECT ANALYTICS REPORT',
      `Project ID,${projectId}`,
      `Generated On,${new Date().toLocaleString()}`,
      `Current Health Score,${healthData?.healthScore || 'N/A'}`,
      `Overall System Status,${healthData?.healthStatus || 'N/A'}`,
      `Awareness Engine Insight,"${awarenessMessage.replace(/"/g, '""')}"`,
      '',
      '--- SPRINT METRICS ---',
      `Total Tasks,${totalTasks}`,
      `Completed Tasks,${completedTasks}`,
      `In Progress Tasks,${inProgressTasks}`,
      `Blocked Tasks,${blockedTasks}`,
      '',
      '--- TASK ROSTER ---',
      'Task ID,Title,Status,Assignee ID'
    ];

    taskData.forEach(t => {
      // Escape commas in titles for safe CSV formatting
      const safeTitle = t.title ? t.title.replace(/"/g, '""') : 'Untitled';
      csvRows.push(`${t.id},"${safeTitle}",${t.status || 'PLANNED'},${t.ownerId || 'Unassigned'}`);
    });

    csvRows.push('');
    csvRows.push('--- HISTORICAL PERFORMANCE TIMELINE ---');
    csvRows.push('Timestamp,Calculated Health Score');
    
    if (healthData?.history) {
        healthData.history.forEach(row => {
          csvRows.push(`"${new Date(row.timestamp).toLocaleString()}",${row.score}`);
        });
    }

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `SprintSense_Analytics_${projectId}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (loading) {
     return <div className="text-indigo-400 font-medium p-12 text-center animate-pulse">Gathering Intelligence...</div>;
  }

  const getStatusVisuals = (status) => {
      switch(status) {
          case 'HEALTHY': return { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-500/30', stroke: '#34d399', icon: <ShieldCheck size={32} /> };
          case 'WARNING': return { color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-500/30', stroke: '#fbbf24', icon: <AlertTriangle size={32} /> };
          case 'RISK': return { color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', stroke: '#f97316', icon: <Activity size={32} /> };
          case 'CRITICAL': return { color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/30', stroke: '#f43f5e', icon: <ShieldAlert size={32} /> };
          default: return { color: 'text-slate-400', bg: 'bg-slate-400/10', border: 'border-slate-500/30', stroke: '#94a3b8', icon: <Activity size={32} /> };
      }
  };

  const visuals = getStatusVisuals(healthData?.healthStatus || 'UNKNOWN');
  
  // Format chart data
  const chartData = (healthData?.history || []).map(h => ({
      time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: "2-digit" }),
      score: h.score
  }));

  // Formatter for Recharts
  let chartDataToRender = chartData;
  if (chartDataToRender.length === 1) {
      chartDataToRender = [
          { ...chartDataToRender[0], time: "Start" }, 
          chartDataToRender[0]
      ];
  }

  // Calculate task counts safely with uppercase mapping
  const totalTasks = taskData.length;
  const completedTasks = taskData.filter(t => t?.status?.toUpperCase() === "DONE" || t?.status?.toUpperCase() === "COMPLETED").length;
  const inProgressTasks = taskData.filter(t => !t?.status || t?.status?.toUpperCase() === "ACTIVE" || t?.status?.toUpperCase() === "IN_PROGRESS" || t?.status?.toUpperCase() === "TODO" || t?.status?.toUpperCase() === "PLANNED").length;
  const blockedTasks = taskData.filter(t => t?.status?.toUpperCase() === "WAITING" || t?.status?.toUpperCase() === "BLOCKED").length;

  // AI Awareness Message Engine
  let awarenessMessage = "System is analyzing project vectors...";
  let awarenessType = "info"; 
  
  if (healthData?.healthStatus === "CRITICAL" || healthData?.healthStatus === "RISK") {
      awarenessMessage = "Critical alert: Project health has degraded significantly. Review recently blocked or overhauled assignments.";
      awarenessType = "warning";
  } else if (blockedTasks > 0) {
      awarenessMessage = `Awareness Insight: There are currently ${blockedTasks} task(s) blocked in the sprint pipeline requiring immediate intervention.`;
      awarenessType = "warning";
  } else if (inProgressTasks > (completedTasks + 3) && totalTasks > 5) {
      awarenessMessage = "Awareness Insight: The team has a high volume of open work. Consider finishing active tasks prior to starting new features.";
      awarenessType = "info";
  } else {
      awarenessMessage = "Awareness Insight: All systems optimal. The sprint pipeline is progressing efficiently with no major bottlenecks detected.";
      awarenessType = "success";
  }

  return (
    <div className="text-slate-200 font-sans selection:bg-indigo-500/30 w-full animate-in fade-in zoom-in duration-500">
      <div className="max-w-5xl space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-6">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-3xl tracking-tight font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Project Intelligence</h1>
              <p className="text-slate-500 mt-1 flex items-center gap-2 text-sm">
                ID: {projectId} 
                <span className="text-slate-700">|</span> 
                {connected ? <Wifi size={14} className="text-emerald-500" /> : <WifiOff size={14} className="text-rose-500" />}
                {connected ? "Live System Sync Active" : "Disconnected"}
              </p>
            </div>
          </div>
          <button 
             onClick={handleDownloadCSV}
             className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-xl transition-all font-medium text-sm"
          >
             <Download size={16} /> Export CSV
          </button>
        </div>

        {/* Dynamic Awareness Banner */}
        <motion.div 
           initial={{ opacity: 0, y: -10 }}
           animate={{ opacity: 1, y: 0 }}
           className={`p-5 rounded-2xl border flex items-center justify-between shadow-lg ${
               awarenessType === 'warning' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-rose-500/5' :
               awarenessType === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-emerald-500/5' :
               'bg-indigo-500/10 border-indigo-500/20 text-indigo-400 shadow-indigo-500/5'
           }`}
        >
            <div className="flex items-center gap-4">
                {awarenessType === 'warning' ? <ShieldAlert size={24} /> : 
                 awarenessType === 'success' ? <ShieldCheck size={24} /> : 
                 <Activity size={24} />}
                <span className="font-semibold text-sm tracking-wide">{awarenessMessage}</span>
            </div>
        </motion.div>

        {/* Dynamic Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           
           {/* Primary Score Card */}
           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             className={`md:col-span-2 relative overflow-hidden rounded-3xl border ${visuals.border} bg-[#111624] p-8 shadow-2xl`}
           >
              <div className="absolute top-0 right-0 p-32 opacity-20 pointer-events-none filter blur-3xl">
                  <div className={`w-64 h-64 rounded-full ${visuals.bg}`}></div>
              </div>
              
              <div className="relative z-10 flex flex-col h-full justify-between">
                 <div className="flex justify-between items-start">
                    <h2 className="text-slate-400 text-sm font-medium tracking-wide uppercase">Live Health Score</h2>
                    <div className={`p-3 rounded-2xl ${visuals.bg} ${visuals.color} transition-colors duration-500`}>
                       {visuals.icon}
                    </div>
                 </div>

                 <div className="flex items-baseline gap-4 mt-8">
                    <AnimatePresence mode="popLayout">
                        <motion.span 
                            key={healthData?.healthScore}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className={`text-7xl font-black tracking-tighter ${visuals.color}`}
                        >
                            {Math.round(healthData?.healthScore || 0)}
                        </motion.span>
                    </AnimatePresence>
                    <span className="text-2xl text-slate-500 font-medium tracking-tight">/ 100</span>
                 </div>

                 <div className="mt-8">
                    <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors duration-500 ${visuals.border} ${visuals.bg} ${visuals.color}`}>
                       Status: {healthData?.healthStatus || 'Analyzing'}
                    </span>
                 </div>
              </div>
           </motion.div>

           {/* Metrics Grid Section */}
           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.1 }}
             className="md:col-span-2 grid grid-cols-2 gap-4"
           >
              {/* Task Stat Cards */}
              <div className="bg-[#111624] border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                  <div className="p-3 bg-slate-800/50 rounded-xl mb-4 text-slate-400"><Activity size={24}/></div>
                  <div className="text-3xl font-black text-slate-200">{totalTasks}</div>
                  <div className="text-xs uppercase tracking-wider text-slate-500 mt-1 font-bold">Total Tasks</div>
              </div>

              <div className="bg-[#111624] border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                  <div className="p-3 bg-emerald-500/10 rounded-xl mb-4 text-emerald-400"><CheckCircle2 size={24}/></div>
                  <div className="text-3xl font-black text-emerald-400">{completedTasks}</div>
                  <div className="text-xs uppercase tracking-wider text-emerald-500 mt-1 font-bold">Completed</div>
              </div>

              <div className="bg-[#111624] border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                  <div className="p-3 bg-amber-500/10 rounded-xl mb-4 text-amber-400"><Clock size={24}/></div>
                  <div className="text-3xl font-black text-amber-400">{inProgressTasks}</div>
                  <div className="text-xs uppercase tracking-wider text-amber-500 mt-1 font-bold">In Progress</div>
              </div>

              <div className="bg-[#111624] border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                  <div className="p-3 bg-rose-500/10 rounded-xl mb-4 text-rose-400"><AlertTriangle size={24}/></div>
                  <div className="text-3xl font-black text-rose-400">{blockedTasks}</div>
                  <div className="text-xs uppercase tracking-wider text-rose-500 mt-1 font-bold">Blocked</div>
              </div>
           </motion.div>
        </div>

        {/* Timeline Chart */}
        <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.2 }}
             className="bg-[#111624] border border-white/5 rounded-3xl p-8 w-full"
        >
                <h3 className="text-slate-400 text-sm font-medium tracking-wide uppercase mb-6">Performance Timeline</h3>
                
                {chartDataToRender.length > 0 ? (
                    <div className="w-full h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartDataToRender} margin={{ top: 25, right: 20, left: -20, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={visuals.stroke} stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor={visuals.stroke} stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="time" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} padding={{ left: 10, right: 10 }} />
                                <YAxis stroke="#475569" fontSize={11} tickLine={false} axisLine={false} domain={[0, 110]} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#f8fafc' }}
                                    itemStyle={{ color: visuals.stroke, fontWeight: 'bold' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="score" 
                                    stroke={visuals.stroke} 
                                    strokeWidth={3}
                                    fillOpacity={1} 
                                    fill="url(#colorScore)" 
                                    isAnimationActive={true}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center min-h-[200px] text-slate-500 text-sm italic">
                        Gathering temporal data structure... Wait for events to occur.
                    </div>
                )}
        </motion.div>

      </div>
    </div>
  );
};

export default ProjectDashboard;
