import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useToast } from './ToastContext';

function Toast({ toast, onDismiss }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), 3400);
    const removeTimer = window.setTimeout(() => onDismiss(toast.id), 3800);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(removeTimer);
    };
  }, [toast.id, onDismiss]);

  return (
    <div className={`toast toast-${toast.tone}${leaving ? ' is-leaving' : ''}`} role="status">
      <CheckCircle2 size={18} aria-hidden="true" />
      <span>{toast.message}</span>
      <button type="button" aria-label="Dismiss notification" onClick={() => onDismiss(toast.id)}>
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function ToastViewport() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="toast-viewport" aria-live="polite" aria-relevant="additions">
      {toasts.map(toast => <Toast key={toast.id} toast={toast} onDismiss={dismiss} />)}
    </div>
  );
}
