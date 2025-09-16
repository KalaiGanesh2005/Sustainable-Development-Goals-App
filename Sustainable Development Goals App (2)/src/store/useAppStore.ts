import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  location?: string;
  totalContributions: number;
  totalImpact: number;
  level: number;
  streak: number;
  points: number;
  badges: string[];
}

interface Action {
  id: string;
  userId: string;
  goal: string;
  action: string;
  impact: number;
  date: string;
  type: 'environmental' | 'social' | 'economic';
  userName?: string;
  userAvatar?: string;
  userLocation?: string;
  image?: string;
  likes: number;
  comments: Comment[];
  isLiked?: boolean;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  date: string;
}

interface AppState {
  // Auth state
  user: User | null;
  isAuthenticated: boolean;
  accessToken: string | null;
  
  // App state
  actions: Action[];
  activeTab: string;
  isLoading: boolean;
  error: string | null;
  
  // UI state
  darkMode: boolean;
  
  // Gamification
  notifications: Notification[];
  
  // Actions
  setUser: (user: User | null) => void;
  setAuthenticated: (isAuth: boolean) => void;
  setAccessToken: (token: string | null) => void;
  setActions: (actions: Action[]) => void;
  addAction: (action: Action) => void;
  updateAction: (actionId: string, updates: Partial<Action>) => void;
  setActiveTab: (tab: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  toggleDarkMode: () => void;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
  markNotificationRead: (id: string) => void;
  triggerActionNotification: (impact: number) => void;
  updateUserStats: (points: number, contributions?: number, impact?: number) => void;
  reset: () => void;
}

interface Notification {
  id: string;
  type: 'achievement' | 'milestone' | 'reminder';
  title: string;
  message: string;
  date: string;
  read: boolean;
}

const initialState = {
  user: null,
  isAuthenticated: false,
  accessToken: null,
  actions: [],
  activeTab: 'dashboard',
  isLoading: false,
  error: null,
  darkMode: false,
  notifications: [],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setUser: (user) => set({ user }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setActions: (actions) => set({ actions }),
      
      addAction: (action) => set(state => ({
        actions: [action, ...state.actions]
      })),
      
      updateAction: (actionId, updates) => set(state => ({
        actions: state.actions.map(action => 
          action.id === actionId ? { ...action, ...updates } : action
        )
      })),
      
      setActiveTab: (activeTab) => set({ activeTab }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      
      toggleDarkMode: () => set(state => {
        const newDarkMode = !state.darkMode;
        document.documentElement.classList.toggle('dark', newDarkMode);
        return { darkMode: newDarkMode };
      }),
      
      addNotification: (notification) => set(state => ({
        notifications: [notification, ...state.notifications]
      })),
      
      removeNotification: (id) => set(state => ({
        notifications: state.notifications.filter(n => n.id !== id)
      })),

      markNotificationRead: (id) => set(state => ({
        notifications: state.notifications.map(n => 
          n.id === id ? { ...n, read: true } : n
        )
      })),

      triggerActionNotification: (impact) => set(state => {
        const notifications: Notification[] = [];
        
        // High impact action notification
        if (impact >= 100) {
          notifications.push({
            id: `impact-${Date.now()}`,
            type: 'achievement',
            title: 'High Impact Action!',
            message: `Amazing! Your action created ${impact} impact points!`,
            date: new Date().toISOString(),
            read: false
          });
        }
        
        // Milestone notifications based on total actions
        const totalActions = state.actions.length + 1;
        if (totalActions > 0 && totalActions % 5 === 0) {
          notifications.push({
            id: `milestone-${Date.now()}`,
            type: 'milestone',
            title: 'Action Milestone!',
            message: `Congratulations! You've completed ${totalActions} SDG actions!`,
            date: new Date().toISOString(),
            read: false
          });
        }
        
        return notifications.length > 0 
          ? { notifications: [...notifications, ...state.notifications] }
          : state;
      }),
      
      updateUserStats: (points, contributions = 0, impact = 0) => set(state => {
        if (!state.user) return state;
        
        const newPoints = state.user.points + points;
        const newLevel = Math.floor(newPoints / 1000) + 1;
        const leveledUp = newLevel > state.user.level;
        
        // Add level up notification
        if (leveledUp) {
          const notification: Notification = {
            id: `level-${Date.now()}`,
            type: 'achievement',
            title: 'Level Up!',
            message: `Congratulations! You've reached level ${newLevel}`,
            date: new Date().toISOString(),
            read: false
          };
          
          return {
            user: {
              ...state.user,
              points: newPoints,
              level: newLevel,
              totalContributions: state.user.totalContributions + contributions,
              totalImpact: state.user.totalImpact + impact
            },
            notifications: [notification, ...state.notifications]
          };
        }
        
        return {
          user: {
            ...state.user,
            points: newPoints,
            totalContributions: state.user.totalContributions + contributions,
            totalImpact: state.user.totalImpact + impact
          }
        };
      }),
      
      reset: () => set(initialState)
    }),
    {
      name: 'sdg-app-store',
      partialize: (state) => ({
        darkMode: state.darkMode,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken
      })
    }
  )
);