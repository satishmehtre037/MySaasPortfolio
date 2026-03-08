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

  console.log("Payment created for invoice:", paymentData.invoice_id, "amount:", paymentData.amount);

  // Check if invoice is fully paid
  const { data: invoice } = await supabase
    .from("invoices")
    .select("total_amount")
    .eq("id", paymentData.invoice_id)
    .single();

  console.log("Checking payment eligibility:", { 
    paymentAmount: paymentData.amount, 
    invoiceTotal: invoice?.total_amount,
    isEligible: invoice && Number(paymentData.amount) >= Number(invoice.total_amount)
  });

  if (invoice && Number(paymentData.amount) >= Number(invoice.total_amount)) {
    // This will trigger the status update and the automated email
    console.log("Triggering status update to PAID for", paymentData.invoice_id);
    await updateInvoiceStatus(paymentData.invoice_id, "paid");
  } else {
    console.log("Invoice NOT fully paid or not found.");
  }

  revalidatePath("/payments");
  revalidatePath("/dashboard");
  revalidatePath("/invoices");
  
  return data;
}
