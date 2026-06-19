import { useSessionStore } from '../store/useSessionStore';
import { useToastStore } from '../store/useToastStore';
import { ScreenType } from '../App';

interface SidebarProps {
  currentScreen: ScreenType;
  navigateTo: (screen: ScreenType) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ currentScreen, navigateTo, isOpen, onClose }: SidebarProps) {
  const { name, role, branch, signOut, getRoleLabel } = useSessionStore();
  const showToast = useToastStore((state) => state.showToast);
  const initial = name.charAt(0).toUpperCase();

  const handleDemoClick = (tabName: string) => {
    showToast(`${tabName} is a mock tab in the demo mode.`, 'default');
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="sidebar-overlay"
          id="sidebar-overlay"
          style={{ display: 'block' }}
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} id="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark">
            <svg width="22" height="22" viewBox="0 0 40 40" fill="none">
              <path
                d="M8 12h24M8 19h16M8 26h24"
                stroke="white"
                stroke-width="2.5"
                stroke-linecap="round"
              />
              <circle cx="29" cy="27" r="6" fill="#38A852" />
              <path
                d="M26.5 27l1.8 1.8 3.2-3.2"
                stroke="white"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <div>
            <div className="sidebar-logo-text">Swift Sale</div>
            <div className="sidebar-logo-sub">POS System</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {role !== 'cashier' && (
            <button
              className={`nav-item ${currentScreen === 'dashboard' ? 'active' : ''}`}
              onClick={() => {
                navigateTo('dashboard');
                onClose();
              }}
              style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer' }}
            >
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              <span>Dashboard</span>
            </button>
          )}

          <button
            className={`nav-item ${currentScreen === 'pos' ? 'active' : ''}`}
            onClick={() => {
              navigateTo('pos');
              onClose();
            }}
            style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer' }}
          >
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            <span>New Sale</span>
          </button>

          <div className="nav-item" tabIndex={0} onClick={() => handleDemoClick('Products')} style={{ cursor: 'pointer' }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
            <span>Products</span>
          </div>

          <div className="nav-item" tabIndex={0} onClick={() => handleDemoClick('Reports')} style={{ cursor: 'pointer' }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <span>Reports</span>
          </div>

          <div className="nav-item" tabIndex={0} onClick={() => handleDemoClick('Cashiers')} style={{ cursor: 'pointer' }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87" />
              <path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
            <span>Cashiers</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-section-label">Workspace</div>
          <div className="sidebar-user" tabIndex={0} role="button" id="sidebar-user-menu" aria-haspopup="true">
            <div className="avatar">{initial}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{name}</div>
              <div className="sidebar-user-role">
                {getRoleLabel()} · {branch}
              </div>
            </div>
          </div>
          <div style={{ marginTop: '8px' }}>
            <button
              className="nav-item"
              onClick={signOut}
              style={{
                width: '100%',
                border: 'none',
                background: 'none',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
