"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createInvoice, getInvoices } from "@/app/actions/invoices";
import { Client, Invoice } from "@/types";

interface CreateInvoiceFormProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  onSuccess: (updatedInvoices: Invoice[]) => void;
}

export default function CreateInvoiceForm({ isOpen, onClose, clients, onSuccess }: CreateInvoiceFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    invoice_number: `INV-2024-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    client_id: "",
    description: "",
    amount: 0,
    tax_rate: 18,
    due_date: new Date().toISOString().split('T')[0]
  });

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_id) {
      alert("Please select a client");
      return;
    }

    try {
      setLoading(true);
      const tax_amount = (formData.amount * formData.tax_rate) / 100;
      const total_amount = formData.amount + tax_amount;

      await createInvoice({
        ...formData,
        tax_amount,
        total_amount,
        status: "pending"
      });

      const updated = await getInvoices();
      onSuccess(updated);
      onClose();
      alert("Invoice created successfully!");
    } catch (error) {
      console.error("Error creating invoice:", error);
      alert("Failed to create invoice");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
            className="relative w-full max-w-4xl glass-dark rounded-3xl overflow-hidden shadow-2xl maxHeight-[90vh] flex flex-col"
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-2xl font-bold tracking-tight">Create New Invoice</h3>
              <button 
                onClick={onClose} 
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                title="Close"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-8 overflow-y-auto flex-1">
              <form className="space-y-8" onSubmit={handleCreateInvoice}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h5 className="text-xs font-bold uppercase tracking-widest text-primary">Invoice Info</h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="invoice-num-input" className="text-xs font-semibold text-muted-foreground uppercase">Invoice #</label>
                        <input 
                          id="invoice-num-input" 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50" 
                          value={formData.invoice_number}
                          onChange={(e) => setFormData({...formData, invoice_number: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="due-date-input" className="text-xs font-semibold text-muted-foreground uppercase">Due Date</label>
                        <input 
                          id="due-date-input" 
                          type="date" 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm" 
                          value={formData.due_date}
                          onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="client-select" className="text-xs font-semibold text-muted-foreground uppercase">Select Client</label>
                      <select 
                        id="client-select" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm appearance-none"
                        value={formData.client_id}
                        onChange={(e) => setFormData({...formData, client_id: e.target.value})}
                        required
                      >
                        <option value="">Select a client</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-xs font-bold uppercase tracking-widest text-primary">Billable Details</h5>
                    <div className="space-y-2">
                      <label htmlFor="desc-input" className="text-xs font-semibold text-muted-foreground uppercase">Description</label>
                      <textarea 
                        id="desc-input" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 h-[104px] resize-none" 
                        placeholder="Project description..." 
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="amount-input" className="text-xs font-semibold text-muted-foreground uppercase">Base Amount (₹)</label>
                      <input 
                        id="amount-input" 
                        type="number" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50" 
                        placeholder="0.00" 
                        value={formData.amount}
                        onChange={(e) => setFormData({...formData, amount: Number(e.target.value)})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="tax-input" className="text-xs font-semibold text-muted-foreground uppercase">Tax Rate (%)</label>
                      <input 
                        id="tax-input" 
                        type="number" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50" 
                        value={formData.tax_rate}
                        onChange={(e) => setFormData({...formData, tax_rate: Number(e.target.value)})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Total Payable</label>
                      <div className="w-full bg-primary/10 border border-primary/20 rounded-xl px-4 py-2.5 text-lg font-bold text-primary">
                        ₹ {(formData.amount + (formData.amount * formData.tax_rate / 100)).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-8">
                  <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? "Creating..." : "Generate & Save Invoice"}
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
