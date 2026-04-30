import { create } from 'zustand';

const useStore = create((set, get) => ({
  // ── Auth ────────────────────────────────────────────────────────────────────
  user:  null,
  token: null,

  setAuth: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
    set({ user, token });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    set({ user: null, token: null });
  },

  initAuth: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const raw   = localStorage.getItem('user');
      if (token && raw) {
        try { set({ token, user: JSON.parse(raw) }); } catch (_) {}
      }
    }
  },

  // ── Notifications ────────────────────────────────────────────────────────────
  notifications: [],

  addNotification: (n) =>
    set((s) => ({ notifications: [n, ...s.notifications].slice(0, 50) })),

  clearNotifications: () => set({ notifications: [] }),

  // ── Jobs (local cache) ───────────────────────────────────────────────────────
  jobs:       [],
  jobsTotal:  0,

  setJobs: (jobs, total) => set({ jobs, jobsTotal: total }),
}));

export default useStore;
