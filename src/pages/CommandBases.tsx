import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";
import { baseLevelLabel } from "@/data/mockData";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";
import type { Airbase } from "@/data/mockData";

export default function CommandBases() {
  const [airbasesData, setAirbasesData] = useState<Airbase[]>([]);
  const [loading, setLoading] = useState(true);

  const refetchData = useCallback(() => {
    api.getAirbases().then(data => {
      setAirbasesData(data as Airbase[]);
      setLoading(false);
    });
  }, []);

  useEffect(() => { refetchData(); }, [refetchData]);
  useSimRefresh(refetchData);

  if (loading) return <div className="p-6 font-mono text-muted-foreground">LOADING TACTICAL DATA...</div>;

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Bases Overview" />
      <div className="p-6">
        <h2 className="font-mono text-lg font-bold tracking-wider text-foreground mb-4">ALL BASES</h2>
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground">NAME</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground">LEVEL</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground">STATUS</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground">LOCATION</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">AIRCRAFT</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">MAINT.</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">PERSONNEL</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">CAPACITY</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">DEPLOYED</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">RUNWAY</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">FUEL</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {airbasesData.map((base) => {
                const fuelColor = base.fuelLevel > 60 ? "text-tactical-green" : base.fuelLevel > 30 ? "text-tactical-amber" : "text-tactical-red";
                return (
                  <TableRow key={base.id} className="border-border hover:bg-secondary/50">
                    <TableCell>
                      <Link to={`/base/${base.id}`} className="font-mono text-xs font-bold text-foreground hover:text-primary transition-colors">
                        {base.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <span className={cn("font-mono text-[10px] tracking-widest",
                        base.level === "huvudbas" ? "text-tactical-green" : base.level === "sidobas" ? "text-tactical-blue" : "text-tactical-amber"
                      )}>
                        {baseLevelLabel[base.level as keyof typeof baseLevelLabel]}
                      </span>
                    </TableCell>
                    <TableCell><StatusBadge status={base.status as any} /></TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{base.location}</TableCell>
                    <TableCell className="text-center font-mono text-xs text-foreground">{base.aircraftCount || 0}</TableCell>
                    <TableCell className="text-center font-mono text-xs text-foreground">{base.maintenanceCount || 0}</TableCell>
                    <TableCell className="text-center font-mono text-xs text-foreground">{base.personnelCount}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className={cn("font-mono text-xs font-bold",
                          (base.personnelCapacity && base.personnelCount / base.personnelCapacity > 0.9) ? "text-tactical-red" :
                          (base.personnelCapacity && base.personnelCount / base.personnelCapacity > 0.7) ? "text-tactical-amber" : "text-tactical-green"
                        )}>
                          {base.personnelCapacity ? `${Math.round((base.personnelCount / base.personnelCapacity) * 100)}%` : '—'}
                        </span>
                        <span className="font-mono text-[8px] text-muted-foreground">of {base.personnelCapacity || '—'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-mono text-xs font-bold text-amber-400">{(base as any).deployedPersonnel || 0}</span>
                        <span className="font-mono text-[8px] text-green-400/70">{(base as any).availablePersonnel || base.personnelCount} avail</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center"><StatusBadge status={base.runwayStatus as any} /></TableCell>
                    <TableCell className={cn("text-center font-mono text-xs font-bold", fuelColor)}>{base.fuelLevel}%</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
