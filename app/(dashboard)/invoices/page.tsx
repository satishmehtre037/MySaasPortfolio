import { getInvoices } from "@/app/actions/invoices";
import { getClients } from "@/app/actions/clients";
import { getSettings } from "@/app/actions/settings";
import { generateQRCode, generateUPIUri } from "@/utils/qr";
import InvoicesPageClient from "./InvoicesPageClient";

export default async function InvoicesPage() {
  const [invoices, clients, business] = await Promise.all([
    getInvoices(),
    getClients(),
    getSettings(),
  ]);

  // Pre-generate QR codes server-side for initial load
  const qrCodes: Record<string, string> = {};
  if (business?.upi_id) {
    for (const inv of invoices) {
      const uri = generateUPIUri(
        business.upi_id, 
        business.business_name, 
        inv.total_amount, 
        `Payment for ${inv.invoice_number}`
      );
      qrCodes[inv.id] = await generateQRCode(uri);
    }
  }

  return (
    <InvoicesPageClient 
      initialInvoices={invoices} 
      clients={clients} 
      business={business} 
      initialQrCodes={qrCodes} 
    />
  );
}
