import { GlassCard } from "@/components/ui/GlassCard";

export default function ClientsLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-9 w-32 bg-white/5 rounded-lg mb-2"></div>
          <div className="h-4 w-64 bg-white/5 rounded-lg"></div>
        </div>
        <div className="h-10 w-32 bg-white/5 rounded-xl"></div>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center justify-between gap-4">
          <div className="h-10 w-full max-w-md bg-white/5 rounded-xl"></div>
          <div className="h-6 w-16 bg-white/5 rounded"></div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5">
                {[...Array(5)].map((_, i) => (
                  <th key={i} className="px-6 py-4">
                    <div className="h-4 w-20 bg-white/5 rounded"></div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(5)].map((_, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="h-10 w-full bg-white/5 rounded-xl"></div>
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
