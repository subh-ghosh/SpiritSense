import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { useAuth } from "@/context/AuthContext";
import { Send, User as UserIcon } from "lucide-react";
import api from "@/lib/axios";

const SOCKET_URL = import.meta.env.VITE_GATEWAY_URL || "http://localhost:3000";

export default function Chatroom({ sprintId, projectId }) {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const messagesEndRef = useRef(null);
    const socketRef = useRef(null);

    useEffect(() => {
        // Create a fresh socket scoped to this component instance
        const socket = io(SOCKET_URL, { withCredentials: true });
        socketRef.current = socket;

        const fetchHistory = async () => {
            try {
                const res = await api.get(`/api/chats/${sprintId}/messages`);
                setMessages(res.data);
            } catch (err) {
                console.error("Failed to load history", err);
            }
        };

        if (sprintId) {
            fetchHistory();

            // Join room AFTER connection is confirmed, and re-join on every reconnect
            // This is critical — without this, server restarts cause the socket to
            // lose room membership and miss all future message broadcasts
            const joinRoom = () => {
                console.log(`🔗 Joining room: ${sprintId}`);
                socket.emit("joinRoom", sprintId);
            };

            socket.on("connect", joinRoom);

            // If already connected when this effect runs, join immediately
            if (socket.connected) {
                joinRoom();
            }

            socket.on("receiveMessage", (msg) => {
                setMessages((prev) => {
                    const isOptimisticDup = prev.some(
                        (m) => m.id?.startsWith("optimistic_") && m.content === msg.content && m.senderId === msg.senderId
                    );
                    if (isOptimisticDup) {
                        return prev.map((m) =>
                            m.id?.startsWith("optimistic_") && m.content === msg.content ? msg : m
                        );
                    }
                    return [...prev, msg];
                });
            });
        }

        return () => {
            socket.disconnect();
        };
    }, [sprintId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const payload = {
            content: newMessage,
            senderId: user?.userId || user?.id || user?._id || user?.email || "unknown",
            senderName: user?.name || user?.username || user?.email || "Unknown",
            channelId: sprintId,
            createdAt: Date.now()
        };

        // Optimistic UI: Sender sees message instantly
        setMessages((prev) => [...prev, { ...payload, id: `optimistic_${Date.now()}`, isMe: true }]);
        setNewMessage("");

        try {
            api.post(`/api/chats/${sprintId}/messages`, payload);
        } catch (err) {
            console.error("Error saving message", err);
        }
    };

    return (
        <div className="flex flex-col h-[600px] border border-slate-700/50 rounded-2xl bg-slate-900/40 relative overflow-hidden backdrop-blur-xl">
            <div className="flex-1 overflow-y-auto p-6 space-y-4 filter-none">
                {messages.map((msg, idx) => {
                    const myId = user?.userId || user?.id || user?._id || user?.email;
                    const isMe = msg.isMe || (myId && msg.senderId === myId);
                    return (
                        <div key={msg.id || idx} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] rounded-2xl p-4 shadow-xl ${isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700/50'}`}>
                                {!isMe && <div className="text-xs text-slate-400 mb-1 font-semibold flex items-center gap-1"><UserIcon size={12} /> {msg.senderName || msg.senderId}</div>}
                                <div className="text-sm">{msg.content}</div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-slate-900/80 border-t border-slate-800 w-full relative z-10 backdrop-blur-md">
                <form onSubmit={handleSend} className="flex gap-3 max-w-full">
                    <input
                        type="text"
                        className="flex-1 bg-slate-950/50 border border-slate-700 text-slate-200 text-sm rounded-full px-6 py-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-inner"
                        placeholder={`Message Sprint ${sprintId}...`}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 focus:ring-2 focus:ring-indigo-400 text-white rounded-full p-4 flex items-center justify-center transition-all duration-200 shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_20px_rgba(79,70,229,0.5)]">
                        <Send size={18} className="translate-x-[1px]" />
                    </button>
                </form>
            </div>
        </div>
    );
}
