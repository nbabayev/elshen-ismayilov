import Navbar from "@/app/components/layouts/navbar/navbar";
import Footer from "@/app/components/layouts/navbar/Footer/Footer";
import ScrollToTop from "@/app/components/layouts/ScrollToTop";
import { MobileBottomNav } from "@/app/components/molecules/MobileNav";
import { connectDB } from "@/@lib/api/db";
import * as settingsService from "@/services/settings.service";

export default async function MainLayout({ children }) {
  let initialLogoHeader = null;
  try {
    await connectDB();
    const settings = await settingsService.getSettings();
    if (settings) {
      const plain =
        typeof settings.get === "function"
          ? settings.get({ plain: true })
          : settings;
      initialLogoHeader = plain?.LogoHeader || null;
    }
  } catch (e) {
    console.error("MainLayout settings:", e);
  }

  return (
    <>
      <header>
        <Navbar initialLogoHeader={initialLogoHeader} />
      </header>
      <main>{children}</main>
      <Footer />
      <ScrollToTop />
      <MobileBottomNav />
    </>
  );
}
