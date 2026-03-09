import { type Airbase, baseLevelLabel } from "@/data/mockData";
import { StatusBadge } from "./StatusBadge";
import { Plane, Wrench, Users, Fuel } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

export function BaseStatusCard({ base, selected }: { base: Airbase; selected?: boolean }) {
  const fuelColor = base.fuelLevel > 60 ? "text-tactical-green" : base.fuelLevel > 30 ? "text-tactical-amber" : "text-tactical-red";

  return (
    <Link
      to={`/base/${base.id}`}
      className={cn(
        "block rounded-lg border bg-card p-4 transition-all hover:border-primary/40",
        selected ? "border-primary/60 glow-green" : "border-border"
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-mono text-sm font-bold tracking-wide text-foreground">{base.name}</h3>
          <span className={cn(
            "font-mono text-[10px] tracking-widest",
            base.level === "huvudbas" ? "text-tactical-green" : base.level === "sidobas" ? "text-tactical-blue" : "text-tactical-amber"
          )}>
            {baseLevelLabel[base.level]}
          </span>
        </div>
        <StatusBadge status={base.status} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          <Plane className="h-3.5 w-3.5 text-muted-foreground" />
          <div>
            <div className="font-mono text-lg font-bold text-foreground">{base.aircraftCount}</div>
            <div className="font-mono text-[9px] text-muted-foreground tracking-wider">AIRCRAFT</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Wrench className="h-3.5 w-3.5 text-muted-foreground" />
          <div>
            <div className="font-mono text-lg font-bold text-foreground">{base.maintenanceCount}</div>
            <div className="font-mono text-[9px] text-muted-foreground tracking-wider">MAINT.</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          <div>
            <div className="font-mono text-lg font-bold text-foreground">{base.personnelCount}</div>
            <div className="font-mono text-[9px] text-muted-foreground tracking-wider">PERSONNEL</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Fuel className="h-3.5 w-3.5 text-muted-foreground" />
          <div>
            <div className={cn("font-mono text-lg font-bold", fuelColor)}>{base.fuelLevel}%</div>
            <div className="font-mono text-[9px] text-muted-foreground tracking-wider">FUEL</div>
          </div>
        </div>
      </div>

      {(base.incomingAircraft > 0 || base.outgoingAircraft > 0) && (
        <div className="mt-3 flex gap-3 border-t border-border pt-3">
          {base.incomingAircraft > 0 && (
            <span className="font-mono text-[10px] text-tactical-green">
              ▼ {base.incomingAircraft} INCOMING
            </span>
          )}
          {base.outgoingAircraft > 0 && (
            <span className="font-mono text-[10px] text-tactical-amber">
              ▲ {base.outgoingAircraft} OUTGOING
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
