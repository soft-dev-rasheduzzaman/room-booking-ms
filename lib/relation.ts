// Supabase joins can come back as an object or a one-item array; normalise to one object.
export function one<T>(v: T | T[] | null | undefined): T | undefined {
  if (Array.isArray(v)) return v[0];
  return v ?? undefined;
}
