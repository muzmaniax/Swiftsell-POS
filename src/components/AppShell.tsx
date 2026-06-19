import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Toast from './Toast';
import { ScreenType } from '../App';

interface AppShellProps {
  children: React.ReactNode;
  title: string;
  currentScreen: ScreenType;
  navigateTo: (screen: ScreenType) => void;
}

export default function AppShell({ children, title, currentScreen, navigateTo }: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="main-wrapper">
      <Sidebar
        currentScreen={currentScreen}
        navigateTo={navigateTo}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="main-content">
        <Topbar
          title={title}
          navigateTo={navigateTo}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
        />
        {children}
      </div>
      <Toast />
    </div>
  );
}
