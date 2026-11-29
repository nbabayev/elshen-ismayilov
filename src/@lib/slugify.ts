/** Məqalə slug-u: kiçik hərf, tire, ə/basic Latin translit. */
export function slugifyTitle(title: string): string {
  const map: Record<string, string> = {
    ə: "e",
    ö: "o",
    ü: "u",
    ğ: "g",
    ş: "s",
    ç: "c",
    ı: "i",
    Ə: "e",
    Ö: "o",
    Ü: "u",
    Ğ: "g",
    Ş: "s",
    Ç: "c",
    İ: "i",
    I: "i",
  };

  const normalized = title
    .trim()
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

  return normalized
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
