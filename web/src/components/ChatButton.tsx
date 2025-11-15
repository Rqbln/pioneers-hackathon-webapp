import { useChatStore } from "../store/chatStore";

export default function ChatButton() {
  const toggle = useChatStore((state) => state.toggle);
  const visible = useChatStore((state) => state.visible);

  return (
    <div style={{ position: "fixed", right: 20, bottom: 20, zIndex: 999 }}>
      <button
        onClick={toggle}
        aria-label="Open chat"
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: "#0d6efd",
          color: "white",
          border: "none",
          boxShadow: "0 8px 20px rgba(13,110,253,0.3)",
          fontSize: 20,
          cursor: "pointer",
          transition: "all 0.2s ease"
        }}
      >
        {visible ? "✕" : "💬"}
      </button>
    </div>
  );
}
