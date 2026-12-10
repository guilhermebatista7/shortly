import { apiFetch } from "@/services/api";
import { create } from "zustand";

interface User {
    id: string;
    name: string;
    email: string;
}

interface AuthState {
    user: User | null;
    loading: boolean;
    checkAuth: () => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (data: { name?: string; email?: string; password?: string }) => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: true,

    checkAuth: async () => {
        try {
            const res = await apiFetch<{ user: User }>("/api/auth/me");
            set({ user: res.user, loading: false });
        } catch {
            set({ user: null, loading: false });
        }
    },

    login: async (email, password) => {
        const res = await apiFetch<{ user: User }>("/api/auth/login", {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        set({ user: res.user });
    },

    register: async (name, email, password, confirmPassword) => {
        const res = await apiFetch<{ user: User }>("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password, confirmPassword }),
        });
        set({ user: res.user });
    },

    logout: async () => {
        await apiFetch("/api/auth/logout", { method: "POST" });
        set({ user: null });
    },

    updateProfile: async (data) => {
        const res = await apiFetch<{ user: User }>("/api/auth/me", {
            method: "PATCH",
            body: JSON.stringify(data),
        });
        set({ user: res.user }); // Atualiza o estado global imediatamente
    },
}))