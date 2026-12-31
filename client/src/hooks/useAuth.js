import { useContext } from 'react';
import { AuthContext } from '../context/auth-context.js';

/**
 * Access the AMBRA auth session from any component inside <AuthProvider>.
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

export default useAuth;
