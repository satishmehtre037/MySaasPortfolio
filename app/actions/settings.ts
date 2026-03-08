"use server";

import { supabase } from "@/lib/supabase";
import { BusinessSettings } from "@/types";
import { revalidatePath } from "next/cache";

export async function getSettings() {
  const { data, error } = await supabase
    .from("settings")
    .select("*")
    .limit(1)
    .single();

  if (error && error.code !== "PGRST116") { // PGRST116 is "No rows found"
    console.error("Error fetching settings:", error);
    return null;
  }

  return data as BusinessSettings | null;
}

export async function updateSettings(settingsData: Partial<BusinessSettings>) {
  // Check if settings exist
  const existing = await getSettings();

  if (existing) {
    const { data, error } = await supabase
      .from("settings")
      .update(settingsData)
      .eq("id", existing.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating settings:", error);
      throw new Error(error.message);
    }
    revalidatePath("/settings");
    return data;
  } else {
    const { data, error } = await supabase
      .from("settings")
      .insert([settingsData])
      .select()
      .single();

    if (error) {
      console.error("Error creating settings:", error);
      throw new Error(error.message);
    }
    revalidatePath("/settings");
    return data;
  }
}
