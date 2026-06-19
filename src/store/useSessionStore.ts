import { create } from 'zustand';

export interface SessionState {
  role: 'cashier' | 'manager' | 'admin' | null;
  branch: string;
  name: string;
  setSession: (role: 'cashier' | 'manager' | 'admin', branch: string, name: string) => void;
  signOut: () => void;
  getRoleLabel: () => string;
}

export const useSessionStore = create<SessionState>((set, get) => {
  // Read initial states from localStorage if available
  const initialRole = (localStorage.getItem('ss_role') as SessionState['role']) || null;
  const initialBranch = localStorage.getItem('ss_branch') || 'Mombasa';
  const initialName = localStorage.getItem('ss_name') || 'Jane';

  return {
    role: initialRole,
    branch: initialBranch,
    name: initialName,
    setSession: (role, branch, name) => {
      localStorage.setItem('ss_role', role);
      localStorage.setItem('ss_branch', branch);
      localStorage.setItem('ss_name', name);
      set({ role, branch, name });
    },
    signOut: () => {
      localStorage.removeItem('ss_role');
      localStorage.removeItem('ss_branch');
      localStorage.removeItem('ss_name');
      set({ role: null, branch: 'Mombasa', name: 'Jane' });
    },
    getRoleLabel: () => {
      const r = get().role;
      if (r === 'cashier') return 'Cashier';
      if (r === 'manager') return 'Manager';
      if (r === 'admin') return 'Admin';
      return '';
    }
  };
});
