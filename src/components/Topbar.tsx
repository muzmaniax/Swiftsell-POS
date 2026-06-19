import { useEffect, useState } from 'react';
import { useSessionStore } from '../store/useSessionStore';
import { useToastStore } from '../store/useToastStore';
import { ScreenType } from '../App';

interface TopbarProps {
  title: string;
  navigateTo: (screen: ScreenType) => void;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export default function Topbar({ title, navigateTo, onToggleSidebar, isSidebarOpen }: TopbarProps) {
  const { branch, setSession, name, role } = useSessionStore();
  const showToast = useToastStore((state) => state.showToast);
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateClock = () => {
      setTimeStr(new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleBranchChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newBranch = e.target.value;
    if (newBranch && role) {
      setSession(role, newBranch, name);
      showToast(`Switched workspace to ${newBranch} branch.`, 'success');
    }
  };

  const handleActionClick = (actionName: string) => {
    showToast(`${actionName} drawer opened.`, 'default');
  };

  return (
    <header className="topbar" id="topbar">
      <button
        className="topbar-menu-btn"
        onClick={onToggleSidebar}
        aria-label="Open navigation menu"
        aria-expanded={isSidebarOpen}
      >
        <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <span className="topbar-title d-none d-md-block">{title}</span>
      <div className="topbar-divider d-none d-md-block"></div>

      <div className="dash-topbar-filters">
        <div
          className="date-filter-pill"
          tabIndex={0}
          role="button"
          onClick={() => handleActionClick('Calendar/Date Filter')}
          aria-label="Select date range"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>Today, Jun 19 — <span id="dash-clock">{timeStr}</span></span>
        </div>

        {role !== 'cashier' && (
          <select
            className="select"
            value={branch}
            onChange={handleBranchChange}
            aria-label="Filter by branch"
            style={{ width: 'auto', height: '36px', fontSize: '0.8125rem', paddingLeft: '12px', paddingRight: '32px' }}
          >
            <option value="Mombasa">Mombasa</option>
            <option value="Nairobi">Nairobi</option>
            <option value="Walk-In/Shops">Walk-In/Shops</option>
            <option value="Naivas">Naivas</option>
          </select>
        )}
      </div>

      <div className="topbar-spacer"></div>

      <div className="topbar-actions">
        <button
          className="icon-btn"
          aria-label="Notifications"
          onClick={() => handleActionClick('Notifications')}
        >
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
          <span className="topbar-badge" aria-label="7 notifications"></span>
        </button>
        <button
          className="icon-btn"
          aria-label="Settings"
          onClick={() => handleActionClick('Settings')}
        >
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </button>
        {title !== 'New Sale' && (
          <button
            onClick={() => navigateTo('pos')}
            className="new-sale-btn"
            aria-label="Start new sale"
            style={{ border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Sale
          </button>
        )}
      </div>
    </header>
  );
}
