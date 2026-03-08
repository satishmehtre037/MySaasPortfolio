import { getPayments } from "@/app/actions/payments";
import { formatCurrency } from "@/utils";
import { GlassCard } from "@/components/ui/GlassCard";
import PaymentsTable from "./PaymentsTable";

export default async function PaymentsPage() {
  const payments = await getPayments();

  const totalReceived = payments
    .filter(p => p.status === "completed")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const pendingClearance = payments
    .filter(p => p.status === "pending")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const averagePayout = payments.length > 0 
    ? totalReceived / payments.filter(p => p.status === "completed").length || 0
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-1">Payments</h2>
          <p className="text-muted-foreground">Track all incoming payments and transaction statuses.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="bg-green-500/5 border-green-500/10">
          <p className="text-sm text-green-400 font-medium mb-1">Total Received</p>
          <h3 className="text-2xl font-bold">{formatCurrency(totalReceived)}</h3>
        </GlassCard>
        <GlassCard className="bg-amber-500/5 border-amber-500/10">
          <p className="text-sm text-amber-400 font-medium mb-1">Pending Clearance</p>
          <h3 className="text-2xl font-bold">{formatCurrency(pendingClearance)}</h3>
        </GlassCard>
        <GlassCard className="bg-purple-500/5 border-purple-500/10">
          <p className="text-sm text-purple-400 font-medium mb-1">Average Payout</p>
          <h3 className="text-2xl font-bold">{formatCurrency(averagePayout)}</h3>
        </GlassCard>
      </div>

      <PaymentsTable initialPayments={payments} />
    </div>
  );
}
