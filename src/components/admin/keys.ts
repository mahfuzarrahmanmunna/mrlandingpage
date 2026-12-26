export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");

/**
 * Fills blank keys from the row's name, or with a number when the name has no Latin
 * letters (e.g. Bangla). Existing keys never change: past orders refer to them.
 */
export function fillKeys<K extends string, T extends Record<K, string>>(rows: T[], field: K, nameOf: (row: T) => string, prefix: string): T[] {
  const used = new Set(rows.map((r) => r[field].trim()).filter(Boolean));
  return rows.map((row) => {
    if (row[field].trim()) return row;
    const base = slugify(nameOf(row));
    let key = base || `${prefix}-1`;
    for (let n = 2; used.has(key); n++) key = `${base || prefix}-${n}`;
    used.add(key);
    return { ...row, [field]: key };
  });
}
