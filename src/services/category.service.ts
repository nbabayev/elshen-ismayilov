import { Category } from "@/models/index";

type CategoryRow = {
  Id: number;
  ParentId?: number | null;
  Name: string;
  isHidden?: number;
  Type?: number;
  isHeader?: number;
  isDeleted?: number;
  [key: string]: unknown;
};

type CategoryTreeNode = CategoryRow & { children: CategoryTreeNode[] };

function buildTree(rows: CategoryRow[]): CategoryTreeNode[] {
  const byId = new Map<number, CategoryTreeNode>();
  for (const r of rows) {
    byId.set(r.Id, { ...r, children: [] });
  }
  const roots: CategoryTreeNode[] = [];

  for (const item of byId.values()) {
    if (item.ParentId) {
      const parent = byId.get(item.ParentId);
      if (parent) parent.children.push(item);
      else roots.push(item);
    } else {
      roots.push(item);
    }
  }

  const sortFn = (a: CategoryTreeNode, b: CategoryTreeNode) =>
    a.Name.localeCompare(b.Name);

  function dfs(node: CategoryTreeNode) {
    node.children.sort(sortFn);
    node.children.forEach(dfs);
  }

  roots.sort(sortFn);
  roots.forEach(dfs);

  return roots;
}

export async function getFlat(type?: number) {
  const where: Record<string, unknown> = { isDeleted: 0 };
  if (type !== undefined) {
    where.Type = type;
  }

  const rows = await Category.findAll({
    where,
    order: [
      ["ParentId", "ASC"],
      ["Name", "ASC"],
    ],
    raw: true,
  });

  return rows as CategoryRow[];
}

export async function getTree(type?: number) {
  const rows = await getFlat(type);
  return buildTree(rows);
}

export async function getById(id: string | number) {
  const row = await Category.findByPk(id, { raw: true });
  return row || null;
}

export async function createCategory(body: Record<string, any>) {
  const created = await Category.create({
    Name: body.Name,
    ParentId: body.ParentId ?? null,
    Type: body.Type ?? 1,
    isHeader: body.isHeader ?? 0,
    isDeleted: 0,
    isHidden: body.isHidden ?? 0,
  });

  return created.get({ plain: true });
}

export async function updateCategory(id: string | number, body: Record<string, any>) {
  const data: Record<string, unknown> = {};

  const fields = [
    "Name",
    "ParentId",
    "Type",
    "isHeader",
    "isHidden",
    "isDeleted",
  ];

  fields.forEach((field) => {
    const value =
      body[field] !== undefined ? body[field] : body[field.toLowerCase()];

    if (value !== undefined) {
      data[field] = value;
    }
  });

  if (Object.keys(data).length > 0) {
    await Category.update(data, { where: { Id: id } });
  }

  return getById(id);
}

export async function moveCategory(
  id: string | number,
  newParentId: string | number | null | undefined
) {
  if (newParentId && Number(newParentId) === Number(id)) {
    throw new Error("Cannot set category as its own parent");
  }

  await Category.update(
    { ParentId: newParentId ?? null },
    { where: { Id: id } }
  );

  return getById(id);
}

export async function removeCategory(id: string | number) {
  await Category.update({ isDeleted: 1 }, { where: { Id: id } });

  return { ok: true };
}

export async function toggleCategoryVisibility(id: string | number) {
  const row = await Category.findByPk(id);
  if (!row) {
    throw new Error("Kateqoriya tapılmadı");
  }
  const nextHidden = row.isHidden ? 0 : 1;
  await row.update({ isHidden: nextHidden });
  return { isHidden: Boolean(nextHidden) };
}