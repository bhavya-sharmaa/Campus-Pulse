import React from 'react';
import { useToastState } from '../../context/useToast';

export default function ToastContainer() {
  const { toasts, removeToast } = useToastState();

  if (!toasts || toasts.length === 0) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '⚠️';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className="toast-shelf" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-card toast-${toast.type}`}>
          <span className="toast-icon">{getIcon(toast.type)}</span>
          <div className="toast-msg">{toast.message}</div>
          <button
            onClick={() => removeToast(toast.id)}
            className="toast-close-btn"
            title="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
