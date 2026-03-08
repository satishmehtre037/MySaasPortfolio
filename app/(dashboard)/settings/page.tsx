"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  CreditCard, 
  Save,
  Globe
} from "lucide-react";
import { getSettings, updateSettings } from "@/app/actions/settings";
import { BusinessSettings } from "@/types";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getSettings();
        if (data) {
          setSettings(data);
        } else {
          // Initialize with empty object if no settings exist
          setSettings({
            business_name: "",
            email: "",
            upi_id: "",
          } as BusinessSettings);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    try {
      setSaving(true);
      // Create a copy without ID and created_at for the update/insert
      const { id, created_at, ...settingsToSave } = settings;
      await updateSettings(settingsToSave);
      alert("Settings updated successfully!");
    } catch (error) {
      console.error("Error updating settings:", error);
      alert("Failed to update settings: " + (error instanceof Error ? error.message : "Unknown error"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const updateSetting = (key: keyof BusinessSettings, value: string) => {
    setSettings(prev => {
      const current = prev || { business_name: "", email: "", upi_id: "" } as BusinessSettings;
      return { ...current, [key]: value };
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-1">Settings</h2>
        <p className="text-muted-foreground">Manage your business profile and payment details for invoices.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <GlassCard>
          <div className="flex items-center gap-3 mb-6">
            <Building2 className="text-primary" size={20} />
            <h3 className="text-lg font-semibold">Business Profile</h3>
          </div>
          
          <form className="space-y-6" onSubmit={handleSaveSettings}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="biz-name" className="text-xs font-semibold text-muted-foreground uppercase">Business Name</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input 
                    id="biz-name"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-primary/50 transition-all" 
                    value={settings?.business_name || ""} 
                    onChange={(e) => updateSetting("business_name", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="biz-email" className="text-xs font-semibold text-muted-foreground uppercase">Business Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input 
                    id="biz-email"
                    type="email"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-primary/50 transition-all" 
                    value={settings?.email || ""} 
                    onChange={(e) => updateSetting("email", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="biz-phone" className="text-xs font-semibold text-muted-foreground uppercase">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input 
                    id="biz-phone"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-primary/50 transition-all" 
                    value={settings?.phone || ""} 
                    onChange={(e) => updateSetting("phone", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="biz-website" className="text-xs font-semibold text-muted-foreground uppercase">Website</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input 
                    id="biz-website"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-primary/50 transition-all" 
                    value={settings?.website || ""} 
                    onChange={(e) => updateSetting("website", e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="biz-address" className="text-xs font-semibold text-muted-foreground uppercase">Business Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-muted-foreground" size={16} />
                <textarea 
                  id="biz-address"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-primary/50 transition-all h-24 resize-none" 
                  value={settings?.address || ""} 
                  onChange={(e) => updateSetting("address", e.target.value)}
                />
              </div>
            </div>

            <div className="pt-6 border-t border-white/5">
              <div className="flex items-center gap-3 mb-6">
                <CreditCard className="text-primary" size={20} />
                <h3 className="text-lg font-semibold">Payment Information</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="upi-id" className="text-xs font-semibold text-muted-foreground uppercase">UPI ID for QR Generation</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-xs">@</span>
                    <input 
                      id="upi-id"
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2.5 outline-none focus:border-primary/50 transition-all" 
                      value={settings?.upi_id || ""} 
                      onChange={(e) => updateSetting("upi_id", e.target.value)}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground italic">Important: Used to generate payment QR codes on invoices.</p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="bank-acc" className="text-xs font-semibold text-muted-foreground uppercase">Bank Account Number</label>
                  <input 
                    id="bank-acc"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 transition-all" 
                    value={settings?.bank_account_number || ""} 
                    onChange={(e) => updateSetting("bank_account_number", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="ifsc" className="text-xs font-semibold text-muted-foreground uppercase">IFSC Code</label>
                  <input 
                    id="ifsc"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 transition-all" 
                    value={settings?.ifsc_code || ""} 
                    onChange={(e) => updateSetting("ifsc_code", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="bank-name" className="text-xs font-semibold text-muted-foreground uppercase">Bank Name</label>
                  <input 
                    id="bank-name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 transition-all" 
                    value={settings?.bank_name || ""} 
                    onChange={(e) => updateSetting("bank_name", e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" className="gap-2" disabled={saving}>
                <Save size={18} />
                {saving ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
