import dynamic from "next/dynamic";
import { GlassCard } from "@/components/ui/GlassCard";
import { 
  TrendingUp, 
  Users, 
  FileText, 
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { getDashboardStats } from "@/app/actions/dashboard";
import { cn, formatCurrency } from "@/utils";

// Dynamically import charts to reduce initial JS bundle
const DashboardCharts = dynamic(() => import("./DashboardCharts"), {
  ssr: false,
  loading: () => <div className="lg:col-span-2 h-[450px] bg-white/5 rounded-3xl animate-pulse" />
});

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  const statCards = [
    { 
      label: "Total Revenue", 
      value: stats.totalRevenue, 
      trend: "+12.5%", 
      isPositive: true, 
      icon: TrendingUp,
      color: "text-green-400"
    },
    { 
      label: "Active Clients", 
      value: stats.activeClients, 
      trend: "+2", 
      isPositive: true, 
      icon: Users,
      color: "text-blue-400"
    },
    { 
      label: "Pending Invoices", 
      value: stats.pendingInvoices, 
      trend: "2 Overdue", 
      isPositive: false, 
      icon: Clock,
      color: "text-amber-400"
    },
    { 
      label: "Paid Invoices", 
      value: stats.paidInvoices, 
      trend: "+8.2%", 
      isPositive: true, 
      icon: FileText,
      color: "text-purple-400"
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-1">Dashboard Overview</h2>
        <p className="text-muted-foreground">Welcome back! Here's what's happening with your business today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <GlassCard key={i} className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className={cn("p-2 rounded-lg bg-white/5", stat.color)}>
                <stat.icon size={20} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
                stat.isPositive ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
              )}>
                {stat.trend}
                {stat.isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-1">
                {stat.label.includes("Revenue") ? formatCurrency(stat.value) : stat.value}
              </h3>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DashboardCharts initialMonthlyRevenue={stats.monthlyRevenue} />

        <GlassCard>
          <h3 className="text-lg font-semibold mb-6">Recent Transactions</h3>
          <div className="space-y-6">
            {stats.recentTransactions.length > 0 ? (
              stats.recentTransactions.map((transaction: any) => (
                <div key={transaction.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">
                      {transaction.invoice?.client?.name?.substring(0, 2).toUpperCase() || "NA"}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{transaction.invoice?.client?.name}</p>
                      <p className="text-xs text-muted-foreground">Invoice #{transaction.invoice?.invoice_number}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-400">+{formatCurrency(transaction.amount)}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{new Date(transaction.payment_date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground italic">
                No recent transactions found.
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
