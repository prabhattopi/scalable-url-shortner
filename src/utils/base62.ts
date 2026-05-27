const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BASE = ALPHABET.length;

/**
 * SENIOR OPTIMIZATION:
 * Converts a base-10 integer into a Base62 string.
 * Example: 125,193,205 becomes 'cb1gZ'
 */
export const encodeId = (num: number): string => {
  if (num === 0) return ALPHABET[0];
  
  let shortString = "";
  while (num > 0) {
    shortString = ALPHABET[num % BASE] + shortString;
    num = Math.floor(num / BASE);
  }
  
  return shortString;
};