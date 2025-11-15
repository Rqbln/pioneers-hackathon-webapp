import { create } from "zustand";
import { ChatSession, ChatMessage } from "../types";
import * as api from "../api/client";

interface ChatStore {
  visible: boolean;
  sessions: ChatSession[];
  selectedSessionId?: number;
  messages: Record<number, ChatMessage[]>;
  loading: boolean;
  showTyping: boolean;
  toggle: () => void;
  refreshSessions: (userId: string) => Promise<void>;
  selectSession: (sessionId: number, userId: string) => Promise<void>;
  sendMessage: (sessionId: number, content: string, done?: boolean, userId?: string) => Promise<void>;
}

export const useChatStore = create<ChatStore>((set, _get) => ({
  visible: false,
  sessions: [],
  selectedSessionId: undefined,
  messages: {},
  loading: false,
  showTyping: false,
  
  toggle: () => set((state) => ({ visible: !state.visible })),
  
  refreshSessions: async (userId: string) => {
    set({ loading: true });
    try {
      const sessions = await api.listChatSessions(userId);
      set({ sessions });
    } catch (e) {
      console.error(e);
    } finally {
      set({ loading: false });
    }
  },
  
  selectSession: async (sessionId: number, _userId: string) => {
    set({ loading: true, selectedSessionId: sessionId });
    try {
      const msgs = await api.getChatMessages(sessionId);
      set((state) => ({ 
        messages: { ...state.messages, [sessionId]: msgs } 
      }));
    } catch (e) {
      console.error(e);
    } finally {
      set({ loading: false });
    }
  },
  
  sendMessage: async (sessionId: number, content: string, done = true, _userId?: string) => {
    try {
      set({ showTyping: true });
      const res = await api.postChatMessage(sessionId, "user", content, done);
      
      // Update messages
      const userMsg = res.user_message;
      const assistantMsg = res.assistant_message;
      
      set((state) => {
        const current = state.messages[sessionId] || [];
        const updated = [...current, userMsg];
        if (assistantMsg) updated.push(assistantMsg);
        
        return { 
          messages: { ...state.messages, [sessionId]: updated }, 
          showTyping: false 
        };
      });
    } catch (e) {
      console.error(e);
      set({ showTyping: false });
      throw e;
    }
  }
}));
