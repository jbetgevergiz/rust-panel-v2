import { create } from 'zustand';
import { Toast, Server } from '@/types';

interface ToastStore {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

interface ServerStore {
  servers: Server[];
  setServers: (servers: Server[]) => void;
  addServer: (server: Server) => void;
  updateServer: (id: string, server: Partial<Server>) => void;
  removeServer: (id: string) => void;
  currentServerId: string | null;
  setCurrentServerId: (id: string | null) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (toast) =>
    set((state) => {
      const id = Math.random().toString(36).substr(2, 9);
      const newToast = { ...toast, id };
      const newToasts = [...state.toasts, newToast];

      if (toast.duration) {
        setTimeout(() => {
          set((s) => ({
            toasts: s.toasts.filter((t) => t.id !== id),
          }));
        }, toast.duration);
      }

      return { toasts: newToasts };
    }),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),
}));

export const useServerStore = create<ServerStore>((set) => ({
  servers: [],
  setServers: (servers) => set({ servers }),
  addServer: (server) =>
    set((state) => ({
      servers: [...state.servers, server],
    })),
  updateServer: (id, updates) =>
    set((state) => ({
      servers: state.servers.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
    })),
  removeServer: (id) =>
    set((state) => ({
      servers: state.servers.filter((s) => s.id !== id),
    })),
  currentServerId: null,
  setCurrentServerId: (id) => set({ currentServerId: id }),
}));
