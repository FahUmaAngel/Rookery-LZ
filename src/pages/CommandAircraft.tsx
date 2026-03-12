import { Navbar } from "@/components/Navbar";
import { AircraftCard } from "@/components/AircraftCard";
import { AircraftDetailDialog } from "@/components/AircraftDetailDialog";
import { aircraft, type Aircraft } from "@/data/mockData";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

const navItems = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Cyber", path: "/command/cyber" },
  { label: "Audit Log", path: "/command/audit" },
  { label: "Incidents", path: "/command/incidents" },
];

type FilterType = "all" | "operational" | "maintenance" | "in-transit" | "grounded";

export default function CommandAircraft() {
  const [aircraftData, setAircraftData] = useState<Aircraft[]>(aircraft);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedAircraft, setSelectedAircraft] = useState<Aircraft | null>(null);

  useEffect(() => {
    api.getAircraft().then(data => {
      setAircraftData(data as Aircraft[]);
      setLoading(false);
    });
  }, []);

  const filtered = filter === "all" ? aircraftData : aircraftData.filter((a) => a.status === filter);
  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: `ALL (${aircraftData.length})` },
    { key: "operational", label: `OPS (${aircraftData.filter(a => a.status === "operational").length})` },
    { key: "maintenance", label: `MAINT (${aircraftData.filter(a => a.status === "maintenance").length})` },
    { key: "in-transit", label: `TRANSIT (${aircraftData.filter(a => a.status === "in-transit").length})` },
    { key: "grounded", label: `GND (${aircraftData.filter(a => a.status === "grounded").length})` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title="Central Command" subtitle="Fleet Overview" items={navItems} />
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-lg font-bold tracking-wider text-foreground">FLEET STATUS</h2>
          <div className="flex gap-1">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "px-3 py-1 font-mono text-[10px] tracking-wider rounded border transition-colors",
                  filter === f.key
                    ? "bg-primary/20 text-primary border-primary/30"
                    : "text-muted-foreground border-border hover:border-muted-foreground/30"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((ac) => (
            <AircraftCard key={ac.id} ac={ac} onClick={() => setSelectedAircraft(ac)} />
          ))}
        </div>
      </div>

      <AircraftDetailDialog
        aircraft={selectedAircraft}
        open={!!selectedAircraft}
        onOpenChange={(open) => {
          if (!open) setSelectedAircraft(null);
        }}
      />
    </div>
  );
}
