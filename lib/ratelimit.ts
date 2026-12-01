const fails = new Map<string, number[]>();
const WINDOW = 15 * 60 * 1000;
const recent = (k: string) => (fails.get(k) ?? []).filter((t) => Date.now() - t < WINDOW);
export const isLimited = (k: string, max = 5) => recent(k).length >= max;
export const recordFail = (k: string) => fails.set(k, [...recent(k), Date.now()]);
export const clearFails = (k: string) => fails.delete(k);
