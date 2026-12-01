import type { MetadataRoute } from "next";
import { connectDB } from "@/@lib/api/db";
import { Article, Book } from "@/models";
import { absoluteUrl, getSiteUrl } from "@/app/utils/seo";

const SECTION_PATHS = [
  "/lessons",
  "/sermons",
  "/speeches",
  "/trainings",
  "/articles",
  "/books",
] as const;

const STATIC_PATHS = [
  "/",
  "/about",
  "/contact",
  "/gallery",
  ...SECTION_PATHS,
] as const;

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: path === "/" ? getSiteUrl() : absoluteUrl(path),
    lastModified: new Date(),
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));

  try {
    await connectDB();

    const [articles, books] = await Promise.all([
      Article.findAll({
        where: { isDeleted: false, isHidden: false },
        attributes: ["Slug", "LastUpdate", "CreatedDate"],
        order: [["CreatedDate", "DESC"]],
      }),
      Book.findAll({
        where: { isDeleted: false },
        attributes: ["Slug", "LastUpdate", "CreatedDate"],
        order: [["CreatedDate", "DESC"]],
      }),
    ]);

    const articleEntries: MetadataRoute.Sitemap = articles
      .map((row: { toJSON: () => Record<string, unknown> }) => {
        const data = row.toJSON();
        const slug = data.Slug as string | undefined;
        if (!slug) return null;
        return {
          url: absoluteUrl(`/articles/${slug}`),
          lastModified:
            (data.LastUpdate as Date | undefined) ||
            (data.CreatedDate as Date | undefined) ||
            new Date(),
          changeFrequency: "monthly" as const,
          priority: 0.8,
        };
      })
      .filter(Boolean) as MetadataRoute.Sitemap;

    const bookEntries: MetadataRoute.Sitemap = books
      .map((row: { toJSON: () => Record<string, unknown> }) => {
        const data = row.toJSON();
        const slug = data.Slug as string | undefined;
        if (!slug) return null;
        return {
          url: absoluteUrl(`/books/${slug}`),
          lastModified:
            (data.LastUpdate as Date | undefined) ||
            (data.CreatedDate as Date | undefined) ||
            new Date(),
          changeFrequency: "monthly" as const,
          priority: 0.8,
        };
      })
      .filter(Boolean) as MetadataRoute.Sitemap;

    return [...baseEntries, ...articleEntries, ...bookEntries];
  } catch (error) {
    console.error("sitemap generation failed:", error);
    return baseEntries;
  }
}
