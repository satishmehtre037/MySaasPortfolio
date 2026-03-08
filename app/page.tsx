import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-[#030303]">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex border border-white/10 p-8 glass rounded-2xl">
        <h1 className="text-4xl font-bold text-gradient mb-4">SaaS Admin Dashboard</h1>
        <p className="text-muted-foreground mb-8">
          Welcome to your professional freelancer portal. Manage clients, invoices, and payments with ease.
        </p>
        <Link 
          href="/dashboard"
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}
