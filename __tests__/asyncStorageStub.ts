// Minimal in-memory stand-in so storage parsing can be tested without React Native.
const mem = new Map<string, string>();
export default {
  getItem: async (k: string) => mem.get(k) ?? null,
  setItem: async (k: string, v: string) => void mem.set(k, v),
};
