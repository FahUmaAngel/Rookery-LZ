import { type Aircraft, getBaseById } from "@/data/mockData";
import { StatusBadge } from "./StatusBadge";

export function AircraftCard({ ac }: { ac: Aircraft }) {
  const base = getBaseById(ac.currentBaseId);
  const targetBase = ac.targetBaseId ? getBaseById(ac.targetBaseId) : null;

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-start justify-between mb-2">
        <div>
          <span className="font-mono text-xs font-bold text-foreground">{ac.designation}</span>
          <p className="font-mono text-[10px] text-muted-foreground">{ac.type}</p>
        </div>
        <StatusBadge status={ac.status} />
      </div>
      <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground tracking-wider">
        <span>{ac.role.toUpperCase()}</span>
        <span>{ac.flightHours.toLocaleString()} FH</span>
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
