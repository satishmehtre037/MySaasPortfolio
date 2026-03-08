"use server";

import { supabase } from "@/lib/supabase";
import { Invoice, Client, BusinessSettings } from "@/types";
import { revalidatePath } from "next/cache";
import { sendInvoiceEmail } from "@/services/email";
import { getSettings } from "./settings";
import { renderToBuffer } from "@react-pdf/renderer";
import { InvoicePDF } from "@/components/invoice/InvoicePDF";
import React from "react";
import { generateQRCode, generateUPIUri } from "@/utils/qr";

export async function getInvoices() {
  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      client:clients(*)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching invoices:", error);
    return [];
  }

  return data as Invoice[];
}

export async function createInvoice(invoiceData: Partial<Invoice>) {
  const { data, error } = await supabase
    .from("invoices")
    .insert([invoiceData])
    .select()
    .single();

  if (error) {
    console.error("Error creating invoice:", error);
    throw new Error(error.message);
  }

  console.log("Invoice created successfully:", data.id);
  revalidatePath("/invoices");
  revalidatePath("/dashboard");
  return data;
}



export async function generateInvoicePDFBuffer(invoice: Invoice, settings: BusinessSettings) {
  // Generate QR code for the invoice
  const upiUri = generateUPIUri(
    settings.upi_id,
    settings.business_name,
    invoice.total_amount,
    `Payment for ${invoice.invoice_number}`
  );
  const qrCode = await generateQRCode(upiUri);

  // Generate PDF buffer on server
  const pdfBuffer = await renderToBuffer(
    React.createElement(InvoicePDF, { 
      invoice: invoice, 
      business: settings,
      qrCode: qrCode
    }) as React.ReactElement<any>
  );

  return pdfBuffer;
}

export async function shareInvoice(invoiceId: string) {
  try {
    const { data: invoice, error } = await supabase
      .from("invoices")
      .select(`
        *,
        client:clients(*)
      `)
      .eq("id", invoiceId)
      .single();

    if (error || !invoice) {
        throw new Error("Invoice not found");
    }

    const settings = await getSettings();
    if (!settings) {
        throw new Error("Business settings not found");
    }

    const pdfBuffer = await generateInvoicePDFBuffer(invoice as Invoice, settings);
    const emailResult = await sendInvoiceEmail(invoice as Invoice, settings, pdfBuffer);
    
    if (!emailResult.success) {
        return { success: false, error: "Email failed to send" };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error sharing invoice:", error);
    return { success: false, error: error.message };
  }
}

export async function updateInvoiceStatus(id: string, status: string) {
  console.log(`Attempting to update invoice ${id} to status ${status}...`);
  const { data, error, count } = await supabase
    .from("invoices")
    .update({ status })
    .eq("id", id)
    .select();

  if (error) {
    console.error("Error updating invoice status:", error);
    throw new Error(error.message);
  }

  console.log(`Update result for ${id}:`, data?.[0]?.status, "Rows affected:", data?.length);

  // If status is "paid", automatically send confirmation email
  if (status === "paid") {
    try {
      const { data: invoice } = await supabase
        .from("invoices")
        .select(`
          *,
          client:clients(*)
        `)
        .eq("id", id)
        .single();
      
      const settings = await getSettings();
      if (invoice && settings) {
        const { sendPaymentConfirmationEmail } = await import("@/services/email");
        const pdfBuffer = await generateInvoicePDFBuffer(invoice as Invoice, settings);
        await sendPaymentConfirmationEmail(invoice as Invoice, settings, pdfBuffer);
      }
    } catch (err) {
      console.error("Error sending automated payment email:", err);
    }
  }

  revalidatePath("/invoices");
  revalidatePath("/dashboard");
}
