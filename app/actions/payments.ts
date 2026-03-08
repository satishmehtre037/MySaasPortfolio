"use server";

import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { updateInvoiceStatus } from "./invoices";

export async function getPayments() {
  const { data, error } = await supabase
    .from("payments")
    .select(`
      *,
      invoice:invoices(
        *,
        client:clients(*)
      )
    `)
    .order("payment_date", { ascending: false });

  if (error) {
    console.error("Error fetching payments:", error);
    return [];
  }

  return data;
}

export async function createPayment(paymentData: any) {
  const { data, error } = await supabase
    .from("payments")
    .insert([paymentData])
    .select()
    .single();

  if (error) {
    console.error("Error creating payment:", error);
    throw new Error(error.message);
  }

  // Check if invoice is fully paid
  const { data: invoice } = await supabase
    .from("invoices")
    .select("total_amount")
    .eq("id", paymentData.invoice_id)
    .single();

  if (invoice && paymentData.amount >= invoice.total_amount) {
    // This will trigger the status update and the automated email
    await updateInvoiceStatus(paymentData.invoice_id, "paid");
  }

  revalidatePath("/payments");
  revalidatePath("/dashboard");
  revalidatePath("/invoices");
  
  return data;
}
