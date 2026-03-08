"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { 
  CreditCard, 
  Search,
  Filter,
  CheckCircle2,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn, formatCurrency, formatDate } from "@/utils";
import { getPayments } from "@/app/actions/payments";
import { supabase } from "@/lib/supabase";

interface PaymentsTableProps {
  initialPayments: any[];
}

export default function PaymentsTable({ initialPayments }: PaymentsTableProps) {
  const [payments, setPayments] = useState(initialPayments);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchLatestPayments = async () => {
      try {
        const data = await getPayments();
        setPayments(data);
      } catch (error) {
        console.error("Error refreshing payments:", error);
      }
    };

    const channel = supabase
      .channel('payments_table_refresh')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'payments' },
        () => fetchLatestPayments()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'invoices' },
        () => fetchLatestPayments()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredPayments = payments.filter(p => 
    p.invoice?.invoice_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.invoice?.client?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.transaction_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="p-6 border-b border-white/5 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input 
            type="text" 
            placeholder="Search by client or invoice..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search payments"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:border-primary/50 transition-all"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-2">
          <Filter size={14} />
          Filter
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-white/5 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              <th className="px-6 py-4">Transaction</th>
              <th className="px-6 py-4">Invoice</th>
              <th className="px-6 py-4">Method</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm">
            {filteredPayments.map((payment) => (
              <tr key={payment.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center",
                      payment.status === "completed" ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"
                    )}>
                      <CreditCard size={14} />
                    </div>
                    <div>
                      <p className="font-medium">{payment.invoice?.client?.name || "Unknown Client"}</p>
                      <p className="text-[10px] text-muted-foreground">{payment.transaction_id || `ID: ${payment.id.substring(0,8)}`}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-muted-foreground">#{payment.invoice?.invoice_number}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 rounded bg-white/5 text-[10px] font-bold uppercase tracking-wider border border-white/10">
                    {payment.payment_method}
                  </span>
                </td>
                <td className="px-6 py-4 text-muted-foreground">
                  {formatDate(payment.payment_date)}
                </td>
                <td className="px-6 py-4 font-bold">
                  {formatCurrency(payment.amount)}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className={cn(
                    "inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border uppercase",
                    payment.status === "completed" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  )}>
                    {payment.status === "completed" ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                    {payment.status}
                  </div>
                </td>
              </tr>
            ))}
            {filteredPayments.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground italic">
                  No payments found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
