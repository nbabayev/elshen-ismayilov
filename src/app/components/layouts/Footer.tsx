"use client";
import Container from "@/app/components/shared/Container";
import Link from "next/link";
import Subscription from "@/app/components/molecules/Subscription/Subscription";
import { useSettings } from "@/app/hooks/useSettings";
import SocialLinks from "@/app/components/shared/SocialLinks";
import { getSettingText, type SiteSettings } from "@/app/types/settings";

interface FooterProps {
  initialSettings?: SiteSettings;
}

const Footer = ({ initialSettings }: FooterProps) => {
  const { data: settings } = useSettings({ initialData: initialSettings });
  const resolvedSettings = settings || initialSettings;
  const logoSrc =
    getSettingText(resolvedSettings?.LogoFooter) || "/images/footer-logo.png";

  return (
    <footer className="bg-[#003A3C] mt-20 md:mt-40 relative pb-20 min-[994px]:pb-0">
      {/* Background Pattern */}
      <div className="absolute top-0 left-0 w-full h-[200px] bg-[url(/images/footer-pattern.png)] bg-repeat-x bg-top opacity-30 pointer-events-none" />

      <Container>
        {/* ========================================== */}
        {/* 1. DESKTOP DESIGN (Hidden on Mobile)       */}
        {/* ========================================== */}
        <div className="hidden md:grid grid-cols-[1fr_auto] pt-[80px] pb-10 relative z-10">
          <div className="grid grid-cols-[auto_1fr] gap-20">
            {/* Logo Section */}
            <div>
              <img src={logoSrc} alt="Elşən İsmayılov" />
            </div>

            {/* Links Grid */}
            <div className="grid grid-cols-2 gap-x-12 gap-y-4 font-[lexend] text-white/80 text-base">
              <Link href="/" className="hover:text-[#C88445] transition-colors">
                Əsas səhifə
              </Link>
              <Link
                href="/about"
                className="hover:text-[#C88445] transition-colors"
              >
                Haqqında
              </Link>
              <Link
                href="/lessons"
                className="hover:text-[#C88445] transition-colors"
              >
                Dərslər
              </Link>
              <Link
                href="/sermons"
                className="hover:text-[#C88445] transition-colors"
              >
                Moizələr
              </Link>
              <Link
                href="/trainings"
                className="hover:text-[#C88445] transition-colors"
              >
                Təlimlər
              </Link>
              <Link
                href="/speeches"
                className="hover:text-[#C88445] transition-colors"
              >
                Verilişlər
              </Link>
              <Link
                href="/articles"
                className="hover:text-[#C88445] transition-colors"
              >
                Məqalələr
              </Link>
              <Link
                href="/gallery"
                className="hover:text-[#C88445] transition-colors"
              >
                Qalereya
              </Link>
              <Link
                href="/books"
                className="hover:text-[#C88445] transition-colors"
              >
                Kitablar
              </Link>
              <Link
                href="/contact"
                className="hover:text-[#C88445] transition-colors"
              >
                Əlaqə
              </Link>
            </div>
          </div>

          {/* Subscription (Right Aligned) */}
          <div className="w-[350px]">
            <Subscription titleFont="text-sm" center="items-start" />

            {/* Social Icons for Desktop */}
          </div>
        </div>

        {/* ========================================== */}
        {/* 2. MOBILE DESIGN (Matching your Photo)     */}
        {/* ========================================== */}
        <div className="md:hidden pt-[60px] relative z-10">
          {/* Logo & Subtitle */}
          <div className="mb-12 ">
            <img src={logoSrc} alt="Elşən İsmayılov" className="h-16 mb-2" />
          </div>

          {/* Subscription Box */}
          <div className="w-full mb-4 flex md:hidden flex-col items-center">
            <Subscription
              titleFont="text-sm leading-snug"
              center="flex flex-col items-center"
            />
            <SocialLinks
              settings={resolvedSettings}
              className="mt-4 flex gap-3 text-white"
              linkClassName="flex h-7 w-7 items-center justify-center transition-colors hover:text-white/80"
              iconClassName="block h-7 w-7 bg-current"
            />
          </div>
        </div>

        {/* Desktop Copyright Bottom (Only on Desktop) */}
        <div
          className="flex flex-col md:flex-row
           justify-between items-center border-t border-white/10 py-6"
        >
          <div className="text-white/40 text-sm">
            <span>© {new Date().getFullYear()} Bütün hüquqlar qorunur.</span>
          </div>
          <SocialLinks
            settings={resolvedSettings}
            className="hidden gap-3 text-white md:flex"
            linkClassName="flex h-7 w-7 items-center justify-center transition-colors hover:text-white/80"
            iconClassName="block h-7 w-7 bg-current"
          />
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
