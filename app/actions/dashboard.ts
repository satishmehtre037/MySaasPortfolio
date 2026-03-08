"use server";

import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function getDashboardStats() {
  try {
    const [
      { data: paymentsData, error: paymentsError },
      { count: activeClients, error: clientsError },
      { count: pendingInvoices, error: pendingError },
      { count: paidInvoices, error: paidError },
      { data: recentTransactions, error: transactionsError },
      { data: allPayments, error: allPaymentsError }
    ] = await Promise.all([
      // 1. Total Revenue
      supabase.from("payments").select("amount").eq("status", "completed"),
      // 2. Active Clients
      supabase.from("clients").select("*", { count: "exact", head: true }),
      // 3. Pending Invoices
      supabase.from("invoices").select("*", { count: "exact", head: true }).eq("status", "pending"),
      // 4. Paid Invoices
      supabase.from("invoices").select("*", { count: "exact", head: true }).eq("status", "paid"),
      // 5. Recent Transactions
      supabase.from("payments").select(`
        id,
        amount,
        payment_date,
        invoice:invoices(
          invoice_number,
          client:clients(name)
        )
      `).order("payment_date", { ascending: false }).limit(5),
      // 6. Monthly Revenue (Last 6 months)
      supabase.from("payments").select("amount, payment_date").eq("status", "completed").order("payment_date", { ascending: true })
    ]);

    if (paymentsError || clientsError || pendingError || paidError || transactionsError || allPaymentsError) {
      console.error("Error fetching dashboard stats:", {
        paymentsError,
        clientsError,
        pendingError,
        paidError,
        transactionsError,
        allPaymentsError
      });
    }

    const totalRevenue = paymentsData?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
    const monthlyRevenue = calculateMonthlyRevenue(allPayments || []);

    return {
      totalRevenue,
      activeClients: activeClients || 0,
      pendingInvoices: pendingInvoices || 0,
      paidInvoices: paidInvoices || 0,
      recentTransactions: recentTransactions || [],
      monthlyRevenue
    };
  } catch (error) {
    console.error("Unexpected error in getDashboardStats:", error);
    return {
      totalRevenue: 0,
      activeClients: 0,
      pendingInvoices: 0,
      paidInvoices: 0,
      recentTransactions: [],
      monthlyRevenue: []
    };
  }
}

function calculateMonthlyRevenue(payments: any[]) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenueByMonth: { [key: string]: number } = {};

  // Initialize last 6 months
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = months[d.getMonth()];
    revenueByMonth[monthName] = 0;
  }

  payments.forEach(payment => {
    const date = new Date(payment.payment_date);
    const monthName = months[date.getMonth()];
    if (revenueByMonth.hasOwnProperty(monthName)) {
      revenueByMonth[monthName] += Number(payment.amount);
    }
  });

  return Object.keys(revenueByMonth).map(name => ({
    name,
    total: revenueByMonth[name]
  }));
}
