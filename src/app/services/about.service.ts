import { api } from "@/@lib/api/interceptor";

export const getAbout = () => api.get("/about").then((res) => res.data);

export const updateAbout = (data: Record<string, unknown>) => {
  const formData = new FormData();

  ["education", "activity", "books"].forEach((key) => {
    formData.append(key, String(data?.[key] ?? ""));
  });

  ["poster", "logo"].forEach((key) => {
    const value = data?.[key];
    if (value === undefined || value === null || value === "") return;
    if (value instanceof Blob) {
      formData.append(key, value);
    }
  });

  return api.put("/about", formData).then((res) => res.data);
};