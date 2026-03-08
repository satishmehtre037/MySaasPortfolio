"use client";

import { Sidebar } from "./Sidebar";
import { User, Bell, Search } from "lucide-react";
import { motion } from "framer-motion";

export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-[#030303] flex">
      <Sidebar />
      <main className="flex-1 lg:pl-[250px] transition-all duration-300">
        {/* Top Bar */}
        <header className="h-20 glass-dark border-b border-white/5 px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 px-4 py-2 rounded-xl w-96 group focus-within:border-primary/50 transition-all">
            <Search size={18} className="text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="Search clients or invoices..." 
              className="bg-transparent border-none outline-none text-sm w-full placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex items-center gap-6">
            <button 
              aria-label="Notifications"
              title="Notifications"
              className="relative p-2 hover:bg-white/5 rounded-lg transition-colors group"
            >
              <Bell size={20} className="text-muted-foreground group-hover:text-foreground transition-colors" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-[#030303]" />
            </button>
            
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold uppercase tracking-wider">Freelancer Admin</p>
                <p className="text-xs text-muted-foreground">Admin Access</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center border border-white/20 shadow-lg">
                <User size={20} className="text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
};
