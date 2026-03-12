import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { mockAuditLog, type AuditLogEntry, type AuditAction } from "@/data/cyberData";
import { ClipboardList, AlertTriangle, Info, Shield } from "lucide-react";

const navItems = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Cyber", path: "/command/cyber" },
  { label: "Audit Log", path: "/command/audit" },
  { label: "Incidents", path: "/command/incidents" },
];

const ACTION_COLOR: Record<AuditAction, string> = {
  relocate: "border-amber-700/50 text-amber-400 bg-amber-900/20",
  create: "border-green-700/50 text-green-400 bg-green-900/20",
  assign: "border-blue-700/50 text-blue-400 bg-blue-900/20",
  schedule: "border-purple-700/50 text-purple-400 bg-purple-900/20",
  login: "border-gray-700/50 text-gray-400 bg-gray-900/20",
  ai_query: "border-primary/40 text-primary bg-primary/10",
  alert_ack: "border-red-700/50 text-red-400 bg-red-900/20",
};

const SEVERITY_CONFIG = {
  info: { icon: Info, color: "text-blue-400", bg: "bg-blue-900/10 border-blue-800/30", label: "INFO" },
  warning: { icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-900/10 border-amber-800/30", label: "WARNING" },
  critical: { icon: Shield, color: "text-red-400", bg: "bg-red-900/15 border-red-800/40", label: "CRITICAL" },
};

export default function CommandAuditLog() {
  const [entries] = useState<AuditLogEntry[]>(mockAuditLog);
  const [filterAction, setFilterAction] = useState<AuditAction | "all">("all");
  const [filterSeverity, setFilterSeverity] = useState<"all" | "info" | "warning" | "critical">("all");

  const filtered = entries.filter(e => {
    const actionMatch = filterAction === "all" || e.action === filterAction;
    const severityMatch = filterSeverity === "all" || e.severity === filterSeverity;
    return actionMatch && severityMatch;
  });

  const totalCritical = entries.filter(e => e.severity === "critical").length;
  const totalWarning = entries.filter(e => e.severity === "warning").length;

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Audit & Activity Log" items={navItems} />

      {/* Stats bar */}
      <div className="border-b border-border bg-card/50 px-6 py-2 flex items-center gap-6 font-mono text-[10px] tracking-widest">
        <span className="flex items-center gap-1.5">
          <ClipboardList className="h-3 w-3" />
          TOTAL EVENTS: <span className="font-bold text-foreground ml-1">{entries.length}</span>
        </span>
        <span className="text-red-400">⚠ {totalCritical} CRITICAL</span>
        <span className="text-amber-400">△ {totalWarning} WARNING</span>
        <span className="text-muted-foreground ml-auto">{new Date().toLocaleString("sv-SE")} CET</span>
      </div>

      <div className="flex-1 p-6">
        {/* Filters */}
        <div className="flex items-center gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-1">
            <span className="font-mono text-[10px] text-muted-foreground tracking-widest mr-2">ACTION:</span>
            {(["all", "relocate", "create", "assign", "schedule", "login", "ai_query", "alert_ack"] as const).map(a => (
              <button
                key={a}
                onClick={() => setFilterAction(a)}
                className={`px-2 py-0.5 font-mono text-[10px] rounded border tracking-widest uppercase transition-all ${
                  filterAction === a
                    ? "bg-primary/20 border-primary/50 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                {a.replace("_", " ")}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="font-mono text-[10px] text-muted-foreground tracking-widest mr-2">SEV:</span>
            {(["all", "critical", "warning", "info"] as const).map(s => (
              <button
                key={s}
                onClick={() => setFilterSeverity(s)}
                className={`px-2 py-0.5 font-mono text-[10px] rounded border tracking-widest uppercase transition-all ${
                  filterSeverity === s
                    ? "bg-primary/20 border-primary/50 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table Header */}
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-card/80 border-b border-border font-mono text-[10px] text-muted-foreground tracking-widest uppercase">
            <div className="col-span-1">SEV</div>
            <div className="col-span-2">TIME</div>
            <div className="col-span-2">ACTION</div>
            <div className="col-span-2">ACTOR</div>
            <div className="col-span-2">TARGET</div>
            <div className="col-span-3">DETAIL</div>
          </div>

          {filtered.length === 0 ? (
            <div className="flex items-center justify-center h-32 font-mono text-xs text-muted-foreground">
              NO EVENTS MATCH FILTERS
            </div>
          ) : (
            filtered.map((entry) => {
              const sev = SEVERITY_CONFIG[entry.severity];
              const SevIcon = sev.icon;
              return (
                <div
                  key={entry.id}
                  className={`grid grid-cols-12 gap-4 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-card/60 transition-colors ${
                    entry.severity === "critical" ? "bg-red-900/5" : ""
                  }`}
                >
                  <div className="col-span-1 flex items-center">
                    <SevIcon className={`h-3.5 w-3.5 ${sev.color}`} />
                  </div>
                  <div className="col-span-2 font-mono text-[11px] text-muted-foreground flex items-center">
                    {new Date(entry.timestamp).toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                  </div>
                  <div className="col-span-2 flex items-center">
                    <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border font-bold tracking-wider uppercase ${ACTION_COLOR[entry.action]}`}>
                      {entry.action.replace("_", " ")}
                    </span>
                  </div>
                  <div className="col-span-2 font-mono text-[11px] text-foreground flex items-center truncate">
                    {entry.actor}
                  </div>
                  <div className="col-span-2 font-mono text-[11px] text-foreground flex items-center truncate">
                    {entry.target}
                  </div>
                  <div className="col-span-3 font-mono text-[11px] text-muted-foreground flex items-center">
                    {entry.detail}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
