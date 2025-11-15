import { useEffect, useState } from "react";
import { useChatStore } from "../store/chatStore";
import ChatSessionList from "./ChatSessionList";
import ChatWindow from "./ChatWindow";
import { createChatSession } from "../api/client";

export default function ChatDock() {
  const visible = useChatStore((state) => state.visible);
  const selected = useChatStore((state) => state.selectedSessionId);
  const refreshSessions = useChatStore((state) => state.refreshSessions);
  const selectSession = useChatStore((state) => state.selectSession);
  const toggle = useChatStore((state) => state.toggle);
  const [userId] = useState(() => localStorage.getItem("diary_user_email") || "anonymous");

  useEffect(() => {
    if (visible) refreshSessions(userId);
  }, [visible, refreshSessions, userId]);

  if (!visible) return null;

  const handleNew = async () => {
    try {
      const title = "Conversation " + new Date().toLocaleString();
      const session = await createChatSession(userId, title, true);
      await refreshSessions(userId);
      await selectSession(session.id, userId);
    } catch (error) {
      console.error("Failed to create session:", error);
    }
  };

  return (
    <div style={{
      position: "fixed",
      right: 16,
      bottom: 90,
      top: 60,
      width: 360,
      maxWidth: "90vw",
      background: "white",
      border: "1px solid #e6e6e6",
      borderRadius: 8,
      boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
      zIndex: 1000,
      display: "flex",
      flexDirection: "column"
    }}>
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        padding: 12, 
        borderBottom: "1px solid #f1f1f1" 
      }}>
        <strong>Chat</strong>
        <div style={{ display: "flex", gap: 8 }}>
          <button 
            onClick={handleNew} 
            style={{ 
              padding: "6px 10px", 
              fontSize: "12px",
              backgroundColor: "#198754",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Nouvelle
          </button>
          <button 
            onClick={toggle} 
            style={{ 
              padding: "6px 10px", 
              fontSize: "12px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Fermer
          </button>
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <div style={{ 
          width: 120, 
          borderRight: "1px solid #f1f1f1", 
          overflowY: "auto" 
        }}>
          <ChatSessionList />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {selected ? (
            <ChatWindow />
          ) : (
            <div style={{ 
              padding: 16, 
              textAlign: "center", 
              color: "#666" 
            }}>
              Sélectionnez une conversation
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
