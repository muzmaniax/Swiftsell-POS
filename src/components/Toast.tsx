import { useToastStore } from '../store/useToastStore';

export default function Toast() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" style={{ zIndex: 9999 }}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type === 'success' ? 'green' : toast.type === 'danger' ? 'danger' : toast.type === 'warning' ? 'warning' : 'default'}`}
          role="alert"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss"
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              color: 'inherit',
              cursor: 'pointer',
              fontSize: '1rem',
              padding: '0 0 0 8px',
              opacity: 0.7,
            }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
