import { api } from "@/@lib/api/interceptor";

export const getSettings = () => api.get(`/settings`).then((res) => res.data);

export const updateSettings = (data: Record<string, unknown>) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    const value = data[key];
    if (value === undefined || value === null) return;
    if (typeof value === "string" || value instanceof Blob) {
      formData.append(key, value);
    } else {
      formData.append(key, String(value));
    }
  });
  return api.put(`/settings`, formData).then((res) => res.data);
};