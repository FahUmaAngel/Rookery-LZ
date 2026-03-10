import { Navbar } from "@/components/Navbar";
import { IncidentAIPanel } from "@/components/IncidentAIPanel";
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
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  useEffect(() => {
    Promise.all([api.getIncidents(), api.getAirbases()]).then(([incData, baseData]) => {
      setIncidentsData(incData);
      setAirbases(baseData);
      setLoading(false);
    });
  }, []);

  const sorted = [...incidentsData].sort((a, b) => {
    const sev: any = { critical: 0, high: 1, medium: 2, low: 3 };
    if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
    return sev[a.severity] - sev[b.severity];
  });

  return (
    <div className="flex h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Incident Log" items={navItems} />

      {/* Summary bar */}
      <div className="shrink-0 border-b border-border bg-card/50 px-6 py-2 flex items-center gap-6 font-mono text-[10px] tracking-widest">
        <span className="text-muted-foreground">TOTAL INCIDENTS: <span className="text-foreground font-bold">{incidentsData.length}</span></span>
        <span className="text-tactical-red">● {incidentsData.filter(i => !i.resolved && (i.severity === 'critical' || i.severity === 'high')).length} CRITICAL/HIGH</span>
        <span className="text-tactical-amber">● {incidentsData.filter(i => !i.resolved && i.severity === 'medium').length} MEDIUM</span>
        <span className="text-tactical-green">● {incidentsData.filter(i => i.resolved).length} RESOLVED</span>
        <span className="text-tactical-red ml-auto font-bold">{incidentsData.filter(i => !i.resolved).length} ACTIVE</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Incident list panel */}
        <div className="w-1/2 border-r border-border overflow-y-auto p-4">
          <h2 className="font-mono text-xs font-bold tracking-widest text-muted-foreground mb-3 uppercase">
            Incidents — Select for AI Analysis
          </h2>

          <div className="space-y-2">
            {sorted.map((inc) => {
              const base = airbases.find(b => b.id === inc.baseId);
              const cfg = severityConfig[inc.severity as keyof typeof severityConfig];
              const isSelected = selectedIncident?.id === inc.id;
              return (
                <div
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className={cn(
                    "rounded-lg border p-3 transition-all cursor-pointer",
                    cfg.border, cfg.bg,
                    inc.resolved && "opacity-50",
                    isSelected
                      ? "ring-1 ring-primary border-primary/50 bg-primary/5"
                      : "hover:border-primary/30 hover:bg-secondary/30"
                  )}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      {inc.resolved ? (
                        <CheckCircle className="h-3.5 w-3.5 text-tactical-green shrink-0" />
                      ) : (
                        <AlertTriangle className={cn("h-3.5 w-3.5 shrink-0", cfg.color)} />
                      )}
                      <h3 className="font-mono text-xs font-bold text-foreground">{inc.title}</h3>
                    </div>
                    <span className={cn("font-mono text-[9px] tracking-widest font-bold uppercase shrink-0 ml-2", cfg.color)}>
                      {inc.severity}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-muted-foreground mb-1.5 line-clamp-2">{inc.description}</p>
                  <div className="flex items-center gap-3 font-mono text-[9px] text-muted-foreground tracking-wider">
                    <span>{base?.name}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5" />
                      {new Date(inc.createdAt || inc.timestamp).toLocaleString()}
                    </span>
                    {inc.resolved && <span className="text-tactical-green">RESOLVED</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Analysis panel */}
        <div className="w-1/2 bg-card/30">
          <IncidentAIPanel incident={selectedIncident} />
        </div>
      </div>
    </div>
  );
}
