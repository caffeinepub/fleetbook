import { useState, useEffect } from 'react';

const ADMIN_SESSION_KEY = 'fleetbook_admin_session';
const ADMIN_USERNAME = 'admintest';
const ADMIN_PASSWORD = 'admintest';

interface AdminSession {
  isAuthenticated: boolean;
  timestamp: number;
}

export function useAdminAuth() {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const storedSession = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (storedSession) {
      try {
        const session: AdminSession = JSON.parse(storedSession);
        if (session.isAuthenticated) {
          setIsAdminAuthenticated(true);
        }
      } catch (error) {
        console.error('Failed to restore admin session:', error);
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = (username: string, password: string): { success: boolean; error?: string } => {
    // Trim whitespace from inputs for comparison
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (trimmedUsername === ADMIN_USERNAME && trimmedPassword === ADMIN_PASSWORD) {
      const session: AdminSession = {
        isAuthenticated: true,
        timestamp: Date.now(),
      };
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
      setIsAdminAuthenticated(true);
      return { success: true };
    } else {
      return { success: false, error: 'Invalid username or password' };
    }
  };

  const logout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setIsAdminAuthenticated(false);
  };

  return {
    isAdminAuthenticated,
    isLoading,
    login,
    logout,
  };
}
