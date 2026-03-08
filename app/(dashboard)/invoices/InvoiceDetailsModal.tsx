"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate, cn } from "@/utils";
import { Invoice, InvoiceStatus } from "@/types";
import Script from "next/script";
import { createRazorpayOrder } from "@/app/actions/razorpay";
import { useState } from "react";

const statusStyles = {
  paid: "bg-green-500/10 text-green-400 border-green-500/20",
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  overdue: "bg-red-500/10 text-red-400 border-red-500/20",
};

interface InvoiceDetailsModalProps {
  invoice: Invoice | null;
  onClose: () => void;
  qrCode?: string;
  onStatusUpdate: (status: InvoiceStatus) => void;
  onShare: (id: string) => void;
}

export default function InvoiceDetailsModal({ invoice, onClose, qrCode, onStatusUpdate, onShare }: InvoiceDetailsModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  if (!invoice) return null;

  const handlePayment = async () => {
    try {
      setIsProcessing(true);
      const result = await createRazorpayOrder(invoice.id, Number(invoice.total_amount));
      
      if (!result.success || !result.orderId) {
        alert("Failed to initiate payment: " + result.error);
        return;
      }

      const options = {
        key: result.keyId,
        amount: result.amount,
        currency: "INR",
        name: "My SaaS Portfolio",
        description: `Payment for Invoice ${invoice.invoice_number}`,
        order_id: result.orderId,
        handler: function (response: any) {
          console.log("Razorpay Payment Success:", response);
          // The webhook will handle the status update, but we can optimistically show success
          alert("Payment initiated! The status will update automatically in a few seconds.");
          onClose();
        },
        prefill: {
          name: invoice.client?.name,
          email: invoice.client?.email,
          contact: invoice.client?.phone,
        },
        theme: {
          color: "#8B5CF6",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment error:", error);
      alert("An error occurred during payment.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl glass-dark rounded-3xl overflow-hidden shadow-2xl maxHeight-[90vh] flex flex-col"
        >
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold tracking-tight">{invoice.invoice_number}</h3>
              <p className="text-xs text-muted-foreground">Created on {formatDate(invoice.created_at)}</p>
            </div>
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              title="Close"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 overflow-y-auto flex-1 space-y-6">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Client</p>
                <p className="font-bold text-lg">{invoice.client?.name}</p>
                <p className="text-sm text-muted-foreground">{invoice.client?.email}</p>
                <p className="text-sm text-muted-foreground">{invoice.client?.company}</p>
              </div>
              <div className="text-right space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Status</p>
                <div className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border capitalize",
                  statusStyles[invoice.status as keyof typeof statusStyles]
                )}>
                  {invoice.status}
                </div>
                <p className="text-xs text-muted-foreground mt-2">Due by {formatDate(invoice.due_date)}</p>
              </div>
            </div>

            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-4">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Invoice Details</p>
              <div className="flex justify-between items-start">
                <p className="text-sm">{invoice.description}</p>
                <p className="font-bold">{formatCurrency(invoice.amount)}</p>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <p>Tax ({invoice.tax_rate}%)</p>
                <p>{formatCurrency(invoice.tax_amount)}</p>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between italic">
                <p className="text-sm font-bold text-primary">Total Payable</p>
                <p className="text-lg font-bold text-primary">{formatCurrency(invoice.total_amount)}</p>
              </div>
            </div>

            {qrCode && (
              <div className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">UPI Payment QR</p>
                <img src={qrCode} alt="Payment QR" className="w-32 h-32 rounded-lg" />
                <p className="text-[10px] text-muted-foreground">Scan with any UPI app</p>
              </div>
            )}
          </div>

      <div className="p-6 bg-white/5 border-t border-white/5 flex flex-col sm:flex-row gap-4">
            <Button 
              className="flex-1" 
              onClick={() => onShare(invoice.id)}
            >
              <Send size={18} className="mr-2" /> Share via Email
            </Button>
            
            {invoice.status === "pending" && (
              <Button 
                className="flex-1 bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(139,92,246,0.3)]"
                onClick={handlePayment}
                disabled={isProcessing}
              >
                {isProcessing ? "Processing..." : "Pay Now (Razorpay)"}
              </Button>
            )}

            {invoice.status !== "paid" && (
              <Button 
                variant="outline" 
                className="flex-1 border-green-500/20 text-green-400 hover:bg-green-400/10"
                onClick={() => onStatusUpdate("paid")}
              >
                <CheckCircle2 size={18} className="mr-2" /> Mark as Paid
              </Button>
            )}
          </div>
        </motion.div>
        
        <Script
          id="razorpay-checkout-js"
          src="https://checkout.razorpay.com/v1/checkout.js"
        />
      </div>
    </AnimatePresence>
  );
}
