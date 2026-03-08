"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { 
  FileText, 
  Download, 
  Send, 
  CheckCircle2, 
  Clock,
} from "lucide-react";
import { cn, formatCurrency, formatDate } from "@/utils";
import { InvoiceStatus, Invoice, BusinessSettings } from "@/types";
import { shareInvoice, updateInvoiceStatus } from "@/app/actions/invoices";
import dynamic from "next/dynamic";
import { InvoicePDF } from "@/components/invoice/InvoicePDF";
import InvoiceDetailsModal from "./InvoiceDetailsModal";

const PDFDownloadLink = dynamic<any>(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
  { ssr: false }
);

const statusStyles = {
  paid: "bg-green-500/10 text-green-400 border-green-500/20",
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  overdue: "bg-red-500/10 text-red-400 border-red-500/20",
};

interface InvoicesListProps {
  invoices: Invoice[];
  business: BusinessSettings | null;
  qrCodes: Record<string, string>;
  onRefresh: () => Promise<void>;
}

export default function InvoicesList({ invoices, business, qrCodes, onRefresh }: InvoicesListProps) {
  const [filter, setFilter] = useState<InvoiceStatus | "all">("all");
  const [loading, setLoading] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleShareInvoice = async (invoiceId: string) => {
    try {
      setLoading(true);
      const result = await shareInvoice(invoiceId);
      if (result.success) {
        alert("Invoice shared successfully!");
      } else {
        alert("Failed to share invoice: " + result.error);
      }
    } catch (error) {
      console.error("Error sharing invoice:", error);
      alert("An error occurred while sharing the invoice.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: InvoiceStatus) => {
    try {
      setLoading(true);
      await updateInvoiceStatus(id, status);
      await onRefresh();
      alert(`Invoice marked as ${status}!`);
    } catch (err) {
      alert("Error updating status");
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter(inv => filter === "all" || inv.status === filter);
  const selectedInvoice = invoices.find(inv => inv.id === selectedInvoiceId) || null;

  return (
    <>
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <div className="flex items-center gap-2 p-1 bg-white/5 border border-white/10 rounded-xl w-fit">
            {["all", "pending", "paid", "overdue"].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s as any)}
                className={cn(
                  "px-4 py-1.5 text-xs font-medium rounded-lg transition-all capitalize",
                  filter === s ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredInvoices.map((inv) => (
          <GlassCard key={inv.id} className="p-0">
            <div className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-primary border border-white/10">
                  <FileText size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg">{inv.invoice_number}</h4>
                  <p className="text-sm text-muted-foreground">{inv.client?.name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-8 flex-1 md:justify-items-center">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Total</p>
                  <p className="font-bold text-lg">{formatCurrency(inv.total_amount)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Due Date</p>
                  <p className="text-sm font-medium">{formatDate(inv.due_date)}</p>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Status</p>
                  <div className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border capitalize",
                    statusStyles[inv.status as keyof typeof statusStyles]
                  )}>
                    <span className="capitalize">{inv.status}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                {isMounted && qrCodes[inv.id] && business && (
                  <PDFDownloadLink
                    document={<InvoicePDF invoice={inv} business={business} qrCode={qrCodes[inv.id]} />}
                    fileName={`${inv.invoice_number}.pdf`}
                    className="flex-1 md:flex-none p-2.5 hover:bg-white/10 rounded-xl text-muted-foreground hover:text-foreground transition-all border border-white/5"
                    title="Download PDF"
                  >
                    {({ loading }: any) => loading ? <Clock size={18} /> : <Download size={18} />}
                  </PDFDownloadLink>
                )}
                <button 
                  title="Send Invoice"
                  onClick={() => handleShareInvoice(inv.id)}
                  disabled={loading}
                  className="flex-1 md:flex-none p-2.5 hover:bg-white/10 rounded-xl text-muted-foreground hover:text-foreground transition-all border border-white/5 disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
                {inv.status !== "paid" && (
                  <button
                    title="Mark as Paid"
                    onClick={() => handleUpdateStatus(inv.id, "paid")}
                    disabled={loading}
                    className="flex-1 md:flex-none p-2.5 hover:bg-green-500/10 rounded-xl text-green-400 hover:text-green-300 transition-all border border-green-500/10 disabled:opacity-50"
                  >
                    <CheckCircle2 size={18} />
                  </button>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 md:flex-none"
                  onClick={() => setSelectedInvoiceId(inv.id)}
                >
                  Details
                </Button>
              </div>
            </div>
          </GlassCard>
        ))}
        {filteredInvoices.length === 0 && (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10">
            <p className="text-muted-foreground">No invoices found.</p>
          </div>
        )}
      </div>

      <InvoiceDetailsModal 
        invoice={selectedInvoice} 
        onClose={() => setSelectedInvoiceId(null)} 
        qrCode={selectedInvoice ? qrCodes[selectedInvoice.id] : undefined}
        onStatusUpdate={(status) => {
          if (selectedInvoiceId) {
            handleUpdateStatus(selectedInvoiceId, status);
            setSelectedInvoiceId(null);
          }
        }}
        onShare={(id) => {
          handleShareInvoice(id);
          setSelectedInvoiceId(null);
        }}
      />
    </>
  );
}
