import { Navbar } from "@/components/Navbar";
import { StatusBadge } from "@/components/StatusBadge";
import { airbases, baseLevelLabel, getAircraftByBase } from "@/data/mockData";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Incidents", path: "/command/incidents" },
];

export default function CommandBases() {
  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Bases Overview" items={navItems} />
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
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">RUNWAY</TableHead>
                <TableHead className="font-mono text-[10px] tracking-widest text-muted-foreground text-center">FUEL</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {airbases.map((base) => {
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
                        {baseLevelLabel[base.level]}
                      </span>
                    </TableCell>
                    <TableCell><StatusBadge status={base.status} /></TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{base.location}</TableCell>
                    <TableCell className="text-center font-mono text-xs text-foreground">{base.aircraftCount}</TableCell>
                    <TableCell className="text-center font-mono text-xs text-foreground">{base.maintenanceCount}</TableCell>
                    <TableCell className="text-center font-mono text-xs text-foreground">{base.personnelCount}</TableCell>
                    <TableCell className="text-center"><StatusBadge status={base.runwayStatus} /></TableCell>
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
