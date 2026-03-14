import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { AircraftCard } from "@/components/AircraftCard";
import { AircraftDetailDialog } from "@/components/AircraftDetailDialog";
import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";
import { baseLevelLabel, type Aircraft } from "@/data/mockData";

type FilterType = "all" | "operational" | "maintenance" | "in-transit" | "grounded";

export default function LocalAircraft() {
  const { id } = useParams<{ id: string }>();
  const [base, setBase] = useState<any>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedAircraft, setSelectedAircraft] = useState<Aircraft | null>(null);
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

  if (!base) return null;

  const aircraftData = base.aircraftAtBase || [];
  const filtered = filter === "all" ? aircraftData : aircraftData.filter((a: Aircraft) => a.status === filter);
  
  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: `ALL (${aircraftData.length})` },
    { key: "operational", label: `OPS (${aircraftData.filter((a: Aircraft) => a.status === "operational").length})` },
    { key: "maintenance", label: `MAINT (${aircraftData.filter((a: Aircraft) => a.status === "maintenance").length})` },
    { key: "in-transit", label: `TRANSIT (${aircraftData.filter((a: Aircraft) => a.status === "in-transit").length})` },
    { key: "grounded", label: `GND (${aircraftData.filter((a: Aircraft) => a.status === "grounded").length})` },
  ];

  const navItems = [
    { label: "Overview", path: `/base/${id}` },
    { label: "Aircraft", path: `/base/${id}/aircraft` },
    { label: "Schedule", path: `/base/${id}/schedule` },
    { label: "Warehouse", path: `/base/${id}/warehouse` },
    { label: "Emergency", path: `/base/${id}/emergency` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title={base.name} subtitle={baseLevelLabel[base.level]} items={navItems} />
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-lg font-bold tracking-wider text-foreground">STATIONED AIRCRAFT</h2>
          <div className="flex gap-1 overflow-x-auto pb-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "px-3 py-1 font-mono text-[10px] tracking-wider rounded border transition-colors whitespace-nowrap",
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
        
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 border border-dashed border-border rounded-lg bg-card/20">
            <p className="font-mono text-sm text-muted-foreground tracking-widest">NO AIRCRAFT MATCHING STATUS</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((ac: Aircraft) => (
              <AircraftCard key={ac.id} ac={ac} onClick={() => setSelectedAircraft(ac)} />
            ))}
          </div>
        )}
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
