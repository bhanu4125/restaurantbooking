import { useContext } from 'react';
import { ToastContext } from '../context/toast-context.js';

/**
 * Trigger styled toast notifications from any component inside <ToastProvider>.
 */
export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }

  return context;
}

export default useToast;
