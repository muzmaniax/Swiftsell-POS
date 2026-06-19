import { useState, useEffect } from 'react';
import { useSessionStore } from './store/useSessionStore';
import RoleSelector from './screens/RoleSelector';
import Dashboard from './screens/Dashboard';
import PosCheckout from './screens/PosCheckout';

export type ScreenType = 'role-selector' | 'dashboard' | 'pos';

export default function App() {
  const role = useSessionStore((state) => state.role);
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('role-selector');

  useEffect(() => {
    if (!role) {
      setCurrentScreen('role-selector');
    } else if (role === 'cashier') {
      setCurrentScreen('pos');
    } else {
      setCurrentScreen('dashboard');
    }
  }, [role]);

  const navigateTo = (screen: ScreenType) => {
    if (!role && screen !== 'role-selector') {
      setCurrentScreen('role-selector');
      return;
    }
    setCurrentScreen(screen);
  };

  if (!role || currentScreen === 'role-selector') {
    return <RoleSelector />;
  }

  if (currentScreen === 'dashboard') {
    return <Dashboard navigateTo={navigateTo} />;
  }

  return <PosCheckout navigateTo={navigateTo} />;
}
