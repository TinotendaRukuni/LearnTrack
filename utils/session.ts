import { Session, UserRole } from '../types';

const SESSION_KEY = 'lt_session';
const SESSION_DURATION_MS = 30 * 60 * 1000; // 30 Minutes

/**
 * Generates a pseudo-random session token.
 * In production, this should come from the backend.
 */
export const generateToken = (): string => {
  return Math.random().toString(36).substring(2) + 
         Math.random().toString(36).substring(2) + 
         Date.now().toString(36);
};

/**
 * Creates a new session object.
 */
export const createSession = (adminId: string, schoolId: string): Session => {
  return {
    token: generateToken(),
    adminId,
    schoolId,
    role: 'ADMIN',
    expiresAt: Date.now() + SESSION_DURATION_MS
  };
};

/**
 * Saves session to local storage.
 */
export const saveSession = (session: Session): void => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

/**
 * Retrieves and validates the current session.
 * Returns null if expired or missing.
 */
export const getActiveSession = (): Session | null => {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;

  try {
    const session: Session = JSON.parse(stored);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
};

/**
 * Extends the session expiry time if active.
 */
export const extendSession = (): void => {
  const session = getActiveSession();
  if (session) {
    session.expiresAt = Date.now() + SESSION_DURATION_MS;
    saveSession(session);
  }
};

/**
 * Clears the session (Logout).
 */
export const clearSession = (): void => {
  localStorage.removeItem(SESSION_KEY);
};
