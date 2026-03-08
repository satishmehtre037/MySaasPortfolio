"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { LogIn, Mail, Lock, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-[#030303] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.1),transparent)]">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-3xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary mb-4 shadow-[0_0_30px_rgba(147,51,234,0.3)]">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gradient">Freelancer Admin</h1>
          <p className="text-muted-foreground mt-2">Secure access to your business portal</p>
        </div>

        <GlassCard className="p-8 backdrop-blur-2xl">
          <form className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input 
                  type="email" 
                  placeholder="admin@rkdeamy.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-primary/50 transition-all text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-primary/50 transition-all text-sm"
                />
              </div>
            </div>

            <Button className="w-full py-4 rounded-xl gap-2 text-base font-bold shadow-xl">
              <LogIn size={20} />
              Sign In to Dashboard
            </Button>
            
            <p className="text-center text-xs text-muted-foreground">
              By signing in, you agree to our Terms of Service.
            </p>
          </form>
        </GlassCard>
      </motion.div>
    </div>
  );
}
