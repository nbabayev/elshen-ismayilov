import { api } from "@/@lib/api/interceptor";

export const getSliders = (page = 1, limit = 10) =>
  api.get(`/sliders?page=${page}&limit=${limit}`).then((res) => res.data);

export const getSliderById = (id: string | number) =>
  api.get(`/sliders/${id}`).then((res) => res.data);

export const createSlider = (formData: FormData) =>
  api
    .post("/sliders", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);

export const updateSlider = (id: string | number, formData: FormData) =>
  api
    .patch(`/sliders/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);

export const deleteSlider = (id: string | number) =>
  api.delete(`/sliders/${id}`).then((res) => res.data);