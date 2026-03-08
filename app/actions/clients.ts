"use server";

import { supabase } from "@/lib/supabase";
import { Client } from "@/types";
import { revalidatePath } from "next/cache";

export async function getClients() {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching clients:", error);
    return [];
  }

  return data as Client[];
}

export async function createClient(clientData: Partial<Client>) {
  const { data, error } = await supabase
    .from("clients")
    .insert([clientData])
    .select()
    .single();

  if (error) {
    console.error("Error creating client:", error);
    throw new Error(error.message);
  }

  revalidatePath("/clients");
  return data;
}
