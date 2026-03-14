import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { baseLevelLabel } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { Package, Fuel, Crosshair, Wrench, Users, Box, Truck, Info, AlertTriangle, PlusCircle, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { aiCommandService } from "@/lib/ai";
import { useSimRefresh } from "@/hooks/use-sim-refresh";

const categoryConfig = {
  consumables: { icon: Fuel, label: "CONSUMABLES" },
  parts: { icon: Wrench, label: "AIRCRAFT PARTS" },
  weapons: { icon: Crosshair, label: "WEAPONS & ORDNANCE" },
  support: { icon: Truck, label: "SUPPORT EQUIPMENT" },
  personnel: { icon: Users, label: "PERSONNEL GEAR" },
  tools: { icon: Box, label: "TOOLS & DIAGNOSTICS" },
};

export default function LocalWarehouse() {
  const { id } = useParams<{ id: string }>();
  const [base, setBase] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [aiSummary, setAiSummary] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const refetchData = useCallback(() => {
    if (id) {
      api.getAirbaseById(id).then(async (data) => {
        setBase(data);
        setLoading(false);
        
        // Fetch AI Summary asynchronously so it doesn't block the initial render
        if (data.warehouse && data.warehouse.length > 0) {
          setAiLoading(true);
          try {
             const summary = await aiCommandService.summarizeWarehouse(data.name, data.warehouse);
             setAiSummary(summary);
          } catch (e) {
             console.error("Failed to generate AI summary", e);
          } finally {
             setAiLoading(false);
          }
        }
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
    { label: "Aircraft", path: `/base/${id}/aircraft` },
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

          <div className="space-y-6">
            {/* AI Commander Briefing Panel */}
            <div className="rounded-lg border border-border bg-card/60 p-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
              
              <div className="flex items-center gap-2 mb-4">
                <div className={cn("px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase border", 
                  aiSummary?.overallStatus === "Critical" ? "bg-tactical-red/20 text-tactical-red border-tactical-red/50 pulse-bg" : 
                  aiSummary?.overallStatus === "Warning" ? "bg-tactical-amber/20 text-tactical-amber border-tactical-amber/50" : 
                  "bg-tactical-green/20 text-tactical-green border-tactical-green/50"
                )}>
                  STATUS: {aiSummary?.overallStatus || "ANALYZING..."}
                </div>
                {aiLoading && <span className="text-[10px] font-mono text-muted-foreground animate-pulse">GENERATING AI BRIEFING...</span>}
              </div>

              <div className="space-y-4 font-mono">
                {/* AI Summary Text */}
                <p className={cn("text-sm text-foreground/90 leading-relaxed border-l-2 pl-3", 
                  aiSummary?.overallStatus === "Critical" ? "border-tactical-red" : 
                  aiSummary?.overallStatus === "Warning" ? "border-tactical-amber" : 
                  "border-primary"
                )}>
                  {aiLoading ? "Gathering inventory intelligence..." : aiSummary?.shortSummary}
                </p>

                {/* AI Alerts & Actions Grid */}
                {!aiLoading && aiSummary && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border/50">
                    
                    {/* Critical Alerts */}
                    <div className="bg-tactical-red/5 border border-tactical-red/20 rounded p-3">
                      <div className="flex items-center gap-1.5 mb-2 text-tactical-red font-bold text-[10px] tracking-widest uppercase">
                        <AlertTriangle className="h-3 w-3" />
                        Critical Alerts
                      </div>
                      <ul className="space-y-1.5">
                        {aiSummary.criticalAlerts && aiSummary.criticalAlerts.length > 0 ? 
                          aiSummary.criticalAlerts.map((alert: string, i: number) => (
                            <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                              <span className="text-tactical-red mt-0.5">-</span>
                              <span>{alert}</span>
                            </li>
                          )) :
                          <li className="text-xs text-muted-foreground flex items-center gap-1.5 italic">
                            <CheckCircle2 className="h-3 w-3 text-tactical-green" /> All systems nominal.
                          </li>
                        }
                      </ul>
                    </div>

                    {/* Required Actions */}
                    <div className="bg-primary/5 border border-primary/20 rounded p-3">
                      <div className="flex items-center gap-1.5 mb-2 text-primary font-bold text-[10px] tracking-widest uppercase">
                        <PlusCircle className="h-3 w-3" />
                        Recommended Actions
                      </div>
                      <ul className="space-y-1.5">
                        {aiSummary.actionsRequired && aiSummary.actionsRequired.length > 0 ? 
                          aiSummary.actionsRequired.map((action: string, i: number) => (
                            <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                              <span className="text-primary mt-0.5">-</span>
                              <span>{action}</span>
                            </li>
                          )) :
                          <li className="text-xs text-muted-foreground italic">No immediate action required.</li>
                        }
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Dense Commander Data Table */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3 border-b border-border/50 pb-2">
                <h3 className="font-mono text-sm font-bold text-muted-foreground uppercase tracking-widest">
                  FULL INVENTORY MANIFEST
                </h3>
                <span className="font-mono text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                  {items.length} ITEMS LOGGED
                </span>
              </div>
              
              <div className="rounded-md border border-border bg-card/30 overflow-hidden">
                <div className="grid grid-cols-12 gap-2 p-3 text-[10px] font-mono font-bold text-muted-foreground uppercase border-b border-border bg-secondary/30 tracking-widest">
                  <div className="col-span-1 text-center">Cat</div>
                  <div className="col-span-5">Item Identifier</div>
                  <div className="col-span-2 text-right">Status</div>
                  <div className="col-span-4 text-right">Qty / Max (ETA)</div>
                </div>
                
                <div className="divide-y divide-border/50">
                  {items.map((item: any) => {
                    const pct = Math.round((item.currentStock / item.maxStock) * 100);
                    const isLow = pct < 40;
                    const isCritical = pct < 20;
                    const cfg = categoryConfig[item.category as keyof typeof categoryConfig];
                    const ItemIcon = cfg?.icon || Box;

                    return (
                      <div key={item.id} className={cn(
                        "grid grid-cols-12 gap-2 p-3 items-center text-xs font-mono transition-colors hover:bg-muted/30 relative overflow-hidden",
                        isCritical ? "bg-tactical-red/5" : isLow ? "bg-tactical-amber/5" : ""
                      )}>
                        {/* Background Threat Highlight */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-border" style={{
                           backgroundColor: isCritical ? '#ef4444' : isLow ? '#f59e0b' : 'transparent'
                        }} />

                        <div className="col-span-1 flex justify-center">
                          <ItemIcon className={cn("h-4 w-4", 
                            isCritical ? "text-tactical-red" : isLow ? "text-tactical-amber" : "text-muted-foreground"
                          )} />
                        </div>
                        
                        <div className="col-span-5 flex flex-col justify-center">
                          <span className={cn("font-bold truncate", 
                             isCritical ? "text-tactical-red" : isLow ? "text-tactical-amber" : "text-foreground"
                          )}>{item.name}</span>
                        </div>
                        
                        <div className="col-span-2 text-right">
                          {isCritical ? (
                            <span className="text-[10px] tracking-widest text-tactical-red font-bold animate-pulse-slow bg-tactical-red/10 px-1.5 py-0.5 rounded border border-tactical-red/30">CRITICAL</span>
                          ) : isLow ? (
                            <span className="text-[10px] tracking-widest text-tactical-amber font-bold bg-tactical-amber/10 px-1.5 py-0.5 rounded border border-tactical-amber/30">LOW</span>
                          ) : (
                            <span className="text-[10px] tracking-widest text-muted-foreground">NOMINAL</span>
                          )}
                        </div>

                        <div className="col-span-4 flex flex-col items-end gap-1">
                          <div className={cn("font-bold text-right",
                            isCritical ? "text-tactical-red" : isLow ? "text-tactical-amber" : "text-foreground"
                          )}>
                            {item.currentStock.toLocaleString()} <span className="text-muted-foreground text-[10px] font-normal">/ {item.maxStock.toLocaleString()} {item.unit}</span>
                          </div>
                          
                          {/* Mini progress bar under the numbers */}
                          <div className="w-[100px] h-1 bg-secondary rounded-full overflow-hidden mt-0.5">
                            <div className={cn("h-full", isCritical ? "bg-tactical-red" : isLow ? "bg-tactical-amber" : "bg-primary/50")} style={{ width: `${pct}%` }} />
                          </div>

                          {/* Incoming Deliveries */}
                          {item.incomingQuantity && item.incomingETA && (
                            <div className="text-[9px] text-tactical-green flex items-center gap-1 mt-0.5 tracking-wider">
                              <Truck className="h-2.5 w-2.5" />
                              +{item.incomingQuantity.toLocaleString()} (ETA: {new Date(item.incomingETA).toLocaleDateString()})
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
}
