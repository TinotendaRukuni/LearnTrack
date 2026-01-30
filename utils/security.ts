/**
 * Hashes a password using SHA-256 (Web Crypto API).
 * Note: In a real production app, salt handling and hashing should be done server-side.
 */
export const hashPassword = async (password: string): Promise<string> => {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
};

/**
 * Validates password strength.
 * Rules: Min 8 chars, at least 1 number.
 */
export const isPasswordStrong = (password: string): boolean => {
  return password.length >= 8 && /\d/.test(password);
};
