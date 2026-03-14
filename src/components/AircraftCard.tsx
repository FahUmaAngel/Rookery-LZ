import { type Aircraft, getBaseById } from "@/data/mockData";
import { StatusBadge } from "./StatusBadge";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

function getLifeBarColor(percentage: number) {
  if (percentage >= 85) return "tactical-red";
  if (percentage >= 60) return "tactical-amber";
  return "tactical-green";
}

export function AircraftCard({
  ac,
  onClick,
}: {
  ac: Aircraft;
  onClick?: () => void;
}) {
  const base = getBaseById(ac.currentBaseId);
  const targetBase = ac.targetBaseId ? getBaseById(ac.targetBaseId) : null;
  const pct = Math.min((ac.flightHours / ac.operationalHourLimit) * 100, 100);
  const color = getLifeBarColor(pct);
  const hasAnomaly = ac.components.some((c) => c.anomaly);

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-3 transition-colors",
        onClick && "cursor-pointer hover:border-primary/40 hover:bg-card/80"
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-start gap-2">
          <div>
            <span className="font-mono text-xs font-bold text-foreground">{ac.designation}</span>
            <p className="font-mono text-[10px] text-muted-foreground">{ac.type}</p>
          </div>
          {hasAnomaly && (
            <div className="rounded border border-tactical-amber/30 bg-tactical-amber/10 p-0.5 mt-0.5">
              <AlertTriangle className="h-3 w-3 text-tactical-amber/80" />
            </div>
          )}
        </div>
        <StatusBadge status={ac.status} />
      </div>
      <div className="flex items-center justify-between text-[10px] font-mono tracking-wider">
        <span className="truncate mr-2" title={ac.squad ? `${ac.role.toUpperCase()} · ${ac.squad.toUpperCase()}` : ac.role.toUpperCase()}>
          <span className="text-muted-foreground">{ac.role.toUpperCase()}</span>
          {ac.squad && (
            <>
              <span className="mx-1 opacity-50">·</span>
              <span className="text-tactical-blue/90">{ac.squad.toUpperCase()}</span>
            </>
          )}
        </span>
        <span className="shrink-0 text-muted-foreground">{ac.flightHours.toLocaleString()} FH</span>
      </div>

      {/* Overall Life Bar */}
      <div className="mt-2 pt-2 border-t border-border">
        <div className="flex items-center justify-between mb-1">
          <span className="font-mono text-[9px] tracking-wider text-muted-foreground">
            LIFE
          </span>
          <span
            className={cn(
              "font-mono text-[9px] font-semibold tracking-wider",
              `text-${color}`
            )}
          >
            {pct.toFixed(0)}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-muted/40 overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              `bg-${color}`,
              pct >= 85 && "shadow-[0_0_6px_hsl(var(--tactical-red)/0.6)]",
              pct >= 60 && pct < 85 && "shadow-[0_0_6px_hsl(var(--tactical-amber)/0.4)]"
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-border font-mono text-[10px] text-muted-foreground">
        {base?.name}
        {targetBase && (
          <span className="text-tactical-blue"> → {targetBase.name}</span>
        )}
        {ac.maintenanceETA && (
          <span className="text-tactical-amber"> · ETA {ac.maintenanceETA}</span>
        )}
      </div>
    </div>
  );
}
