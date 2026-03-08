import { GlassCard } from "@/components/ui/GlassCard";

export default function PaymentsLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div>
        <div className="h-9 w-48 bg-white/5 rounded-lg mb-2"></div>
        <div className="h-4 w-80 bg-white/5 rounded-lg"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <GlassCard key={i} className="h-24">
            <div className="h-4 w-24 bg-white/5 rounded mb-2"></div>
            <div className="h-8 w-32 bg-white/5 rounded"></div>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center justify-between gap-4">
          <div className="h-10 w-full max-w-md bg-white/5 rounded-xl"></div>
          <div className="h-10 w-24 bg-white/5 rounded-xl"></div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5">
                {[...Array(6)].map((_, i) => (
                  <th key={i} className="px-6 py-4">
                    <div className="h-4 w-16 bg-white/5 rounded"></div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(6)].map((_, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="h-6 w-full bg-white/5 rounded"></div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
