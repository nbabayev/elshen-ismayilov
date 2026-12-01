import Navbar from "@/app/components/layouts/navbar";
import Footer from "@/app/components/layouts/Footer";
import ScrollToTop from "@/app/components/layouts/ScrollToTop";
import { MobileBottomNav } from "@/app/components/molecules/MobileNav";
import { connectDB } from "@/@lib/api/db";
import * as settingsService from "@/services/settings.service";
import type { SiteSettings } from "@/app/types/settings";
import type { ReactNode } from "react";

export default async function MainLayout({
  children,
}: {
  children: ReactNode;
}) {
  let initialSettings: SiteSettings | undefined;
  try {
    await connectDB();
    const settings = await settingsService.getSettings();
    if (settings) {
      const plain =
        typeof settings.get === "function"
          ? settings.get({ plain: true })
          : settings;
      initialSettings = {
        LogoHeader: plain?.LogoHeader || null,
        LogoFooter: plain?.LogoFooter || null,
        SubscribeImage: plain?.SubscribeImage || null,
        SubscribeTitle: plain?.SubscribeTitle || null,
        SubscribeSignature: plain?.SubscribeSignature || null,
        Instagram: plain?.Instagram || null,
        Facebook: plain?.Facebook || null,
        Youtube: plain?.Youtube || null,
        Tiktok: plain?.Tiktok || null,
        Telegram: plain?.Telegram || null,
        ShowStats: Boolean(plain?.ShowStats),
        StudentCount: Number(plain?.StudentCount) || 0,
      };
    }
  } catch (e) {
    console.error("MainLayout settings:", e);
  }

  return (
    <>
      <header>
        <Navbar initialSettings={initialSettings} />
      </header>
      <main>{children}</main>
      <Footer initialSettings={initialSettings} />
      <ScrollToTop />
      <MobileBottomNav />
    </>
  );
}
