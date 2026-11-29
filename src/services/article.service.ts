import {
  GetAllArticlesParams,
  GetSelectedResult,
  SelectedArticleWithArticle,
} from "@/app/types";
import {
  Article as ArticleModel,
  ArticleCategory,
  Category,
  SelectedArticle,
  ArticleSlugAlias,
} from "@/models/index";
import { Op, WhereOptions, FindOptions, InferAttributes } from "sequelize";
import { contentListOrder, moveSortOrder, toggleHiddenFlag } from "@/services/content-order";
type Article = InferAttributes<typeof ArticleModel>;

export async function resolveArticleSlug(
  slug: string
): Promise<{ article: Article | null; redirectTo?: string }> {
  const direct = await ArticleModel.findOne({
    where: { Slug: slug, isDeleted: false },
  });
  if (direct) {
    return { article: direct.toJSON() as Article };
  }

  const alias = await ArticleSlugAlias.findOne({ where: { OldSlug: slug } });
  if (!alias) {
    return { article: null };
  }

  const article = await ArticleModel.findOne({
    where: { Id: alias.ArticleId, isDeleted: false },
  });
  if (!article) {
    return { article: null };
  }

  return { article: article.toJSON() as Article, redirectTo: article.Slug };
}

async function rememberSlugAlias(oldSlug: string, articleId: number) {
  if (!oldSlug?.trim()) return;
  await ArticleSlugAlias.upsert({
    OldSlug: oldSlug,
    ArticleId: articleId,
  });
}


type CategoryNode = {
  Id: number;
  ParentId: number | null;
};

async function getAllDescendantCategoryIds(
  categoryIds: number[]
): Promise<number[]> {
  if (!categoryIds || categoryIds.length === 0) return [];

  const allIds = new Set(categoryIds);
  const toProcess = [...categoryIds];

  while (toProcess.length > 0) {
    const currentIds = toProcess.splice(0, 100); // Process in batches
    const children = await Category.findAll({
      where: {
        ParentId: { [Op.in]: currentIds },
        isDeleted: 0,
      },
      attributes: ["Id"],
      raw: true,
    });

    children.forEach((child: { Id: number }) => {
      if (!allIds.has(child.Id)) {
        allIds.add(child.Id);
        toProcess.push(child.Id);
      }
    });
  }

  return Array.from(allIds);
}

async function getRootCategoryIds(
  categories: CategoryNode[]
): Promise<number[]> {
  const rootIds = new Set<number>();

  for (const category of categories) {
    let currentId = Number(category.Id);
    let parentId =
      category.ParentId !== null ? Number(category.ParentId) : null;
    const visited = new Set<number>([currentId]);

    while (parentId !== null) {
      if (visited.has(parentId)) {
        throw new Error(`Category hierarchy cycle detected: ${parentId}`);
      }

      visited.add(parentId);

      const parent = (await Category.findOne({
        where: { Id: parentId, isDeleted: false },
        attributes: ["Id", "ParentId"],
        raw: true,
      })) as CategoryNode | null;

      if (!parent) break;

      currentId = Number(parent.Id);
      parentId =
        parent.ParentId !== null ? Number(parent.ParentId) : null;
    }

    rootIds.add(currentId);
  }

  return Array.from(rootIds);
}

export const getAll = async ({
  categoryIds,
  search,
  selectedOnly,
  includeHidden,
  limit,
  page,
}: GetAllArticlesParams): Promise<{
  data: (Article & { isSelected: boolean })[];
  total: number;
}> => {
  // if (forHomepage === "homepage") {
  //   const homepageResult = await getHomepageArticles(Number(limit) || 4);
  //   return {
  //     ...homepageResult,
  //     data: homepageResult.data.map((article) => ({
  //       ...article,
  //       isSelected: false,
  //     })),
  //   };
  // }

  const perPage = Number(limit) || 10;
  const currentPage = Number(page) || 1;

  const where: WhereOptions<Article> = { isDeleted: false };

  if (!includeHidden) {
    where.isHidden = false;
  }

  if (search) {
    where.Title = { [Op.like]: `%${search}%` };
  }

  const selectedArticles = await SelectedArticle.findAll({
    where: { isDeleted: false },
    attributes: ["ObjectId"],
    raw: true,
  });
  const selectedIds = new Set(selectedArticles.map((s: any) => s.ObjectId));

  if (selectedOnly) {
    (where as any).Id = { [Op.in]: Array.from(selectedIds) };
  }

  let formattedCategoryIds: number[] = [];
  if (categoryIds !== undefined && categoryIds !== null) {
    if (Array.isArray(categoryIds)) {
      formattedCategoryIds = categoryIds.map(Number);
    } else if (typeof categoryIds === "string") {
      const trimmed = categoryIds.trim();
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            formattedCategoryIds = parsed.map(Number);
          } else {
            formattedCategoryIds = [Number(parsed)];
          }
        } catch {
          formattedCategoryIds = trimmed
            .slice(1, -1)
            .split(",")
            .map((item) => Number(item.trim()));
        }
      } else if (trimmed.includes(",")) {
        formattedCategoryIds = trimmed
          .split(",")
          .map((item) => Number(item.trim()));
      } else {
        formattedCategoryIds = [Number(trimmed)];
      }
    } else {
      formattedCategoryIds = [Number(categoryIds)];
    }
  }

  // Expand parent categories to include all their descendants
  if (formattedCategoryIds.length > 0) {
    formattedCategoryIds = await getAllDescendantCategoryIds(
      formattedCategoryIds
    );
  }

  const options: FindOptions<Article> = {
    where,
    limit: perPage,
    offset: (currentPage - 1) * perPage,
    order: contentListOrder,
    attributes: { exclude: ["Content"] },
  };

  const isUmumi =
    !formattedCategoryIds?.length || formattedCategoryIds.includes(9999);

  if (!isUmumi) {
    options.include = [
      {
        model: Category,
        as: "categories",
        where: { Id: { [Op.in]: formattedCategoryIds }, isDeleted: 0 },
        through: { attributes: [], where: { isDeleted: 0 } },
        required: true,
      },
    ];
  }

  const total = await ArticleModel.count({
    ...options,
    distinct: true, // 👈 Dublikatları və JOIN çaşqınlığını aradan qaldırır
  });

  const rows = await ArticleModel.findAll(options);

  const data = rows.map((row: InstanceType<typeof ArticleModel>) => {
    const plain = row.toJSON() as Article;
    return { ...plain, isSelected: selectedIds.has(plain.Id) };
  });

  return { data, total };
};

export const getById = async (slug: string): Promise<Article | null> => {
  const resolved = await resolveArticleSlug(slug);
  if (!resolved.article) return null;

  const article = await ArticleModel.findOne({
    where: { Id: resolved.article.Id, isDeleted: false },
    include: [
      {
        model: Category,
        as: "categories",
        through: { attributes: [] },
      },
    ],
  });
  if (!article) return null;

  return article.toJSON();
};

export const findBySlug = async (slug: string): Promise<Article | null> => {
  return ArticleModel.findOne({
    where: { Slug: slug, isDeleted: false },
  });
};

interface CreateArticlePayload {
  Title: string;
  Slug: string;
  ShortDescription?: string;
  Content?: string;
  Image?: string;
  ViewDate?: Date;
  ReadMinute?: number;
  NotifyUsers?: boolean;
  CategoryIds?: number[];
}

export const create = async (
  payload: CreateArticlePayload
): Promise<Article> => {
  const minOrder = await ArticleModel.min("SortOrder", {
    where: { isDeleted: false },
  });
  const sortOrder = Number.isFinite(Number(minOrder)) ? Number(minOrder) - 1 : 0;

  let article = await ArticleModel.create({
    ...payload,
    SortOrder: sortOrder,
    CreatedDate: new Date(),
  });

  if (payload?.CategoryIds && payload?.CategoryIds.length > 0) {
    const records = payload?.CategoryIds.map((catId) => ({
      CategoryId: catId,
      ModelId: article.Id,
      isDeleted: false,
      CreatedDate: new Date(),
    }));

    await ArticleCategory.bulkCreate(records);
  }

  const articleWithCategories = await ArticleModel.findByPk(article.Id, {
    include: [
      {
        model: Category,
        as: "categories",
        through: { attributes: [] },
      },
    ],
  });

  if (!articleWithCategories) {
    throw new Error("Could not retrieve the article after creation.");
  }

  return articleWithCategories;
};

export const update = async (
  id: number,
  payload: Partial<CreateArticlePayload>
): Promise<Article> => {
  const existing = await ArticleModel.findByPk(id);
  if (!existing) {
    throw new Error("Məqalə tapılmadı");
  }

  const previousSlug = existing.Slug as string;
  const nextSlug = payload.Slug?.trim();
  if (nextSlug && nextSlug !== previousSlug) {
    await rememberSlugAlias(previousSlug, id);
  }

  await ArticleModel.update(payload, { where: { Id: id } });

  // 2. Əgər categoryIds varsa, category-ləri yenilə
  if (payload?.CategoryIds && payload?.CategoryIds.length > 0) {
    // Köhnə category-ləri sil
    await ArticleCategory.destroy({
      where: { ModelId: id },
    });

    // Yeni category-ləri yarat
    const records = payload?.CategoryIds.map((catId) => ({
      CategoryId: catId,
      ModelId: id,
      isDeleted: false,
      CreatedDate: new Date(),
    }));

    await ArticleCategory.bulkCreate(records);
  }

  // 3. Yenilənmiş article-i gətir
  const articleWithCategories = await ArticleModel.findByPk(id, {
    include: [
      {
        model: Category,
        as: "categories",
        through: { attributes: [] },
      },
    ],
  });

  if (!articleWithCategories) {
    throw new Error("Could not retrieve the article after update.");
  }

  return articleWithCategories.toJSON();
};

export const remove = async (id: number): Promise<[number]> => {
  return ArticleModel.update(
    { isDeleted: true, LastUpdate: new Date() },
    { where: { Id: id } }
  );
};

export const getSimilar = async (
  slug: string,
  limit: number = 4
): Promise<Article[]> => {
  const currentArticle = await ArticleModel.findOne({
    where: { Slug: slug, isDeleted: false },
    include: [
      {
        model: Category,
        as: "categories",
        where: { isDeleted: false },
        through: { attributes: [], where: { isDeleted: false } },
      },
    ],
  });

  if (!currentArticle) return [];

  const currentCategories = (currentArticle as any)
    .categories as CategoryNode[];

  if (!currentCategories?.length) return [];

  const rootCategoryIds = await getRootCategoryIds(currentCategories);
  const scopeCategoryIds = await getAllDescendantCategoryIds(rootCategoryIds);

  const similar = await ArticleModel.findAll({
    where: {
      Id: { [Op.ne]: currentArticle.Id },
      isDeleted: false,
      isHidden: false,
    },
    include: [
      {
        model: Category,
        as: "categories",
        where: {
          Id: { [Op.in]: scopeCategoryIds },
          isDeleted: false,
        },
        required: true,
        through: { attributes: [], where: { isDeleted: false } },
      },
    ],
    limit,
    order: contentListOrder,
  });

  return JSON.parse(JSON.stringify(similar));
};

export const getHomepageArticles = async (
  limit: number = 4
): Promise<{ data: Article[]; total: number }> => {
  const options: FindOptions<Article> = {
    where: { isDeleted: false, isHidden: false },
    order: contentListOrder,
  };

  const total = await ArticleModel.count(options);
  const rows = await ArticleModel.findAll({ ...options, limit: Number(limit) });

  return { data: rows, total };
};

/**
 * Ana səhifə üçün admin tərəfindən seçilmiş məqalələri gətirir.
 * @param {number} limit - Gətiriləcək məqalə sayı
 */
export const getSelectedArticles = async (): Promise<GetSelectedResult> => {
  const result = await SelectedArticle.findAndCountAll({
    where: { isDeleted: false },
    include: [
      {
        model: ArticleModel,
        as: "article",
        where: { isDeleted: false, isHidden: false },
        required: true,
        attributes: [
          "Id",
          "Title",
          "Slug",
          "ShortDescription",
          "Image",
          "CreatedDate",
          "ViewCount",
        ],
      },
    ],
    order: [
      [{ model: ArticleModel, as: "article" }, "SortOrder", "ASC"],
      [{ model: ArticleModel, as: "article" }, "CreatedDate", "DESC"],
    ],
    // distinct: true,
  });

  const total = await ArticleModel.count({
    where: {
      isDeleted: 0,
      isHidden: false,
    },
  });
  return {
    data: result.rows.map((item: SelectedArticleWithArticle) => ({
      selectionId: item.Id,
      selectedDate: item.CreatedDate,
      article: {
        Id: item.article.Id,
        Title: item.article.Title,
        Slug: item.article.Slug,
        ShortDescription: item.article.ShortDescription,
        Image: item.article.Image,
        CreatedDate: item.article.CreatedDate,
        ViewCount: item.article.ViewCount,
      },
    })),
    total,
    count: result.count,
  };
};

/**
 * Bir məqalənin "seçilmiş" statusunu dəyişir (toggle).
 * @param {number} articleId - Məqalənin ID-si
 */
export const moveArticle = (id: number, direction: "up" | "down") =>
  moveSortOrder(ArticleModel, { isDeleted: false }, id, direction);

export const toggleArticleVisibility = (id: number) =>
  toggleHiddenFlag(ArticleModel, id, false);

export const toggleArticleSelection = async (
  articleId: number
): Promise<{
  success: boolean;
  message: string;
  action: "removed" | "added";
}> => {
  const existing = await SelectedArticle.findOne({
    where: { ObjectId: articleId, isDeleted: false },
  });

  if (existing) {
    // Əgər artıq seçilibsə, seçimdən çıxar (soft delete)
    await existing.update({ isDeleted: true });
    return {
      success: true,
      message: "Məqalə seçimdən çıxarıldı",
      action: "removed",
    };
  } else {
    // Əgər seçilməyibsə, seçilmişlərə əlavə et
    const previouslyDeleted = await SelectedArticle.findOne({
      where: { ObjectId: articleId, isDeleted: true },
    });

    if (previouslyDeleted) {
      // Əgər əvvəl silinibse, statusunu bərpa et
      await previouslyDeleted.update({ isDeleted: false });
    } else {
      // Əgər heç vaxt olmayıbsa, yeni qeyd yarat
      await SelectedArticle.create({
        ObjectId: articleId,
        isDeleted: false,
      });
    }
    return { success: true, message: "Məqalə seçildi", action: "added" };
  }
};
