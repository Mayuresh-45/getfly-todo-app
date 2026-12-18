import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  authApi,
  clearToken,
  getToken,
  setToken,
  UNAUTHORIZED_EVENT,
} from '../services/apiClient.js';

const AuthContext = createContext(null);

/**
 * Holds the authenticated user and the token lifecycle.
 * status: 'loading' while restoring a session, then 'authenticated' | 'anonymous'.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (getToken() ? 'loading' : 'anonymous'));

  // Session restoration: if a token survived a refresh, confirm it with the
  // API and recover the current user before rendering protected routes.
  useEffect(() => {
    if (!getToken()) return undefined;

    let cancelled = false;
    (async () => {
      try {
        const data = await authApi.me();
        if (cancelled) return;
        setUser(data.user);
        setStatus('authenticated');
      } catch {
        if (cancelled) return;
        clearToken();
        setUser(null);
        setStatus('anonymous');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Any 401 from the API (expired/invalid token) drops the session so the app
  // can redirect to the login screen.
  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      setStatus('anonymous');
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authApi.login({ email, password });
    setToken(data.token);
    setUser(data.user);
    setStatus('authenticated');
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await authApi.register({ name, email, password });
    setToken(data.token);
    setUser(data.user);
    setStatus('authenticated');
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setStatus('anonymous');
  }, []);

  // Update the signed-in user's own profile and refresh the in-memory user so
  // the sidebar, profile page and dashboard greeting all reflect the change.
  const updateProfile = useCallback(async (name) => {
    const data = await authApi.updateProfile({ name });
    setUser(data.user);
    return data.user;
  }, []);

  // Change the signed-in user's password. The JWT is stateless and stays
  // valid, so this does NOT sign the user out or invalidate the session.
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    return authApi.changePassword({ currentPassword, newPassword });
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
    }),
    [user, status, login, register, logout, updateProfile, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}
