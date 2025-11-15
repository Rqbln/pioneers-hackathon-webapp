import { create } from 'zustand';
import { RecordingItem } from '../types';

interface Store {
  recordings: RecordingItem[];
  addRecording: (recording: RecordingItem) => void;
  updateRecording: (id: string, updates: Partial<RecordingItem>) => void;
  removeRecording: (id: string) => void;
  clearRecordings: () => void;
}

export const useStore = create<Store>((set) => ({
  recordings: [],
  
  addRecording: (recording) =>
    set((state) => ({
      recordings: [recording, ...state.recordings]
    })),
  
  updateRecording: (id, updates) =>
    set((state) => ({
      recordings: state.recordings.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      )
    })),
  
  removeRecording: (id) =>
    set((state) => ({
      recordings: state.recordings.filter((item) => item.id !== id)
    })),
  
  clearRecordings: () => set({ recordings: [] })
}));
