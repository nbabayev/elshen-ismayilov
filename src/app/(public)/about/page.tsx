"use client";

import { useState } from "react";
import ArticleDataUI from "@/app/components/molecules/ArticleCard/ArticleDataUI";
import Breadcrumb from "@/app/components/molecules/BreadCrumb/Breadcrumb";
import Gallery from "@/app/components/molecules/Gallery/Gallery";
import Section from "@/app/components/molecules/Section";
import Subscription from "@/app/components/molecules/Subscription/Subscription";
import Container from "@/app/components/shared/Container";
import SocialLinks from "@/app/components/shared/SocialLinks";
import { useAbout } from "@/app/hooks/useAbout";
import { useArticles } from "@/app/hooks/useArticle";
import { useGalleries } from "@/app/hooks/useGallery";
import { useInView } from "react-intersection-observer";

type AboutTab = "education" | "activity" | "books";

const TABS: { id: AboutTab; label: string }[] = [
  { id: "education", label: "Təhsil" },
  { id: "activity", label: "Fəaliyyət" },
  { id: "books", label: "Kitablar" },
];

export default function AboutPage() {
  const [activeTab, setActiveTab] = useState<AboutTab>("education");
  const { data: about, isLoading: aboutLoading } = useAbout();
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });
  const { data: articles, isLoading: articlesLoading } = useArticles({
    limit: 4,
    page: 1,
    enabled: inView,
  });
  const { data: galleriesData, isLoading: galleriesLoading } = useGalleries({
    page: 1,
    limit: 4,
    type: "image",
  });

  const tabContent = about?.[activeTab] || "";

  return (
    <>
      <Container>
        <Breadcrumb title="Haqqında" />
        {aboutLoading ? (
          <div className="mb-20 grid grid-cols-1 gap-10 md:grid-cols-[420px_minmax(0,1fr)] md:gap-15 lg:grid-cols-[420px_minmax(0,1fr)_auto]">
            <div className="aspect-[3/4] animate-pulse rounded-md bg-gray-200" />
            <div className="space-y-4">
              <div className="h-16 w-2/3 animate-pulse rounded bg-gray-200" />
              <div className="h-8 w-1/2 animate-pulse rounded bg-gray-200" />
              <div className="h-40 w-full animate-pulse rounded bg-gray-200" />
            </div>
            <div className="hidden h-48 w-10 animate-pulse rounded bg-gray-200 lg:block" />
          </div>
        ) : (
          <div className="mb-20 grid grid-cols-1 gap-10 md:grid-cols-[420px_minmax(0,1fr)] md:gap-12 lg:grid-cols-[420px_minmax(0,1fr)_auto] lg:gap-10">
            <div>
              {about?.poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={about.poster}
                  alt="Elşən İsmayılov"
                  className="w-full rounded-md object-cover"
                />
              ) : (
                <div className="aspect-[3/4] w-full rounded-md bg-[#f5f5f5]" />
              )}
            </div>

            <div className="min-w-0 font-lexend">
              {about?.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={about.logo}
                  alt="Elşən İsmayılov"
                  className="mb-8 max-w-[420px] object-none"
                />
              ) : null}

              <div className="mb-8 flex gap-8 border-b border-[#d9d9d9]">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`pb-3 text-sm transition-colors md:text-base ${
                        isActive
                          ? "border-b-2 border-[#C88445] font-medium text-[#003a3c]"
                          : "border-b-2 border-transparent text-[#8a8a8a] hover:text-[#003a3c]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {tabContent ? (
                <div
                  className="about-content space-y-4 text-[#606060] [&_a]:text-[#C88445] [&_h1]:mb-3 [&_h1]:text-lg [&_h1]:font-bold [&_h1]:text-[#003a3c] [&_h2]:mb-3 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-[#003a3c] [&_h3]:mb-2 [&_h3]:font-bold [&_h3]:text-[#003a3c] [&_p]:leading-relaxed [&_strong]:font-bold [&_strong]:text-[#003a3c]"
                  dangerouslySetInnerHTML={{ __html: tabContent }}
                />
              ) : (
                <p className="text-[#606060]">Yeni kitablar burada görünəcək</p>
              )}
            </div>

            <div className="hidden self-start pt-2 lg:block">
              <SocialLinks
                className="flex flex-col gap-3 text-[#003a3c]"
                linkClassName="flex h-12 w-12 items-center justify-center transition-colors hover:text-[#C88445]"
                iconClassName="block h-12 w-12 bg-current"
              />
            </div>
          </div>
        )}
      </Container>

      <Section
        label="Qalereya"
        icon="/icons/gallery.png"
        total={galleriesData?.totalItems}
        totalIcon="/icons/gallery_count.svg"
        isLoading={galleriesLoading}
      >
        <Gallery />
      </Section>

      <div className="bg-[url(/images/pattern2.png)] bg-[#003a3c]">
        <Container>
          <div className="flex justify-center py-10 md:py-12">
            <div className="w-full max-w-[520px]">
              <Subscription titleFont="text-lg md:text-xl" center="text-center" />
            </div>
          </div>
        </Container>
      </div>

      <div className="mt-15">
        <Section
          ref={ref}
          label="Son məqalələr"
          icon="/icons/pen.png"
          link="articles"
          total={articles?.total}
          totalIcon="/icons/article-icon.svg"
        >
          <ArticleDataUI
            data={articles}
            paginationOption={{ page: 1 }}
            setCurrentPage={() => undefined}
            columns={4}
            isLoading={articlesLoading || (inView && !articles)}
          />
        </Section>
      </div>
    </>
  );
}
