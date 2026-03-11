import { Navbar } from "@/components/Navbar";
import { IncidentAIPanel } from "@/components/IncidentAIPanel";
import { AlertTriangle, CheckCircle, Clock, Filter, X, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useMemo, useCallback } from "react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";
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

const severityLevels = ["critical", "high", "medium", "low"] as const;
const statusOptions = ["active", "resolved"] as const;

function FilterPill({ label, active, color, onClick }: { label: string; active: boolean; color?: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "font-mono text-[9px] tracking-widest font-bold px-2.5 py-1 rounded border transition-all uppercase",
        active
          ? cn("border-primary/50 bg-primary/15 text-primary", color)
          : "border-border bg-card/50 text-muted-foreground hover:border-primary/30 hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}

export default function CommandIncidents() {
  const [incidentsData, setIncidentsData] = useState<Incident[]>([]);
  const [airbases, setAirbases] = useState<Airbase[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  // Filter state
  const [filterOpen, setFilterOpen] = useState(true);
  const [severityFilters, setSeverityFilters] = useState<Set<string>>(new Set());
  const [baseFilters, setBaseFilters] = useState<Set<string>>(new Set());
  const [statusFilter, setStatusFilter] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");

  const refetchData = useCallback(() => {
    Promise.all([api.getIncidents(), api.getAirbases()]).then(([incData, baseData]) => {
      setIncidentsData(incData);
      setAirbases(baseData);
      setLoading(false);
    });
  }, []);

  useEffect(() => { refetchData(); }, [refetchData]);

  // Auto-refresh when simulation is running
  useSimRefresh(refetchData);

  const toggleFilter = (set: Set<string>, value: string, setter: (s: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    setter(next);
  };

  const activeFilterCount = severityFilters.size + baseFilters.size + statusFilter.size + (searchQuery ? 1 : 0);

  const clearAllFilters = () => {
    setSeverityFilters(new Set());
    setBaseFilters(new Set());
    setStatusFilter(new Set());
    setSearchQuery("");
  };

  // Apply filters + sort
  const filtered = useMemo(() => {
    let results = [...incidentsData];

    // Severity filter
    if (severityFilters.size > 0) {
      results = results.filter(i => severityFilters.has(i.severity));
    }

    // Base filter
    if (baseFilters.size > 0) {
      results = results.filter(i => baseFilters.has(i.baseId));
    }

    // Status filter
    if (statusFilter.size > 0) {
      if (statusFilter.has("active") && !statusFilter.has("resolved")) {
        results = results.filter(i => !i.resolved);
      } else if (statusFilter.has("resolved") && !statusFilter.has("active")) {
        results = results.filter(i => i.resolved);
      }
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q)
      );
    }

    // Sort: unresolved first, then by severity
    const sev: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    results.sort((a, b) => {
      if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
      return (sev[a.severity] ?? 4) - (sev[b.severity] ?? 4);
    });

    return results;
  }, [incidentsData, severityFilters, baseFilters, statusFilter, searchQuery]);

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
          {/* Filter Console Header */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-mono text-xs font-bold tracking-widest text-muted-foreground uppercase">
              Incidents — Select for AI Analysis
            </h2>
            <div className="flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="flex items-center gap-1 font-mono text-[9px] tracking-wider text-tactical-amber hover:text-tactical-red transition-colors"
                >
                  <X className="h-3 w-3" />
                  CLEAR ({activeFilterCount})
                </button>
              )}
              <button
                onClick={() => setFilterOpen(!filterOpen)}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded border font-mono text-[9px] tracking-widest font-bold transition-all",
                  filterOpen
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border bg-card/50 text-muted-foreground hover:text-foreground hover:border-primary/30"
                )}
              >
                <SlidersHorizontal className="h-3 w-3" />
                FILTERS
                {activeFilterCount > 0 && (
                  <span className="bg-primary/20 text-primary px-1.5 rounded-full">{activeFilterCount}</span>
                )}
              </button>
            </div>
          </div>

          {/* Filter Console Panel */}
          {filterOpen && (
            <div className="mb-4 rounded-lg border border-border bg-card/70 p-3 space-y-3">
              {/* Search */}
              <div>
                <label className="font-mono text-[8px] tracking-widest text-muted-foreground font-bold block mb-1.5">
                  <Filter className="h-2.5 w-2.5 inline mr-1" />SEARCH
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search incidents..."
                  className="w-full bg-background border border-border rounded px-3 py-1.5 font-mono text-[10px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                />
              </div>

              {/* Severity */}
              <div>
                <label className="font-mono text-[8px] tracking-widest text-muted-foreground font-bold block mb-1.5">SEVERITY</label>
                <div className="flex flex-wrap gap-1.5">
                  {severityLevels.map(sev => (
                    <FilterPill
                      key={sev}
                      label={sev}
                      active={severityFilters.has(sev)}
                      color={sev === "critical" || sev === "high" ? "text-tactical-red border-tactical-red/50 bg-tactical-red/15" : sev === "medium" ? "text-tactical-amber border-tactical-amber/50 bg-tactical-amber/15" : ""}
                      onClick={() => toggleFilter(severityFilters, sev, setSeverityFilters)}
                    />
                  ))}
                </div>
              </div>

              {/* Base */}
              <div>
                <label className="font-mono text-[8px] tracking-widest text-muted-foreground font-bold block mb-1.5">BASE</label>
                <div className="flex flex-wrap gap-1.5">
                  {airbases.map(base => (
                    <FilterPill
                      key={base.id}
                      label={base.name}
                      active={baseFilters.has(base.id)}
                      onClick={() => toggleFilter(baseFilters, base.id, setBaseFilters)}
                    />
                  ))}
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="font-mono text-[8px] tracking-widest text-muted-foreground font-bold block mb-1.5">STATUS</label>
                <div className="flex flex-wrap gap-1.5">
                  {statusOptions.map(status => (
                    <FilterPill
                      key={status}
                      label={status}
                      active={statusFilter.has(status)}
                      color={status === "active" ? "text-tactical-red border-tactical-red/50 bg-tactical-red/15" : "text-tactical-green border-tactical-green/50 bg-tactical-green/15"}
                      onClick={() => toggleFilter(statusFilter, status, setStatusFilter)}
                    />
                  ))}
                </div>
              </div>

              {/* Result count */}
              <div className="pt-1 border-t border-border/50 flex items-center justify-between">
                <span className="font-mono text-[8px] tracking-widest text-muted-foreground">
                  SHOWING {filtered.length} OF {incidentsData.length} INCIDENTS
                </span>
              </div>
            </div>
          )}

          {/* Incident list */}
          <div className="space-y-2">
            {filtered.length === 0 ? (
              <div className="rounded-lg border border-border bg-card/50 p-8 text-center">
                <Filter className="h-6 w-6 text-muted-foreground/30 mx-auto mb-2" />
                <p className="font-mono text-[10px] text-muted-foreground tracking-wider">NO INCIDENTS MATCH CURRENT FILTERS</p>
                {activeFilterCount > 0 && (
                  <button onClick={clearAllFilters} className="font-mono text-[9px] text-primary tracking-wider mt-2 hover:underline">
                    CLEAR ALL FILTERS
                  </button>
                )}
              </div>
            ) : (
              filtered.map((inc) => {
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
              })
            )}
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
