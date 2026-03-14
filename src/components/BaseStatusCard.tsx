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
  // Base operations departments
  const baseCommand = base.baseCommand || 0;
  const logistics = base.logistics || 0;
  const security = base.securityQrf || 0;
  const fixedOps = baseCommand + logistics + security;

  // Aircraft handling departments
  const lineDept = base.lineDept || 0;
  const maintDept = base.maintDept || 0;
  const specDept = base.specDept || 0;

  // Segment widths for the capacity bar
  const fixedSegment = capacity > 0 ? (fixedOps / capacity) * 100 : 0;
  const lineSegment = capacity > 0 ? (lineDept / capacity) * 100 : 0;
  const maintSegment = capacity > 0 ? (maintDept / capacity) * 100 : 0;
  const specSegment = capacity > 0 ? (specDept / capacity) * 100 : 0;

  const utilizationColor = (base.personnelCount / capacity) > 0.9 ? "text-tactical-red" : (base.personnelCount / capacity) > 0.7 ? "text-tactical-amber" : "text-tactical-green";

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
            <span className="font-mono text-[9px] text-muted-foreground tracking-wider">DEPT ALLOCATION</span>
            <span className={cn("font-mono text-[9px] font-bold", utilizationColor)}>{deployed} DEPLOYED</span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden flex">
            {fixedSegment > 0 && (
              <div className="h-full bg-slate-500/50 transition-all duration-500" style={{ width: `${fixedSegment}%` }} title={`Base Ops: ${fixedOps}`} />
            )}
            {lineSegment > 0 && (
              <div className="h-full bg-blue-500/70 transition-all duration-500" style={{ width: `${lineSegment}%` }} title={`Line Dept: ${lineDept}`} />
            )}
            {maintSegment > 0 && (
              <div className="h-full bg-amber-500/70 transition-all duration-500" style={{ width: `${maintSegment}%` }} title={`Maint Dept: ${maintDept}`} />
            )}
            {specSegment > 0 && (
              <div className="h-full bg-red-500/70 transition-all duration-500" style={{ width: `${specSegment}%` }} title={`Spec Dept: ${specDept}`} />
            )}
          </div>
          <div className="flex gap-3 mt-1.5 flex-wrap">
            {fixedOps > 0 && <span className="font-mono text-[8px] text-slate-400">● {fixedOps} SUPPORT</span>}
            {lineDept > 0 && <span className="font-mono text-[8px] text-blue-400">● {lineDept} LINE</span>}
            {maintDept > 0 && <span className="font-mono text-[8px] text-amber-400">● {maintDept} MAINT</span>}
            {specDept > 0 && <span className="font-mono text-[8px] text-red-400">● {specDept} SPEC</span>}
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
