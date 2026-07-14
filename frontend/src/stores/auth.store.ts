import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'TRANSPORTER' | 'ADMIN' | 'SECURITY_GUARD' | 'LOGISTICS_SUPERVISOR' | 'MAINTENANCE_ENGINEER';
export type AccountStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'BANNED';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  status: AccountStatus;
  company?: string;
  phone?: string;
  googleId: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  setUser: (user: User, token: string) => void;
  logout: () => void;
  initAuth: () => void;
  updateUser: (updates: Partial<User>) => void;
}

// Demo users for development (no backend needed)
export const DEMO_USERS: Record<string, { user: User; token: string }> = {
  transporter: {
    token: 'demo-transporter-token',
    user: {
      id: 'usr-001',
      email: 'transport@express.ma',
      name: 'Transport Express S.A.',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=TE',
      role: 'TRANSPORTER',
      status: 'APPROVED',
      company: 'Transport Express S.A.',
      phone: '+212 661 234 567',
      googleId: 'google-001',
    },
  },
  admin: {
    token: 'demo-admin-token',
    user: {
      id: 'usr-002',
      email: 'admin@cimat.ma',
      name: 'Khadija Benali',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=KB',
      role: 'ADMIN',
      status: 'APPROVED',
      company: 'CIMAT El Ksiba',
      phone: '+212 523 456 789',
      googleId: 'google-002',
    },
  },
  guard: {
    token: 'demo-guard-token',
    user: {
      id: 'usr-003',
      email: 'guard@cimat.ma',
      name: 'Hassan Moussaoui',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=HM',
      role: 'SECURITY_GUARD',
      status: 'APPROVED',
      company: 'CIMAT El Ksiba',
      phone: '+212 523 456 790',
      googleId: 'google-003',
    },
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      
      setUser: (user: User, token: string) => {
        set({ user, token, isAuthenticated: true });
      },
      
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },
      
      initAuth: () => {
        // Token already restored from localStorage via persist middleware
        const { token, user } = get();
        if (token && user) {
          set({ isAuthenticated: true });
        }
      },
      
      updateUser: (updates: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...updates } });
        }
      },
    }),
    {
      name: 'cimat-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
