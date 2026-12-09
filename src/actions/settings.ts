"use server";

import { getSessionUser } from "@/lib/auth";
import { normalizeAppSettings, type AppSettings } from "@/lib/appSettings";
import { updateAppSettings } from "@/services/settings.service";
import { revalidatePath } from "next/cache";

export async function saveAppSettingsAction(input: AppSettings) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  if (session.role !== "admin") {
    return {
      success: false as const,
      message: "You are not allowed to perform this action."
    };
  }

  try {
    const settings = await updateAppSettings(normalizeAppSettings(input));

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/audit-logs");
    revalidatePath("/dashboard/manage-complaints");
    revalidatePath("/register-complaint");

    return {
      success: true as const,
      message: "Settings saved successfully.",
      settings
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to save settings right now."
    };
  }
}
