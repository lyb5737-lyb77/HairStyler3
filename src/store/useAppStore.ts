import { create } from 'zustand';

interface AppState {
    isLoading: boolean;
    loadingMessage: string;
    setLoading: (isLoading: boolean, message?: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
    isLoading: false,
    loadingMessage: '',
    setLoading: (isLoading, message = '') => set({ isLoading, loadingMessage: message }),
}));
