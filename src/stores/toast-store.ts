import { create } from "zustand";

interface ToastState {
  message: string;
  showToast: (message: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useToastStore = create<ToastState>()((set) => ({
  message: "",
  showToast: (message) => {
    clearTimeout(toastTimer);
    set({ message });
    toastTimer = setTimeout(() => set({ message: "" }), 2200);
  },
}));
