import { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { SwedenMap } from "@/components/SwedenMap";
import { BaseStatusCard } from "@/components/BaseStatusCard";
import { type Airbase } from "@/data/mockData";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";

const navItems = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Incidents", path: "/command/incidents" },
];

export default function Command() {
  const [selectedBase, setSelectedBase] = useState<Airbase | null>(null);
  const [airbases, setAirbases] = useState<Airbase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetchData = useCallback(() => {
    api.getAirbases()
      .then(data => {
        setAirbases(data as Airbase[]);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch tactical data:", err);
        setError("COMMAND UPLINK FAILED. PLEASE ENSURE BACKEND SERVER IS RUNNING ON PORT 3002.");
        setLoading(false);
      });
  }, []);

  useEffect(() => { refetchData(); }, [refetchData]);
  useSimRefresh(refetchData);

  if (loading) return <div className="p-6 font-mono text-muted-foreground animate-pulse tracking-widest">ESTABLISHING COMMAND UPLINK...</div>;
  if (error) return (
    <div className="flex flex-1 items-center justify-center bg-background tactical-grid p-6">
      <div className="rounded-lg border border-tactical-red/50 bg-tactical-red/10 p-8 max-w-md text-center">
        <h2 className="font-mono text-tactical-red font-bold text-xl mb-4 tracking-widest">CRITICAL ERROR</h2>
        <p className="font-mono text-foreground text-sm mb-6">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 rounded border border-tactical-red/30 bg-tactical-red/20 font-mono text-xs text-tactical-red hover:bg-tactical-red/30 transition-all font-bold tracking-widest"
        >
          RETRY CONNECTION
        </button>
      </div>
    </div>
  );

  const operational = airbases.filter((b) => b.status === "operational").length;
  const degraded = airbases.filter((b) => b.status === "degraded").length;
  const offline = airbases.filter((b) => b.status === "offline").length;
  const totalAircraft = airbases.reduce((s, b) => s + b.aircraftCount, 0);

  const AUDIT_SEVERITY_COLOR: Record<string, string> = {
    info: "text-blue-400",
    warning: "text-amber-400",
    critical: "text-red-400",
  };

  const ACTION_COLOR: Record<string, string> = {
    relocate: "border-amber-700/50 text-amber-400",
    create: "border-green-700/50 text-green-400",
    assign: "border-blue-700/50 text-blue-400",
    schedule: "border-purple-700/50 text-purple-400",
    login: "border-gray-700/50 text-gray-400",
    ai_query: "border-primary/40 text-primary",
    alert_ack: "border-red-700/50 text-red-400",
  };

  return (
    <div className="flex h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Flygvapnet — Operational Overview" items={navItems} />

      {/* Summary bar */}
      <div className="shrink-0 border-b border-border bg-card/50 px-6 py-2 flex items-center gap-6 font-mono text-[10px] tracking-widest">
        <span className="text-muted-foreground">TOTAL BASES: <span className="text-foreground font-bold">{airbases.length}</span></span>
        <span className="text-tactical-green">● {operational} OPERATIONAL</span>
        <span className="text-tactical-amber">● {degraded} DEGRADED</span>
        <span className="text-tactical-red">● {offline} OFFLINE</span>
        <span className="text-muted-foreground ml-auto">FLEET: <span className="text-foreground font-bold">{totalAircraft}</span> AIRCRAFT</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Map panel */}
        <div className="w-1/2 border-r border-border p-2">
          <SwedenMap selectedBaseId={selectedBase?.id} onBaseSelect={setSelectedBase} airbases={airbases} />
        </div>

        {/* Status cards panel */}
        <div className="w-1/2 overflow-y-auto p-4 space-y-3">
          <h2 className="font-mono text-xs font-bold tracking-widest text-muted-foreground mb-3 uppercase">
            Base Status
          </h2>
          {airbases.map((base) => (
            <BaseStatusCard key={base.id} base={base} selected={selectedBase?.id === base.id} />
          ))}
        </div>
      </div>
    </div>
  );
}
