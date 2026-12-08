import ConnectDbAsync from "@/lib/DbConnection";
import AppSetting from "@/models/appSetting.model";
import { DEFAULT_APP_SETTINGS, normalizeAppSettings, type AppSettings } from "@/lib/appSettings";

export async function getAppSettings(): Promise<AppSettings> {
  await ConnectDbAsync();

  const doc = await AppSetting.findOne({ key: "global" }).lean();
  if (!doc) return DEFAULT_APP_SETTINGS;

  return normalizeAppSettings(doc as unknown as Partial<AppSettings>);
}

export async function updateAppSettings(input: Partial<AppSettings>): Promise<AppSettings> {
  await ConnectDbAsync();

  const normalized = normalizeAppSettings(input);

  const doc = await AppSetting.findOneAndUpdate(
    { key: "global" },
    { $set: { key: "global", ...normalized } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();

  return normalizeAppSettings(doc as unknown as Partial<AppSettings>);
}
