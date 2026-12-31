import { useCallback, useMemo, useState } from 'react';
import QuickBookDrawer from '../components/landing/QuickBookDrawer.jsx';
import { QuickReserveContext } from './quick-reserve-context.js';

/**
 * Global provider for the slide-over Quick Reserve Drawer so any page,
 * Navbar trigger, or Hero CTA can open live booking without leaving the route.
 */
export function QuickReserveProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialZone, setInitialZone] = useState('All Rooms');

  const openQuickReserve = useCallback((zone = 'All Rooms') => {
    setInitialZone(typeof zone === 'string' && zone ? zone : 'All Rooms');
    setIsOpen(true);
  }, []);

  const closeQuickReserve = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo(
    () => ({ isOpen, openQuickReserve, closeQuickReserve }),
    [isOpen, openQuickReserve, closeQuickReserve],
  );

  return (
    <QuickReserveContext.Provider value={value}>
      {children}
      <QuickBookDrawer
        isOpen={isOpen}
        onClose={closeQuickReserve}
        initialZone={initialZone}
      />
    </QuickReserveContext.Provider>
  );
}
