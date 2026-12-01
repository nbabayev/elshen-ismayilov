import { api } from "@/@lib/api/interceptor";

export const getCategory = (type?: number | string) =>
  api.get(`/categories`, { params: { type } }).then((res) => res.data);

export const getCategories = (getHidden = false) =>
  api.get(`/categories`, { params: { getHidden } }).then((res) => res.data);

export const getCategoryById = (id: string | number) =>
  api.get(`/categories/${id}`).then((res) => res.data);

export const createCategory = (data: Record<string, unknown>) =>
  api.post("/categories", data).then((res) => res.data);

export const updateCategory = (id: string | number, data: Record<string, unknown>) =>
  api.patch(`/categories/${id}`, data).then((res) => res.data);

export const deleteCategory = (id: string | number) =>
  api.delete(`/categories/${id}`).then((res) => res.data);

export const toggleCategoryVisibility = (id: string | number) =>
  api.post(`/categories/visibility`, { id }).then((res) => res.data);