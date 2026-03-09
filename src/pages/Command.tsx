import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { SwedenMap } from "@/components/SwedenMap";
import { BaseStatusCard } from "@/components/BaseStatusCard";
import { airbases, type Airbase } from "@/data/mockData";

const navItems = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Incidents", path: "/command/incidents" },
];

export default function Command() {
  const [selectedBase, setSelectedBase] = useState<Airbase | null>(null);

  const operational = airbases.filter((b) => b.status === "operational").length;
  const degraded = airbases.filter((b) => b.status === "degraded").length;
  const offline = airbases.filter((b) => b.status === "offline").length;
  const totalAircraft = airbases.reduce((s, b) => s + b.aircraftCount, 0);

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Flygvapnet — Operational Overview" items={navItems} />

      {/* Summary bar */}
      <div className="border-b border-border bg-card/50 px-6 py-2 flex items-center gap-6 font-mono text-[10px] tracking-widest">
        <span className="text-muted-foreground">TOTAL BASES: <span className="text-foreground font-bold">{airbases.length}</span></span>
        <span className="text-tactical-green">● {operational} OPERATIONAL</span>
        <span className="text-tactical-amber">● {degraded} DEGRADED</span>
        <span className="text-tactical-red">● {offline} OFFLINE</span>
        <span className="text-muted-foreground ml-auto">FLEET: <span className="text-foreground font-bold">{totalAircraft}</span> AIRCRAFT</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Map panel */}
        <div className="w-1/2 border-r border-border p-2">
          <SwedenMap selectedBaseId={selectedBase?.id} onBaseSelect={setSelectedBase} />
        </div>

        {/* Status cards panel */}
        <div className="w-1/2 overflow-y-auto p-4 space-y-3">
          <h2 className="font-mono text-xs font-bold tracking-widest text-muted-foreground mb-3 uppercase">
            Base Status
          </h2>
          {airbases.map((base) => (
            <BaseStatusCard key={base.id} base={base} selected={selectedBase?.id === base.id} />
          ))}
        </div>
      </div>
    </div>
  );
}
