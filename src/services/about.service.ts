import { About } from "@/models";
import { uploadImage } from "@/@lib/api/cloudinary";

export async function getAbout() {
  return About.findOne({
    order: [["updatedAt", "DESC"]],
  });
}

export async function updateAbout(payload: Record<string, unknown>) {
  const about = await getAbout();

  const imageFields = ["poster", "logo"];
  for (const field of imageFields) {
    if (payload[field] instanceof File) {
      payload[field] = await uploadImage(payload[field]);
    }
  }

  const allowed: Record<string, unknown> = {
    poster: payload.poster,
    logo: payload.logo,
    education: payload.education,
    activity: payload.activity,
    books: payload.books,
  };

  Object.keys(allowed).forEach((key) => {
    if (allowed[key] === undefined) delete allowed[key];
  });

  if (about) {
    await about.update(allowed);
    return about;
  }

  return About.create(allowed);
}