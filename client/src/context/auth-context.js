import { createContext } from 'react';

// Kept in its own module so AuthContext.jsx only exports the provider component
// (and React Fast Refresh stays happy).
export const AuthContext = createContext(null);
