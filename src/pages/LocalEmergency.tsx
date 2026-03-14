import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { baseLevelLabel } from "@/data/mockData";
import { AlertTriangle, Shield, Radio, PhoneCall } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";

export default function LocalEmergency() {
  const { id } = useParams<{ id: string }>();
  const [base, setBase] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const refetchData = useCallback(() => {
    if (id) {
      api.getAirbaseById(id).then(data => {
        setBase(data);
        setLoading(false);
      });
    }
  }, [id]);

  useEffect(() => { refetchData(); }, [refetchData]);
  useSimRefresh(refetchData);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-mono text-muted-foreground tracking-widest animate-pulse">CONNECTING TO SECURE EMERGENCY TERMINAL...</p>
      </div>
    );
  }

  if (!base) return null;

  const navItems = [
    { label: "Overview", path: `/base/${id}` },
    { label: "Aircraft", path: `/base/${id}/aircraft` },
    { label: "Schedule", path: `/base/${id}/schedule` },
    { label: "Warehouse", path: `/base/${id}/warehouse` },
    { label: "Emergency", path: `/base/${id}/emergency` },
  ];

  const protocols = [
    { id: 1, name: "SCRAMBLE ALERT", desc: "Immediate aircraft launch for air defense interception", level: "ALPHA", color: "text-tactical-red" },
    { id: 2, name: "BASE LOCKDOWN", desc: "Secure all access points, activate perimeter defense systems", level: "BRAVO", color: "text-tactical-amber" },
    { id: 3, name: "CBRN RESPONSE", desc: "Chemical, Biological, Radiological, Nuclear threat protocol", level: "CHARLIE", color: "text-tactical-red" },
    { id: 4, name: "EVACUATION", desc: "Full personnel evacuation to designated rally points", level: "DELTA", color: "text-tactical-amber" },
    { id: 5, name: "DISPERSAL", desc: "Disperse aircraft and assets to secondary locations", level: "ECHO", color: "text-tactical-blue" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title={base.name} subtitle={baseLevelLabel[base.level]} items={navItems} />
      <div className="p-6 max-w-4xl mx-auto w-full">
        {/* Current status */}
        <div className="rounded-lg border border-tactical-green/30 bg-tactical-green/5 p-6 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-tactical-green" />
            <div>
              <h2 className="font-mono text-sm font-bold text-tactical-green tracking-wider">CONDITION NORMAL</h2>
              <p className="font-mono text-[10px] text-muted-foreground tracking-wider">NO ACTIVE EMERGENCY PROTOCOLS</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-tactical-green tracking-wider animate-pulse-slow">
            <Radio className="h-3 w-3" />
            MONITORING
          </div>
        </div>

        {/* Emergency protocols */}
        <h2 className="font-mono text-lg font-bold tracking-wider text-foreground mb-4">EMERGENCY PROTOCOLS</h2>
        <div className="space-y-3 mb-8">
          {protocols.map((p) => (
            <div key={p.id} className="rounded-lg border border-border bg-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className={cn("h-5 w-5", p.color)} />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-mono text-sm font-bold text-foreground">{p.name}</h3>
                    <span className={cn("font-mono text-[10px] tracking-widest font-bold", p.color)}>{p.level}</span>
                  </div>
                  <p className="font-mono text-[10px] text-muted-foreground">{p.desc}</p>
                </div>
              </div>
              <button className="px-4 py-2 rounded border border-destructive/30 bg-destructive/10 font-mono text-[10px] text-destructive tracking-widest hover:bg-destructive/20 transition-colors">
                ACTIVATE
              </button>
            </div>
          ))}
        </div>

        {/* Emergency contacts */}
        <h2 className="font-mono text-lg font-bold tracking-wider text-foreground mb-4">EMERGENCY CONTACTS</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: "Air Command (STRIL)", freq: "UHF 243.0 MHz" },
            { name: "Base Commander", freq: "INT 1001" },
            { name: "Fire & Rescue", freq: "VHF 121.5 MHz" },
            { name: "Medical Team", freq: "INT 1010" },
          ].map((c, i) => (
            <div key={i} className="rounded-lg border border-border bg-card p-3 flex items-center gap-3">
              <PhoneCall className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="font-mono text-xs font-bold text-foreground">{c.name}</div>
                <div className="font-mono text-[10px] text-muted-foreground">{c.freq}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
