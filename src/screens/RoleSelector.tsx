import { useState } from 'react';
import { useSessionStore } from '../store/useSessionStore';
import { useToastStore } from '../store/useToastStore';

export default function RoleSelector() {
  const [selectedBranch, setSelectedBranch] = useState('Mombasa');
  const setSession = useSessionStore((state) => state.setSession);
  const showToast = useToastStore((state) => state.showToast);

  const handleSelectRole = (role: 'cashier' | 'manager') => {
    const name = role === 'cashier' ? 'Jane' : 'Tom';
    setSession(role, selectedBranch, name);
    showToast(`Logged in as ${role === 'cashier' ? 'Cashier (Jane)' : 'Manager (Tom)'} for ${selectedBranch} branch!`, 'success');
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'radial-gradient(circle at 10% 20%, #1f4068 0%, #162447 90%)',
        color: '#ffffff',
        fontFamily: 'Inter, sans-serif',
        padding: '24px',
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '40px 32px',
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
          borderRadius: '24px',
          textAlign: 'center',
        }}
      >
        <div style={{ display: 'inline-flex', padding: '12px', background: '#38A852', borderRadius: '16px', marginBottom: '16px' }}>
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
            <path
              d="M8 12h24M8 19h16M8 26h24"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="29" cy="27" r="6" fill="#173B63" />
            <path
              d="M26.5 27l1.8 1.8 3.2-3.2"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>
          Swift Sale
        </h1>
        <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.925rem', margin: '0 0 32px 0' }}>
          Point of Sale & Business Operations Client
        </p>

        <div style={{ textAlign: 'left', marginBottom: '28px' }}>
          <label
            htmlFor="login-branch"
            style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: 'rgba(255, 255, 255, 0.5)',
              marginBottom: '8px',
            }}
          >
            Select Branch
          </label>
          <select
            id="login-branch"
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            style={{
              width: '100%',
              height: '46px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              color: '#ffffff',
              padding: '0 16px',
              fontSize: '0.95rem',
              outline: 'none',
              cursor: 'pointer',
              fontWeight: 500,
              transition: 'border-color 0.2s ease',
            }}
          >
            <option value="Mombasa" style={{ background: '#162447', color: '#fff' }}>Mombasa</option>
            <option value="Nairobi" style={{ background: '#162447', color: '#fff' }}>Nairobi</option>
            <option value="Walk-In/Shops" style={{ background: '#162447', color: '#fff' }}>Walk-In/Shops</option>
            <option value="Naivas" style={{ background: '#162447', color: '#fff' }}>Naivas</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {/* Cashier Option */}
          <button
            onClick={() => handleSelectRole('cashier')}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              borderRadius: '16px',
              padding: '24px 16px',
              cursor: 'pointer',
              color: '#ffffff',
              transition: 'all 0.2s ease',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              textAlign: 'center',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.borderColor = '#38A852';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.transform = 'none';
            }}
          >
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>🛒</div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Cashier</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: '4px' }}>
              Sales & checkout
            </div>
          </button>

          {/* Manager Option */}
          <button
            onClick={() => handleSelectRole('manager')}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              borderRadius: '16px',
              padding: '24px 16px',
              cursor: 'pointer',
              color: '#ffffff',
              transition: 'all 0.2s ease',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              textAlign: 'center',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.borderColor = '#173B63';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.transform = 'none';
            }}
          >
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>📊</div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Manager</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: '4px' }}>
              Reports & dashboard
            </div>
          </button>
        </div>

        <div style={{ marginTop: '36px', fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.3)' }}>
          Swift Sale POS Demo Client v1.0 • Protected by role guards
        </div>
      </div>
    </div>
  );
}
