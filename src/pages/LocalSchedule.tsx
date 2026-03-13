import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { baseLevelLabel } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { Calendar, Plane, Wrench, Truck, Target, Clock } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";

const eventTypeConfig = {
  arrival: { icon: Plane, color: "text-tactical-green", border: "border-tactical-green/30", bg: "bg-tactical-green/10", label: "ARRIVAL" },
  departure: { icon: Plane, color: "text-tactical-amber", border: "border-tactical-amber/30", bg: "bg-tactical-amber/10", label: "DEPARTURE" },
  maintenance: { icon: Wrench, color: "text-tactical-blue", border: "border-tactical-blue/30", bg: "bg-tactical-blue/10", label: "MAINTENANCE" },
  delivery: { icon: Truck, color: "text-muted-foreground", border: "border-border", bg: "bg-secondary", label: "DELIVERY" },
  exercise: { icon: Target, color: "text-tactical-red", border: "border-tactical-red/30", bg: "bg-tactical-red/10", label: "EXERCISE" },
};

export default function LocalSchedule() {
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
        <p className="font-mono text-muted-foreground tracking-widest animate-pulse">SYNCHRONIZING OPERATIONS SCHEDULE...</p>
      </div>
    );
  }

  if (!base) return null;

  const events = (base.schedule || []).sort((a: any, b: any) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const navItems = [
    { label: "Overview", path: `/base/${id}` },
    { label: "Schedule", path: `/base/${id}/schedule` },
    { label: "Warehouse", path: `/base/${id}/warehouse` },
    { label: "Emergency", path: `/base/${id}/emergency` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title={base.name} subtitle={baseLevelLabel[base.level]} items={navItems} />
      <div className="p-6 max-w-4xl mx-auto w-full">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="h-5 w-5 text-primary" />
          <h2 className="font-mono text-lg font-bold tracking-wider text-foreground">OPERATIONS SCHEDULE</h2>
        </div>

        {events.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center">
            <p className="font-mono text-xs text-muted-foreground">NO SCHEDULED EVENTS</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-[19px] top-0 bottom-0 w-px bg-border" />

            <div className="space-y-4">
              {events.map((event) => {
                const cfg = eventTypeConfig[event.type];
                const Icon = cfg.icon;
                const start = new Date(event.startTime);
                const end = new Date(event.endTime);

                return (
                  <div key={event.id} className="relative flex gap-4 pl-2">
                    {/* Timeline dot */}
                    <div className={cn("relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border", cfg.border, cfg.bg)}>
                      <Icon className={cn("h-4 w-4", cfg.color)} />
                    </div>

                    <div className={cn("flex-1 rounded-lg border p-4", cfg.border, cfg.bg)}>
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-mono text-sm font-bold text-foreground">{event.title}</h3>
                        <span className={cn("font-mono text-[10px] tracking-widest font-bold", cfg.color)}>{cfg.label}</span>
                      </div>
                      <p className="font-mono text-xs text-muted-foreground mb-2">{event.description}</p>
                      <div className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground tracking-wider">
                        <Clock className="h-3 w-3" />
                        {start.toLocaleDateString()} {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} — {end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
