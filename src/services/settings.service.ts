import { Settings } from "@/models";
import { uploadImage } from "@/@lib/api/cloudinary";

export async function getSettings() {
  const settings = await Settings.findOne({
    order: [["LastUpdate", "DESC"]],
  });
  return settings;
}

export async function updateSettings(payload: Record<string, unknown>) {
  const settings = await getSettings();

  const imageFields = ["LogoHeader", "LogoFooter", "SubscribeImage"];
  for (const field of imageFields) {
    if (payload[field] instanceof File) {
      payload[field] = await uploadImage(payload[field]);
    }
  }

  if (settings) {
    const { Id, CreatedDate, LastUpdate, ...rest } = payload as Record<
      string,
      unknown
    >;
    void Id;
    void CreatedDate;
    void LastUpdate;
    await settings.update(rest);
    return settings;
  }

  return Settings.create(payload);
}