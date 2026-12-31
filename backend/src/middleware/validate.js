export const isEmail = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 120;
export const isUsername = (v) => typeof v === 'string' && /^[a-zA-Z0-9_.]{3,20}$/.test(v);
export const str = (v) => (typeof v === 'string' ? v.trim() : '');

// Allow only small image data URLs (avatar). ~2MB limit.
export const isAvatar = (v) => v === '' || (typeof v === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,/.test(v) && v.length < 2_800_000);

export function passwordProblem(p) {
  if (typeof p !== 'string' || p.length < 8) return 'Password must be at least 8 characters';
  if (p.length > 100) return 'Password is too long';
  return null;
}
