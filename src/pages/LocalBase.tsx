import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";
import { baseLevelLabel } from "@/data/mockData";
import { Plane, Wrench, Users, Fuel, AlertTriangle, ArrowDown, ArrowUp, Shield, HardHat } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";

export default function LocalBase() {
  const { id } = useParams<{ id: string }>();
  const [base, setBase] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const refetchData = useCallback(() => {
    if (id) {
      api.getAirbaseById(id).then(data => {
        setBase(data);
        setLoading(false);
      });
    }
  }, [id]);

  useEffect(() => { refetchData(); }, [refetchData]);
  useSimRefresh(refetchData);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-mono text-muted-foreground tracking-widest animate-pulse">ESTABLISHING SECURE CONNECTION...</p>
      </div>
    );
  }

  if (!base) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="font-mono text-muted-foreground">BASE NOT FOUND</p>
      </div>
    );
  }

  const baseAircraft = base.aircraftAtBase || [];
  const baseIncidents = (base.incidents || []).filter((i: any) => !i.resolved);

  const navItems = [
    { label: "Overview", path: `/base/${id}` },
    { label: "Aircraft", path: `/base/${id}/aircraft` },
    { label: "Schedule", path: `/base/${id}/schedule` },
    { label: "Warehouse", path: `/base/${id}/warehouse` },
    { label: "Emergency", path: `/base/${id}/emergency` },
  ];

  const fuelColor = base.fuelLevel > 60 ? "text-tactical-green" : base.fuelLevel > 30 ? "text-tactical-amber" : "text-tactical-red";

  // Phase 2 Crew breakdown data
  const capacity = base.personnelCapacity || 500;
  const deployed = base.deployedPersonnel || 0;
  
  const baseCommand = base.baseCommand || 0;
  const logistics = base.logistics || 0;
  const security = base.securityQrf || 0;
  const fixedOps = baseCommand + logistics + security;

  const lineDept = base.lineDept || 0;
  const maintDept = base.maintDept || 0;
  const specDept = base.specDept || 0;

  const deployedLine = base.deployedLine || 0;
  const deployedMaint = base.deployedMaint || 0;
  const deployedSpec = base.deployedSpec || 0;

  const lineCap = base.lineCapacity || 0;
  const maintCap = base.maintCapacity || 0;
  const specCap = base.specCapacity || 0;

  const utilizationPct = capacity > 0 ? Math.round((base.personnelCount / capacity) * 100) : 0;
  const utilizationColor = utilizationPct > 90 ? "text-tactical-red" : utilizationPct > 70 ? "text-tactical-amber" : "text-tactical-green";

  // Segment widths
  const fixedSegment = capacity > 0 ? (fixedOps / capacity) * 100 : 0;
  const lineSegment = capacity > 0 ? (lineDept / capacity) * 100 : 0;
  const maintSegment = capacity > 0 ? (maintDept / capacity) * 100 : 0;
  const specSegment = capacity > 0 ? (specDept / capacity) * 100 : 0;

  // Per-aircraft crew assignments
  const crewAssignments = baseAircraft.map((ac: any) => {
    let crewSize = 0;
    let crewType = "";
    let crewColor = "";
    if (ac.status === "operational") {
      crewSize = 3;
      crewType = "LINE CREW";
      crewColor = "text-blue-400";
    } else if (ac.status === "maintenance") {
      crewSize = 5;
      crewType = "MAINT. PLATOON";
      crewColor = "text-amber-400";
    } else if (ac.status === "grounded") {
      crewSize = 8;
      crewType = "SPECIALIST TEAM";
      crewColor = "text-red-400";
    }
    return { ...ac, crewSize, crewType, crewColor };
  }).filter((ac: any) => ac.crewSize > 0);

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title={base.name} subtitle={baseLevelLabel[base.level]} items={navItems} />

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Base status */}
        <div className="w-1/2 border-r border-border overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-mono text-lg font-bold tracking-wider text-foreground">BASE STATUS</h2>
            <StatusBadge status={base.status} />
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              { icon: Plane, value: base.aircraftCount, label: "AIRCRAFT STATIONED", color: "text-foreground" },
              { icon: Wrench, value: base.maintenanceCount, label: "IN MAINTENANCE", color: base.maintenanceCount > 0 ? "text-tactical-amber" : "text-foreground" },
              { icon: Users, value: `${base.personnelCount}/${capacity}`, label: "PERSONNEL / CAPACITY", color: utilizationColor },
              { icon: Fuel, value: `${base.fuelLevel}%`, label: "FUEL RESERVES", color: fuelColor },
            ].map((stat, i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-4">
                <stat.icon className="h-4 w-4 text-muted-foreground mb-2" />
                <div className={cn("font-mono text-2xl font-bold", stat.color)}>{stat.value}</div>
                <div className="font-mono text-[9px] text-muted-foreground tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Manpower Allocation Panel */}
          {base.personnelCount > 0 && (
            <div className="rounded-lg border border-border bg-card p-4 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="h-4 w-4 text-accent" />
                <h3 className="font-mono text-xs font-bold text-foreground tracking-wider">MANPOWER ALLOCATION</h3>
                <span className={cn("ml-auto font-mono text-[10px] font-bold", utilizationColor)}>
                  {utilizationPct}% CAPACITY
                </span>
              </div>

              {/* Capacity Bar */}
              <div className="h-3 rounded-full bg-secondary overflow-hidden flex mb-3">
                {fixedSegment > 0 && <div className="h-full bg-slate-500/50 transition-all duration-500" style={{ width: `${fixedSegment}%` }} title={`Base Ops: ${fixedOps}`} />}
                {lineSegment > 0 && <div className="h-full bg-blue-500/70 transition-all duration-500" style={{ width: `${lineSegment}%` }} title={`Line Dept: ${lineDept}`} />}
                {maintSegment > 0 && <div className="h-full bg-amber-500/70 transition-all duration-500" style={{ width: `${maintSegment}%` }} title={`Maint Dept: ${maintDept}`} />}
                {specSegment > 0 && <div className="h-full bg-red-500/70 transition-all duration-500" style={{ width: `${specSegment}%` }} title={`Spec Dept: ${specDept}`} />}
              </div>

              {/* Crew Breakdown Cards */}
              <div className="space-y-2 mb-3">
                <div className="rounded border border-border/50 bg-card p-3 flex items-center justify-between">
                  <div>
                    <div className="font-mono text-[10px] text-muted-foreground tracking-widest font-bold">BASE SUPPORT DEPARTMENTS</div>
                    <div className="font-mono text-[8px] text-muted-foreground mt-0.5">COMMAND, LOGISTICS, SECURITY / QRF</div>
                  </div>
                  <div className="font-mono text-lg font-bold text-slate-400">{fixedOps} <span className="text-[10px]">MEN</span></div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded border border-blue-500/20 bg-blue-500/5 p-2 text-center flex flex-col justify-between">
                    <div>
                      <div className="font-mono text-lg font-bold text-blue-400">{deployedLine}<span className="text-[10px] text-muted-foreground">/{lineDept}</span></div>
                      <div className="font-mono text-[8px] text-blue-400/70 tracking-widest uppercase">LINE DEPT</div>
                    </div>
                    <div className="font-mono text-[7px] text-muted-foreground mt-2 border-t border-blue-500/10 pt-1">
                      CAPACITY: {lineCap} A.C.
                      <br/>
                      <span className="text-blue-400/50">FREE: {lineCap - (deployedLine/3)} MORE</span>
                    </div>
                  </div>
                  
                  <div className="rounded border border-amber-500/20 bg-amber-500/5 p-2 text-center flex flex-col justify-between">
                    <div>
                      <div className="font-mono text-lg font-bold text-amber-400">{deployedMaint}<span className="text-[10px] text-muted-foreground">/{maintDept}</span></div>
                      <div className="font-mono text-[8px] text-amber-400/70 tracking-widest uppercase">MAINT DEPT</div>
                    </div>
                    <div className="font-mono text-[7px] text-muted-foreground mt-2 border-t border-amber-500/10 pt-1">
                      CAPACITY: {maintCap} A.C.
                      <br/>
                      <span className="text-amber-400/50">FREE: {maintCap - (deployedMaint/5)} MORE</span>
                    </div>
                  </div>

                  <div className="rounded border border-red-500/20 bg-red-500/5 p-2 text-center flex flex-col justify-between">
                    <div>
                      <div className="font-mono text-lg font-bold text-red-400">{deployedSpec}<span className="text-[10px] text-muted-foreground">/{specDept}</span></div>
                      <div className="font-mono text-[8px] text-red-400/70 tracking-widest uppercase">SPEC DEPT</div>
                    </div>
                    <div className="font-mono text-[7px] text-muted-foreground mt-2 border-t border-red-500/10 pt-1">
                      CAPACITY: {specCap} A.C.
                      <br/>
                      <span className="text-red-400/50">FREE: {specCap - (deployedSpec/8)} MORE</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary Row */}
              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <div className="flex items-center gap-1.5">
                  <HardHat className="h-3.5 w-3.5 text-accent" />
                  <span className="font-mono text-[10px] text-foreground font-bold">{deployed} ACTIVE DEPLOYED</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="font-mono text-[10px] text-muted-foreground font-bold">{base.personnelCount - deployed} ON STANDBY</span>
                </div>
              </div>
            </div>
          )}

          {/* Per-Aircraft Crew Assignment List */}
          {crewAssignments.length > 0 && (
            <div className="rounded-lg border border-border bg-card p-4 mb-6">
              <h3 className="font-mono text-xs font-bold text-foreground tracking-wider mb-3 flex items-center gap-2">
                <HardHat className="h-4 w-4 text-muted-foreground" />
                CREW ASSIGNMENTS
              </h3>
              <div className="space-y-1.5">
                {crewAssignments.map((ac: any) => (
                  <div key={ac.id} className="flex items-center justify-between rounded border border-border/50 bg-secondary/30 px-3 py-1.5">
                    <div className="flex items-center gap-2">
                      <Plane className="h-3 w-3 text-muted-foreground" />
                      <span className="font-mono text-[10px] font-bold text-foreground">{ac.designation}</span>
                      <span className="font-mono text-[9px] text-muted-foreground">{ac.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("font-mono text-[9px] font-bold", ac.crewColor)}>{ac.crewType}</span>
                      <span className="font-mono text-[10px] text-foreground bg-secondary rounded px-1.5 py-0.5">{ac.crewSize} MEN</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Runway */}
          <div className="rounded-lg border border-border bg-card p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-muted-foreground tracking-wider">RUNWAY STATUS</span>
              <StatusBadge status={base.runwayStatus} />
            </div>
          </div>

          {/* Traffic */}
          <div className="rounded-lg border border-border bg-card p-4 mb-6">
            <h3 className="font-mono text-xs text-muted-foreground tracking-wider mb-3">AIR TRAFFIC</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <ArrowDown className="h-4 w-4 text-tactical-green" />
                <span className="font-mono text-sm font-bold text-foreground">{base.incomingAircraft}</span>
                <span className="font-mono text-[10px] text-muted-foreground">INCOMING</span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowUp className="h-4 w-4 text-tactical-amber" />
                <span className="font-mono text-sm font-bold text-foreground">{base.outgoingAircraft}</span>
                <span className="font-mono text-[10px] text-muted-foreground">OUTGOING</span>
              </div>
            </div>
          </div>

          {/* Aircraft list */}
          <h3 className="font-mono text-xs text-muted-foreground tracking-wider mb-3">STATIONED AIRCRAFT</h3>
          <div className="space-y-2">
            {baseAircraft.map((ac: any) => (
              <div key={ac.id} className="flex items-center justify-between rounded border border-border bg-card px-4 py-2">
                <div>
                  <span className="font-mono text-xs font-bold text-foreground">{ac.designation}</span>
                  <span className="font-mono text-[10px] text-muted-foreground ml-2">{ac.type}</span>
                </div>
                <StatusBadge status={ac.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Incidents feed */}
        <div className="w-1/2 overflow-y-auto p-6">
          <h2 className="font-mono text-lg font-bold tracking-wider text-foreground mb-4">
            LIVE FEED
            {baseIncidents.length > 0 && (
              <span className="ml-2 text-tactical-red text-sm">({baseIncidents.length} ACTIVE)</span>
            )}
          </h2>

          {baseIncidents.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-8 text-center">
              <p className="font-mono text-xs text-muted-foreground">NO ACTIVE INCIDENTS</p>
            </div>
          ) : (
            <div className="space-y-3">
              {baseIncidents.map((inc: any) => (
                <div
                  key={inc.id}
                  className={cn(
                    "rounded-lg border p-4",
                    inc.severity === "critical" ? "border-tactical-red/50 bg-tactical-red/10" :
                      inc.severity === "high" ? "border-tactical-red/30 bg-tactical-red/5" :
                        inc.severity === "medium" ? "border-tactical-amber/30 bg-tactical-amber/5" :
                          "border-border"
                  )}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className={cn("h-4 w-4",
                      inc.severity === "critical" || inc.severity === "high" ? "text-tactical-red" : "text-tactical-amber"
                    )} />
                    <span className="font-mono text-sm font-bold text-foreground">{inc.title}</span>
                    <span className={cn("ml-auto font-mono text-[10px] tracking-widest font-bold uppercase",
                      inc.severity === "critical" || inc.severity === "high" ? "text-tactical-red" : "text-tactical-amber"
                    )}>{inc.severity}</span>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground">{inc.description}</p>
                  <p className="font-mono text-[10px] text-muted-foreground mt-2">{new Date(inc.createdAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}

          {/* Incoming traffic alerts */}
          {base.incomingAircraft > 0 && (
            <div className="mt-6">
              <h3 className="font-mono text-xs text-muted-foreground tracking-wider mb-3">INCOMING AIRCRAFT</h3>
              {(base.aircraftTarget || []).length > 0 ? (
                (base.aircraftTarget || []).map((ac: any) => (
                  <div key={ac.id} className="rounded border border-tactical-blue/30 bg-tactical-blue/5 p-3 mb-2">
                    <div className="flex items-center gap-2">
                      <Plane className="h-3.5 w-3.5 text-tactical-blue" />
                      <span className="font-mono text-xs font-bold text-foreground">{ac.designation} — {ac.type}</span>
                      <StatusBadge status="in-transit" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded border border-tactical-green/30 bg-tactical-green/5 p-3">
                  <span className="font-mono text-xs text-tactical-green">{base.incomingAircraft} aircraft inbound</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
