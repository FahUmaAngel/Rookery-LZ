import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { baseLevelLabel } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { Package, Fuel, Crosshair, Wrench, Users, Box, Truck } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";

const categoryConfig = {
  fuel: { icon: Fuel, label: "FUEL" },
  weapons: { icon: Crosshair, label: "WEAPONS" },
  repair: { icon: Wrench, label: "REPAIR PARTS" },
  personnel: { icon: Users, label: "PERSONNEL GEAR" },
  general: { icon: Box, label: "GENERAL" },
};

export default function LocalWarehouse() {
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
        <p className="font-mono text-muted-foreground tracking-widest animate-pulse">STOCK CHECK IN PROGRESS...</p>
      </div>
    );
  }

  if (!base) return null;

  const items = base.warehouse || [];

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
          <Package className="h-5 w-5 text-primary" />
          <h2 className="font-mono text-lg font-bold tracking-wider text-foreground">WAREHOUSE INVENTORY</h2>
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center">
            <p className="font-mono text-xs text-muted-foreground">NO INVENTORY DATA</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const pct = Math.round((item.currentStock / item.maxStock) * 100);
              const isLow = pct < 40;
              const isCritical = pct < 20;
              const cfg = categoryConfig[item.category];
              const Icon = cfg.icon;

              return (
                <div key={item.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <h3 className="font-mono text-sm font-bold text-foreground">{item.name}</h3>
                        <span className="font-mono text-[9px] text-muted-foreground tracking-widest">{cfg.label}</span>
                      </div>
                    </div>
                    {isCritical && (
                      <span className="font-mono text-[10px] tracking-widest text-tactical-red font-bold animate-pulse-slow">⚠ CRITICAL LOW</span>
                    )}
                    {isLow && !isCritical && (
                      <span className="font-mono text-[10px] tracking-widest text-tactical-amber font-bold">LOW STOCK</span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex-1">
                      <div className="h-2 rounded-full bg-secondary overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            isCritical ? "bg-tactical-red" : isLow ? "bg-tactical-amber" : "bg-tactical-green"
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <span className={cn("font-mono text-xs font-bold min-w-[60px] text-right",
                      isCritical ? "text-tactical-red" : isLow ? "text-tactical-amber" : "text-foreground"
                    )}>
                      {item.currentStock.toLocaleString()} / {item.maxStock.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground tracking-wider">
                    <span>{item.unit.toUpperCase()}</span>
                    {item.incomingQuantity && item.incomingETA && (
                      <span className="flex items-center gap-1 text-tactical-green">
                        <Truck className="h-3 w-3" />
                        +{item.incomingQuantity.toLocaleString()} ETA {item.incomingETA}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
