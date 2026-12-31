import { useContext } from 'react';
import { QuickReserveContext } from '../context/quick-reserve-context.js';

export function useQuickReserve() {
  const ctx = useContext(QuickReserveContext);
  if (!ctx) {
    throw new Error('useQuickReserve must be used inside QuickReserveProvider');
  }
  return ctx;
}

export default useQuickReserve;
