"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient, getClients } from "@/app/actions/clients";
import { Client } from "@/types";

interface AddClientFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (clients: Client[]) => void;
}

export default function AddClientForm({ isOpen, onClose, onSuccess }: AddClientFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    address: ""
  });

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await createClient(formData);
      const updatedClients = await getClients();
      onSuccess(updatedClients);
      onClose();
      setFormData({ name: "", email: "", phone: "", company: "", address: "" });
      alert("Client added successfully!");
    } catch (error) {
      console.error("Error adding client:", error);
      alert("Failed to add client");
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
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg glass-dark rounded-3xl p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">Add New Client</h3>
              <button 
                onClick={onClose} 
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                title="Close"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <form className="space-y-4" onSubmit={handleAddClient}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="client-name" className="text-xs font-semibold text-muted-foreground uppercase">Full Name</label>
                  <input 
                    id="client-name"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50" 
                    placeholder="John Doe" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="client-company" className="text-xs font-semibold text-muted-foreground uppercase">Company</label>
                  <input 
                    id="client-company"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50" 
                    placeholder="Acme Inc." 
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="client-email" className="text-xs font-semibold text-muted-foreground uppercase">Email Address</label>
                <input 
                  id="client-email"
                  type="email"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50" 
                  placeholder="john@example.com" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="client-phone" className="text-xs font-semibold text-muted-foreground uppercase">Phone Number</label>
                <input 
                  id="client-phone"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50" 
                  placeholder="+91 00000 00000" 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="client-address" className="text-xs font-semibold text-muted-foreground uppercase">Address</label>
                <textarea 
                  id="client-address"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 h-24 resize-none" 
                  placeholder="Client's billing address" 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? "Saving..." : "Save Client"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
