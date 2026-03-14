import { type Airbase, baseLevelLabel } from "@/data/mockData";
import { StatusBadge } from "./StatusBadge";
import { Plane, Wrench, Users, Fuel } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

export function BaseStatusCard({ base, selected }: { base: Airbase; selected?: boolean }) {
  const fuelColor = base.fuelLevel > 60 ? "text-tactical-green" : base.fuelLevel > 30 ? "text-tactical-amber" : "text-tactical-red";

  // Crew breakdown
  const capacity = base.personnelCapacity || 500;
  const deployed = base.deployedPersonnel || 0;
  const available = base.availablePersonnel || base.personnelCount;
  const lineCrew = base.lineCrewCount || 0;
  const maintCrew = base.maintenanceCrewCount || 0;
  const groundedCrew = base.groundedCrewCount || 0;
  const totalCrewDeployed = lineCrew + maintCrew + groundedCrew;

  // Capacity utilization percentage
  const utilizationPct = capacity > 0 ? Math.round((base.personnelCount / capacity) * 100) : 0;
  const utilizationColor = utilizationPct > 90 ? "text-tactical-red" : utilizationPct > 70 ? "text-tactical-amber" : "text-tactical-green";

  // Segment widths for the capacity bar
  const lineSegment = capacity > 0 ? (lineCrew / capacity) * 100 : 0;
  const maintSegment = capacity > 0 ? (maintCrew / capacity) * 100 : 0;
  const groundedSegment = capacity > 0 ? (groundedCrew / capacity) * 100 : 0;
  const availableSegment = capacity > 0 ? (available / capacity) * 100 : 0;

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
          <Fuel className="h-3.5 w-3.5 text-muted-foreground" />
          <div>
            <div className={cn("font-mono text-lg font-bold", fuelColor)}>{base.fuelLevel}%</div>
            <div className="font-mono text-[9px] text-muted-foreground tracking-wider">FUEL</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          <div>
            <div className={cn("font-mono text-lg font-bold", utilizationColor)}>
              {base.personnelCount}<span className="text-xs text-muted-foreground">/{capacity}</span>
            </div>
            <div className="font-mono text-[9px] text-muted-foreground tracking-wider">PERSONNEL</div>
          </div>
        </div>
      </div>

      {/* Manpower Capacity Bar */}
      {base.personnelCount > 0 && (
        <div className="mt-3 border-t border-border pt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-[9px] text-muted-foreground tracking-wider">MANPOWER ALLOCATION</span>
            <span className={cn("font-mono text-[9px] font-bold", utilizationColor)}>{deployed} DEPLOYED</span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden flex">
            {lineSegment > 0 && (
              <div className="h-full bg-blue-500/70 transition-all duration-500" style={{ width: `${lineSegment}%` }} title={`Line Crew: ${lineCrew}`} />
            )}
            {maintSegment > 0 && (
              <div className="h-full bg-amber-500/70 transition-all duration-500" style={{ width: `${maintSegment}%` }} title={`Maint. Crew: ${maintCrew}`} />
            )}
            {groundedSegment > 0 && (
              <div className="h-full bg-red-500/70 transition-all duration-500" style={{ width: `${groundedSegment}%` }} title={`Grounded Crew: ${groundedCrew}`} />
            )}
            {availableSegment > 0 && (
              <div className="h-full bg-green-500/30 transition-all duration-500" style={{ width: `${availableSegment}%` }} title={`Available: ${available}`} />
            )}
          </div>
          <div className="flex gap-3 mt-1.5 flex-wrap">
            {lineCrew > 0 && <span className="font-mono text-[8px] text-blue-400">● {lineCrew} LINE</span>}
            {maintCrew > 0 && <span className="font-mono text-[8px] text-amber-400">● {maintCrew} MAINT</span>}
            {groundedCrew > 0 && <span className="font-mono text-[8px] text-red-400">● {groundedCrew} SPECIALIST</span>}
            <span className="font-mono text-[8px] text-green-400/70">● {available} AVAIL</span>
          </div>
        </div>
      )}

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
