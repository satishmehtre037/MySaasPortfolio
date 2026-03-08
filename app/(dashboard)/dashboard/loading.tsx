import { GlassCard } from "@/components/ui/GlassCard";

export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div>
        <div className="h-9 w-64 bg-white/5 rounded-lg mb-2"></div>
        <div className="h-4 w-96 bg-white/5 rounded-lg"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <GlassCard key={i} className="h-32">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 bg-white/5 rounded-lg"></div>
              <div className="w-16 h-6 bg-white/5 rounded-full"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-20 bg-white/5 rounded"></div>
              <div className="h-8 w-24 bg-white/5 rounded"></div>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2 h-[450px]">
          <div className="flex justify-between items-center mb-8">
            <div className="h-6 w-32 bg-white/5 rounded"></div>
            <div className="h-8 w-24 bg-white/5 rounded-lg"></div>
          </div>
          <div className="h-[300px] w-full bg-white/5 rounded-xl"></div>
        </GlassCard>

        <GlassCard className="h-[450px]">
          <div className="h-6 w-40 bg-white/5 rounded mb-6"></div>
          <div className="space-y-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/5"></div>
                  <div className="space-y-2">
                    <div className="h-4 w-24 bg-white/5 rounded"></div>
                    <div className="h-3 w-16 bg-white/5 rounded"></div>
                  </div>
                </div>
                <div className="text-right space-y-2">
                  <div className="h-4 w-12 bg-white/5 rounded"></div>
                  <div className="h-2 w-10 bg-white/5 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
