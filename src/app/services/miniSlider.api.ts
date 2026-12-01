import { api } from "@/@lib/api/interceptor";

export const getMiniSliders = () =>
  api.get(`/mini-sliders`).then((res) => res.data);

export const getMiniSliderById = (id: string | number) =>
  api.get(`/mini-sliders/${id}`).then((res) => res.data);

export const createMiniSlider = (formData: FormData) =>
  api
    .post("/mini-sliders", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);

export const updateMiniSlider = (id: string | number, formData: FormData) =>
  api
    .patch(`/mini-sliders/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);

export const deleteMiniSlider = (id: string | number) =>
  api.delete(`/mini-sliders/${id}`).then((res) => res.data);