export interface SiteSettings {
  LogoHeader?: string | null;
  LogoFooter?: string | null;
  SubscribeImage?: string | null;
  SubscribeTitle?: string | null;
  SubscribeSignature?: string | null;
  Instagram?: string | null;
  Facebook?: string | null;
  Youtube?: string | null;
  Tiktok?: string | null;
  Telegram?: string | null;
  ShowStats?: boolean | null;
  StudentCount?: number | null;
}

export type SettingsUpdatePayload = Omit<
  SiteSettings,
  "LogoHeader" | "LogoFooter" | "SubscribeImage"
> & {
  LogoHeader?: string | File | null;
  LogoFooter?: string | File | null;
  SubscribeImage?: string | File | null;
};

export function getSettingText(value: unknown): string {
  if (typeof value !== "string") return "";

  const text = value.trim();
  if (!text || text.toLowerCase() === "null" || text.toLowerCase() === "undefined") {
    return "";
  }

  return text;
}
