import { Navbar } from "@/components/Navbar";
import { AircraftCard } from "@/components/AircraftCard";
import { AircraftDetailDialog } from "@/components/AircraftDetailDialog";
import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";
import type { Aircraft } from "@/data/mockData";

const navItems = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Incidents", path: "/command/incidents" },
];

type FilterType = "all" | "operational" | "maintenance" | "in-transit" | "grounded";

export default function CommandAircraft() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedAircraft, setSelectedAircraft] = useState<Aircraft | null>(null);
  const [aircraftData, setAircraftData] = useState<Aircraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetchData = useCallback(() => {
    api.getAircraft()
      .then(data => {
        setAircraftData(data as Aircraft[]);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch tactical data:", err);
        setError("COMMAND UPLINK FAILED. PLEASE ENSURE BACKEND SERVER IS RUNNING ON PORT 3002.");
        setLoading(false);
      });  }, []);

  useEffect(() => { refetchData(); }, [refetchData]);
  useSimRefresh(refetchData);

  if (loading) return <div className="p-6 font-mono text-muted-foreground animate-pulse tracking-widest">ESTABLISHING COMMAND UPLINK...</div>;
  if (error) return (
    <div className="flex flex-1 items-center justify-center bg-background tactical-grid p-6 h-screen">
      <div className="rounded-lg border border-tactical-red/50 bg-tactical-red/10 p-8 max-w-md text-center">
        <h2 className="font-mono text-tactical-red font-bold text-xl mb-4 tracking-widest">CRITICAL ERROR</h2>
        <p className="font-mono text-foreground text-sm mb-6">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 rounded border border-tactical-red/30 bg-tactical-red/20 font-mono text-xs text-tactical-red hover:bg-tactical-red/30 transition-all font-bold tracking-widest"
        >
          RETRY CONNECTION
        </button>
      </div>
    </div>
  );

  const filtered = filter === "all" ? aircraftData : aircraftData.filter((a) => a.status === filter);
  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: `ALL (${aircraftData.length})` },
    { key: "operational", label: `OPS (${aircraftData.filter(a => a.status === "operational").length})` },
    { key: "maintenance", label: `MAINT (${aircraftData.filter(a => a.status === "maintenance").length})` },
    { key: "in-transit", label: `TRANSIT (${aircraftData.filter(a => a.status === "in-transit").length})` },
    { key: "grounded", label: `GND (${aircraftData.filter(a => a.status === "grounded").length})` },
  ];

  return (
    <div className="flex h-screen flex-col bg-background tactical-grid">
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
