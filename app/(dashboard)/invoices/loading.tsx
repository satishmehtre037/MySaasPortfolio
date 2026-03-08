import { GlassCard } from "@/components/ui/GlassCard";

export default function InvoicesLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-9 w-40 bg-white/5 rounded-lg mb-2"></div>
          <div className="h-4 w-72 bg-white/5 rounded-lg"></div>
        </div>
        <div className="h-10 w-36 bg-white/5 rounded-xl"></div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="h-10 w-full max-w-md bg-white/5 rounded-xl"></div>
        <div className="h-10 w-64 bg-white/5 rounded-xl"></div>
      </div>

      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <GlassCard key={i} className="h-32">
            <div className="flex items-center justify-between h-full px-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/5 rounded-2xl"></div>
                <div className="space-y-2">
                  <div className="h-5 w-32 bg-white/5 rounded"></div>
                  <div className="h-4 w-24 bg-white/5 rounded"></div>
                </div>
              </div>
              <div className="hidden md:grid grid-cols-3 gap-8 flex-1 justify-items-center">
                <div className="space-y-2"><div className="h-3 w-10 bg-white/5 rounded"></div><div className="h-5 w-20 bg-white/5 rounded"></div></div>
                <div className="space-y-2"><div className="h-3 w-16 bg-white/5 rounded"></div><div className="h-5 w-24 bg-white/5 rounded"></div></div>
                <div className="space-y-2"><div className="h-3 w-12 bg-white/5 rounded"></div><div className="h-5 w-16 bg-white/5 rounded-full"></div></div>
              </div>
              <div className="flex gap-2">
                <div className="w-10 h-10 bg-white/5 rounded-xl"></div>
                <div className="w-10 h-10 bg-white/5 rounded-xl"></div>
                <div className="w-24 h-10 bg-white/5 rounded-xl"></div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
