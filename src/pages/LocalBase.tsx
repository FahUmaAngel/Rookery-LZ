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

  // Crew breakdown data
  const capacity = base.personnelCapacity || 500;
  const lineCrew = base.lineCrewCount || 0;
  const maintCrew = base.maintenanceCrewCount || 0;
  const groundedCrew = base.groundedCrewCount || 0;
  const deployed = base.deployedPersonnel || 0;
  const available = base.availablePersonnel || base.personnelCount;
  const utilizationPct = capacity > 0 ? Math.round((base.personnelCount / capacity) * 100) : 0;
  const utilizationColor = utilizationPct > 90 ? "text-tactical-red" : utilizationPct > 70 ? "text-tactical-amber" : "text-tactical-green";

  // Segment widths
  const lineSegment = capacity > 0 ? (lineCrew / capacity) * 100 : 0;
  const maintSegment = capacity > 0 ? (maintCrew / capacity) * 100 : 0;
  const groundedSegment = capacity > 0 ? (groundedCrew / capacity) * 100 : 0;
  const availableSegment = capacity > 0 ? (available / capacity) * 100 : 0;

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
                {lineSegment > 0 && (
                  <div className="h-full bg-blue-500/70 transition-all duration-500" style={{ width: `${lineSegment}%` }} />
                )}
                {maintSegment > 0 && (
                  <div className="h-full bg-amber-500/70 transition-all duration-500" style={{ width: `${maintSegment}%` }} />
                )}
                {groundedSegment > 0 && (
                  <div className="h-full bg-red-500/70 transition-all duration-500" style={{ width: `${groundedSegment}%` }} />
                )}
                {availableSegment > 0 && (
                  <div className="h-full bg-green-500/30 transition-all duration-500" style={{ width: `${availableSegment}%` }} />
                )}
              </div>

              {/* Crew Breakdown Cards */}
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="rounded border border-blue-500/20 bg-blue-500/5 p-2 text-center">
                  <div className="font-mono text-lg font-bold text-blue-400">{lineCrew}</div>
                  <div className="font-mono text-[8px] text-blue-400/70 tracking-widest">LINE CREW</div>
                  <div className="font-mono text-[7px] text-muted-foreground mt-0.5">3 MEN × AIRCRAFT</div>
                </div>
                <div className="rounded border border-amber-500/20 bg-amber-500/5 p-2 text-center">
                  <div className="font-mono text-lg font-bold text-amber-400">{maintCrew}</div>
                  <div className="font-mono text-[8px] text-amber-400/70 tracking-widest">MAINT. CREW</div>
                  <div className="font-mono text-[7px] text-muted-foreground mt-0.5">5 MEN × AIRCRAFT</div>
                </div>
                <div className="rounded border border-red-500/20 bg-red-500/5 p-2 text-center">
                  <div className="font-mono text-lg font-bold text-red-400">{groundedCrew}</div>
                  <div className="font-mono text-[8px] text-red-400/70 tracking-widest">SPECIALIST</div>
                  <div className="font-mono text-[7px] text-muted-foreground mt-0.5">8 MEN × GROUNDED</div>
                </div>
              </div>

              {/* Summary Row */}
              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <div className="flex items-center gap-1.5">
                  <HardHat className="h-3.5 w-3.5 text-accent" />
                  <span className="font-mono text-[10px] text-foreground font-bold">{deployed} DEPLOYED</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-green-400/70" />
                  <span className="font-mono text-[10px] text-green-400/70 font-bold">{available} AVAILABLE</span>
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
