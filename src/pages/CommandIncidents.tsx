import { Navbar } from "@/components/Navbar";
import { AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import type { Incident, Airbase } from "@/data/mockData";

const navItems = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Cyber", path: "/command/cyber" },
  { label: "Audit Log", path: "/command/audit" },
  { label: "Incidents", path: "/command/incidents" },
];

const severityConfig = {
  low: { color: "text-muted-foreground", border: "border-border", bg: "" },
  medium: { color: "text-tactical-amber", border: "border-tactical-amber/30", bg: "bg-tactical-amber/5" },
  high: { color: "text-tactical-red", border: "border-tactical-red/30", bg: "bg-tactical-red/5" },
  critical: { color: "text-tactical-red", border: "border-tactical-red/50", bg: "bg-tactical-red/10" },
};

export default function CommandIncidents() {
  const [incidentsData, setIncidentsData] = useState<Incident[]>([]);
  const [airbases, setAirbases] = useState<Airbase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getIncidents(), api.getAirbases()]).then(([incData, baseData]) => {
      setIncidentsData(incData);
      setAirbases(baseData as Airbase[]);
      setLoading(false);
    });
  }, []);

  const sorted = [...incidentsData].sort((a, b) => {
    const sev: any = { critical: 0, high: 1, medium: 2, low: 3 };
    if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
    return sev[a.severity] - sev[b.severity];
  });

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Incident Log" items={navItems} />
      <div className="p-6 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-lg font-bold tracking-wider text-foreground">INCIDENTS</h2>
          <span className="font-mono text-[10px] text-tactical-red tracking-wider">
            {incidentsData.filter(i => !i.resolved).length} ACTIVE
          </span>
        </div>

        <div className="space-y-3">
          {sorted.map((inc) => {
            const base = airbases.find(b => b.id === inc.baseId);
            const cfg = severityConfig[inc.severity as keyof typeof severityConfig];
            return (
              <div
                key={inc.id}
                className={cn(
                  "rounded-lg border p-4 transition-all",
                  cfg.border, cfg.bg,
                  inc.resolved && "opacity-50"
                )}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {inc.resolved ? (
                      <CheckCircle className="h-4 w-4 text-tactical-green" />
                    ) : (
                      <AlertTriangle className={cn("h-4 w-4", cfg.color)} />
                    )}
                    <h3 className="font-mono text-sm font-bold text-foreground">{inc.title}</h3>
                  </div>
                  <span className={cn("font-mono text-[10px] tracking-widest font-bold uppercase", cfg.color)}>
                    {inc.severity}
                  </span>
                </div>
                <p className="font-mono text-xs text-muted-foreground mb-2">{inc.description}</p>
                <div className="flex items-center gap-4 font-mono text-[10px] text-muted-foreground tracking-wider">
                  <span>{base?.name}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(inc.timestamp).toLocaleString()}
                  </span>
                  {inc.resolved && <span className="text-tactical-green">RESOLVED</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
