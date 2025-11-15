import { useEffect, useRef, useState } from "react";
import { Box, TextField, Button, Checkbox, FormControlLabel, Typography, keyframes } from "@mui/material";
import { useChatStore } from "../store/chatStore";
import { ChatMessage } from "../types";
import { PizzaAvatar, PizzaMessage } from "./pizza";

const breathe = keyframes`
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
`;

function TypingIndicator() {
  const [dots, setDots] = useState("");
  
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 400);
    return () => clearInterval(interval);
  }, []);
  
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
      <Box
        sx={{
          animation: `${breathe} 2s ease-in-out infinite`,
          '@media (prefers-reduced-motion: reduce)': {
            animation: 'none',
          },
        }}
      >
        <PizzaAvatar mood="happy" size={32} />
      </Box>
      <Typography variant="body2" color="text.secondary" fontStyle="italic">
        Pizza is thinking{dots}
      </Typography>
    </Box>
  );
}

export default function ChatWindow() {
  const selectedSessionId = useChatStore((state) => state.selectedSessionId);
  const messages = useChatStore((state) => 
    selectedSessionId ? state.messages[selectedSessionId] || [] : []
  );
  const showTyping = useChatStore((state) => state.showTyping);
  const sendMessage = useChatStore((state) => state.sendMessage);
  
  const [text, setText] = useState("");
  const [doneMode, setDoneMode] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, showTyping]);

  if (!selectedSessionId) return null;

  const handleSend = async () => {
    if (!text.trim()) return;
    
    try {
      await sendMessage(selectedSessionId, text.trim(), doneMode);
      setText("");
    } catch (error) {
      alert("Error sending message: " + (error as Error).message);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box 
        ref={scrollRef} 
        sx={{ 
          p: 3,
          overflowY: "auto", 
          flex: 1,
          backgroundColor: "background.default"
        }}
      >
        {messages.map((message: ChatMessage) => (
          <Box key={message.id} sx={{ mb: 3 }}>
            {message.role === "assistant" && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <PizzaAvatar mood="happy" size={32} />
                <Typography variant="caption" color="text.secondary">
                  Pizza • {new Date(message.created_at).toLocaleTimeString('en-US')}
                </Typography>
              </Box>
            )}
            {message.role === "user" && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  You • {new Date(message.created_at).toLocaleTimeString('en-US')}
                </Typography>
              </Box>
            )}
            <PizzaMessage sender={message.role === "user" ? "user" : "pizza"}>
              {message.content}
            </PizzaMessage>
          </Box>
        ))}
        {showTyping && <TypingIndicator />}
      </Box>

      <Box sx={{ 
        p: 2,
        borderTop: 1,
        borderColor: "divider",
        backgroundColor: "background.paper"
      }}>
        <FormControlLabel
          control={
            <Checkbox 
              checked={doneMode} 
              onChange={(e) => setDoneMode(e.target.checked)}
              size="small"
            />
          }
          label={
            <Typography variant="body2">
              Done mode (mark conversation as complete)
            </Typography>
          }
          sx={{ mb: 1 }}
        />
        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            multiline
            rows={2}
            fullWidth
            placeholder="Type your message..."
            variant="outlined"
            size="small"
          />
          <Button 
            onClick={handleSend}
            disabled={!text.trim()}
            variant="contained"
            sx={{ 
              minWidth: '80px',
              minHeight: '44px',
            }}
          >
            Send
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
