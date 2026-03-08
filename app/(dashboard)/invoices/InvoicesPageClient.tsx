"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Plus, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { Invoice, Client, BusinessSettings } from "@/types";
import InvoicesList from "./InvoicesList";
import CreateInvoiceForm from "./CreateInvoiceForm";
import { getInvoices } from "@/app/actions/invoices";
import { getSettings } from "@/app/actions/settings";
import { generateQRCode, generateUPIUri } from "@/utils/qr";
import { supabase } from "@/lib/supabase";
import { cn } from "@/utils";

interface InvoicesPageClientProps {
  initialInvoices: Invoice[];
  clients: Client[];
  business: BusinessSettings | null;
  initialQrCodes: Record<string, string>;
}

export default function InvoicesPageClient({ 
  initialInvoices, 
  clients, 
  business: initialBusiness, 
  initialQrCodes 
}: InvoicesPageClientProps) {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [business, setBusiness] = useState(initialBusiness);
  const [qrCodes, setQrCodes] = useState(initialQrCodes);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"connecting" | "live" | "error">("connecting");
  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const qrCodesRef = useRef(initialQrCodes);

  const generateMissingQRs = useCallback(async (invs: Invoice[], biz: BusinessSettings | null) => {
    if (!biz?.upi_id) return;

    const currentQRs = { ...qrCodesRef.current };
    let changed = false;

    for (const inv of invs) {
      if (!currentQRs[inv.id]) {
        const uri = generateUPIUri(
          biz.upi_id, 
          biz.business_name, 
          inv.total_amount, 
          `Payment for ${inv.invoice_number}`
        );
        currentQRs[inv.id] = await generateQRCode(uri);
        changed = true;
      }
    }

    if (changed) {
      qrCodesRef.current = currentQRs;
      setQrCodes(currentQRs);
    }
  }, []);

  const refreshData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      console.log(`[${new Date().toLocaleTimeString()}] Refreshing invoices data via client-side fetch...`);
      
      // Fetch directly from client-side Supabase to bypass server action cache
      const [{ data: updatedInvoices, error: invError }, { data: updatedBusiness, error: bizError }] = await Promise.all([
        supabase
          .from("invoices")
          .select(`*, client:clients(*)`)
          .order("created_at", { ascending: false }),
        supabase
          .from("settings")
          .select("*")
          .single()
      ]);

      if (invError) throw invError;
      
      setInvoices(updatedInvoices as Invoice[]);
      if (updatedBusiness) setBusiness(updatedBusiness as BusinessSettings);
      
      setLastSync(new Date());
      await generateMissingQRs(updatedInvoices as Invoice[], (updatedBusiness as BusinessSettings) || business);
      console.log(`[${new Date().toLocaleTimeString()}] Data refreshed successfully.`);
    } catch (error) {
      console.error("Error refreshing data:", error);
      setSyncStatus("error");
    } finally {
      setIsRefreshing(false);
    }
  }, [business, generateMissingQRs]);

  useEffect(() => {
    generateMissingQRs(invoices, business);

    console.log("Setting up real-time connection...");
    const channel = supabase
      .channel('invoices_page_sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'invoices' },
        (payload) => {
          console.log(`[${new Date().toLocaleTimeString()}] INVOICES CHANGE:`, payload.eventType, payload.new);
          refreshData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'payments' },
        (payload) => {
          console.log(`[${new Date().toLocaleTimeString()}] PAYMENTS CHANGE:`, payload.eventType, payload.new);
          refreshData();
        }
      )
      .subscribe((status) => {
        console.log("Subscription status:", status);
        if (status === "SUBSCRIBED") setSyncStatus("live");
        if (status === "CLOSED" || status === "CHANNEL_ERROR") setSyncStatus("error");
      });

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-1">Invoices</h2>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <div className={cn(
                "w-2 h-2 rounded-full",
                syncStatus === "live" ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : 
                syncStatus === "connecting" ? "bg-amber-500 animate-pulse" : "bg-red-500"
              )} />
              <span>{syncStatus === "live" ? "Live Sync Enabled" : syncStatus === "connecting" ? "Connecting..." : "Sync Error"}</span>
              <span className="mx-1">•</span>
              <span>Last updated: {lastSync.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refreshData()} 
            disabled={isRefreshing}
            className="gap-2"
          >
            <RefreshCw size={16} className={cn(isRefreshing && "animate-spin")} />
            Refresh
          </Button>
          <Button onClick={() => setShowCreateForm(true)} className="gap-2">
            <Plus size={18} />
            Create Invoice
          </Button>
        </div>
      </div>

      <InvoicesList 
        invoices={invoices} 
        business={business} 
        qrCodes={qrCodes}
        onRefresh={refreshData}
      />

      <CreateInvoiceForm 
        isOpen={showCreateForm} 
        onClose={() => setShowCreateForm(false)} 
        clients={clients} 
        onSuccess={refreshData}
      />
    </div>
  );
}
