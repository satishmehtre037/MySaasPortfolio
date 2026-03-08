"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { getDashboardStats } from "@/app/actions/dashboard";
import { formatCurrency } from "@/utils";
import { supabase } from "@/lib/supabase";

interface DashboardChartsProps {
  initialMonthlyRevenue: any[];
}

export default function DashboardCharts({ initialMonthlyRevenue }: DashboardChartsProps) {
  const [monthlyRevenue, setMonthlyRevenue] = useState(initialMonthlyRevenue);

  useEffect(() => {
    const fetchLatestStats = async () => {
      try {
        const data = await getDashboardStats();
        setMonthlyRevenue(data.monthlyRevenue);
      } catch (error) {
        console.error("Error updating charts stats:", error);
      }
    };

    const channel = supabase
      .channel('dashboard_charts_refresh')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'payments' },
        () => fetchLatestStats()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'invoices' },
        () => fetchLatestStats()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <GlassCard className="lg:col-span-2 min-h-[400px]">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-lg font-semibold">Revenue Analytics</h3>
        <select aria-label="Filter by time period" className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none">
          <option>Last 6 Months</option>
          <option>Last Year</option>
        </select>
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlyRevenue}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 12 }} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              tickFormatter={(value) => `₹${value/1000}k`}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e1b4b', border: 'none', borderRadius: '12px' }}
              itemStyle={{ color: '#fff' }}
              formatter={(value) => formatCurrency(Number(value))}
            />
            <Area 
              type="monotone" 
              dataKey="total" 
              stroke="#8b5cf6" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorTotal)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
