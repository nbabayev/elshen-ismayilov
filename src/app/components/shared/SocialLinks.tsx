"use client";

import { useSettings } from "@/app/hooks/useSettings";
import { getSettingText, type SiteSettings } from "@/app/types/settings";

interface SocialLinksProps {
  settings?: SiteSettings;
  className?: string;
  linkClassName?: string;
  iconClassName?: string;
}

const socialItems: Array<{
  field: keyof Pick<
    SiteSettings,
    "Instagram" | "Facebook" | "Youtube" | "Tiktok" | "Telegram"
  >;
  label: string;
  icon: string;
}> = [
  { field: "Instagram", label: "Instagram", icon: "/icons/ig.svg" },
  { field: "Facebook", label: "Facebook", icon: "/icons/fb.svg" },
  { field: "Youtube", label: "YouTube", icon: "/icons/yt.svg" },
  { field: "Tiktok", label: "TikTok", icon: "/icons/tk.svg" },
  { field: "Telegram", label: "Telegram", icon: "/icons/telegram.svg" },
];

function getExternalUrl(value: unknown): string {
  const text = getSettingText(value);
  if (!text) return "";

  const candidate = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : "";
  } catch {
    return "";
  }
}

const SocialLinks = ({
  settings: providedSettings,
  className = "socialLink flex flex-col gap-2 text-[20px] text-[#CECECE] md:text-[24px]",
  linkClassName = "",
  iconClassName = "block h-12 w-12 bg-current",
}: SocialLinksProps) => {
  const { data: queriedSettings } = useSettings({
    initialData: providedSettings,
  });
  const settings = queriedSettings || providedSettings;
  const visibleItems = socialItems
    .map((item) => ({
      ...item,
      href: getExternalUrl(settings?.[item.field]),
    }))
    .filter((item) => item.href);

  if (visibleItems.length === 0) return null;

  return (
    <div className={className}>
      {visibleItems.map((item) => (
        <a
          key={item.field}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          className={linkClassName}
        >
          <span
            aria-hidden="true"
            className={iconClassName}
            style={{
              maskImage: `url(${item.icon})`,
              WebkitMaskImage: `url(${item.icon})`,
              maskSize: "contain",
              maskRepeat: "no-repeat",
              maskPosition: "center",
            }}
          />
        </a>
      ))}
    </div>
  );
};

export default SocialLinks;
