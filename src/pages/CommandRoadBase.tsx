import { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { SwedenMap } from "@/components/SwedenMap";
import { type Airbase } from "@/data/mockData";
import { StatusBadge } from "@/components/StatusBadge";
import { MapPin, Calendar, Truck } from "lucide-react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";

const navItems = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Incidents", path: "/command/incidents" },
];

export default function CommandRoadBase() {
  const [selected, setSelected] = useState<Airbase | null>(null);
  const [airbasesData, setAirbasesData] = useState<Airbase[]>([]);
  const [loading, setLoading] = useState(true);

  const refetchData = useCallback(() => {
    api.getAirbases().then(data => {
      setAirbasesData(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => { refetchData(); }, [refetchData]);
  useSimRefresh(refetchData);

  const roadBases = airbasesData.filter((b) => b.level === "reservbas");

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Road Base Planner" items={navItems} />
      <div className="flex flex-1 overflow-hidden">
        <div className="w-1/2 border-r border-border p-2">
          <SwedenMap selectedBaseId={selected?.id} onBaseSelect={setSelected} airbases={airbasesData} />
        </div>
        <div className="w-1/2 overflow-y-auto p-6">
          <h2 className="font-mono text-lg font-bold tracking-wider text-foreground mb-4">VÄSBASER — ROAD BASES</h2>
          <p className="font-mono text-xs text-muted-foreground mb-6">
            Mobile airbase units that utilize road segments for dispersed operations. Select a base on the map or manage below.
          </p>

          <div className="space-y-4">
            {roadBases.map((base) => (
              <div
                key={base.id}
                className={`rounded-lg border p-4 transition-all cursor-pointer ${selected?.id === base.id ? "border-accent/60 glow-amber bg-card" : "border-border bg-card hover:border-accent/30"
                  }`}
                onClick={() => setSelected(base)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-mono text-sm font-bold text-foreground">{base.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      <span className="font-mono text-[10px] text-muted-foreground">{base.location}</span>
                    </div>
                  </div>
                  <StatusBadge status={base.status} />
                </div>

                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div className="text-center p-2 rounded bg-secondary">
                    <div className="font-mono text-lg font-bold text-foreground">{base.aircraftCount}</div>
                    <div className="font-mono text-[8px] text-muted-foreground tracking-widest">AIRCRAFT</div>
                  </div>
                  <div className="text-center p-2 rounded bg-secondary">
                    <div className="font-mono text-lg font-bold text-foreground">{base.personnelCount}</div>
                    <div className="font-mono text-[8px] text-muted-foreground tracking-widest">PERSONNEL</div>
                  </div>
                  <div className="text-center p-2 rounded bg-secondary">
                    <div className="font-mono text-lg font-bold text-foreground">{base.fuelLevel}%</div>
                    <div className="font-mono text-[8px] text-muted-foreground tracking-widest">FUEL</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-accent/30 bg-accent/10 font-mono text-[10px] text-accent tracking-wider hover:bg-accent/20 transition-colors">
                    <MapPin className="h-3 w-3" /> RELOCATE
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-border bg-secondary font-mono text-[10px] text-muted-foreground tracking-wider hover:text-foreground transition-colors">
                    <Truck className="h-3 w-3" /> ASSIGN RESOURCES
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-border bg-secondary font-mono text-[10px] text-muted-foreground tracking-wider hover:text-foreground transition-colors">
                    <Calendar className="h-3 w-3" /> SCHEDULE
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button className="mt-4 w-full py-3 rounded-lg border border-dashed border-accent/30 font-mono text-xs text-accent tracking-wider hover:bg-accent/10 transition-colors">
            + ACTIVATE NEW ROAD BASE
          </button>
        </div>
      </div>
    </div>
  );
}
