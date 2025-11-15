import { useChatStore } from "../store/chatStore";

export default function ChatSessionList() {
  const sessions = useChatStore((state) => state.sessions);
  const selectedSessionId = useChatStore((state) => state.selectedSessionId);
  const selectSession = useChatStore((state) => state.selectSession);
  const userId = localStorage.getItem("diary_user_email") || "anonymous";

  const handleSelect = (sessionId: number) => {
    selectSession(sessionId, userId);
  };

  return (
    <div>
      {sessions.length === 0 && (
        <div style={{ 
          padding: 8, 
          color: "#666", 
          fontSize: "12px",
          textAlign: "center" 
        }}>
          Aucune session
        </div>
      )}
      {sessions.map((session) => (
        <div 
          key={session.id} 
          style={{ 
            padding: 8, 
            cursor: "pointer", 
            borderBottom: "1px solid #f5f5f5",
            backgroundColor: selectedSessionId === session.id ? "#e7f3ff" : "transparent"
          }}
          onClick={() => handleSelect(session.id)}
        >
          <div style={{ 
            fontSize: 12, 
            fontWeight: 600,
            marginBottom: 2,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}>
            {session.title}
          </div>
          <div style={{ 
            fontSize: 10, 
            color: "#666" 
          }}>
            {new Date(session.created_at).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  );
}
