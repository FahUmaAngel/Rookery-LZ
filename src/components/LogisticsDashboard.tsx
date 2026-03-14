import { useState, useEffect } from "react";
import { Package, Truck, AlertCircle, Droplets, Zap, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

interface WarehouseItem {
    id: number;
    baseId: string;
    name: string;
    category: string;
    currentStock: number;
    maxStock: number;
    unit: string;
    incomingEta: string | null;
    incomingQuantity: number | null;
}

export function LogisticsDashboard() {
    const [items, setItems] = useState<WarehouseItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = () => {
        api.getWarehouse()
            .then(data => {
                setItems(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(err => {
                console.error("LogisticsDashboard fetch error:", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 3000); // Polling for simulation updates
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div className="text-muted-foreground font-mono text-[10px] animate-pulse">LOADING LOGISTICS DATA...</div>;

    const categories = ["fuel", "weapons", "repair", "personnel"];

    return (
        <div className="space-y-6">
            {categories.map(cat => {
                const catItems = items.filter(i => i.category === cat);
                if (catItems.length === 0) return null;

                return (
                    <div key={cat} className="space-y-2">
                        <h3 className="font-mono text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                            {cat === 'fuel' && <Droplets className="h-3 w-3" />}
                            {cat === 'weapons' && <Zap className="h-3 w-3" />}
                            {cat === 'repair' && <Settings className="h-3 w-3" />}
                            {cat === 'personnel' && <Package className="h-3 w-3" />}
                            {cat} LOGISTICS
                        </h3>

                        <div className="grid grid-cols-1 gap-2">
                            {catItems.map(item => {
                                const stockPercent = (item.currentStock / item.maxStock) * 100;
                                const isLow = stockPercent < 25;
                                const hasIncoming = !!item.incomingEta;

                                return (
                                    <div key={item.id} className="bg-card/50 border border-border p-3 rounded-lg flex flex-col gap-2">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <span className="font-mono text-[11px] font-bold text-foreground">{item.name}</span>
                                                <p className="font-mono text-[8px] text-muted-foreground uppercase">{item.baseId}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className={cn("font-mono text-[11px] font-bold", isLow ? "text-tactical-red" : "text-foreground")}>
                                                    {item.currentStock} / {item.maxStock}
                                                </span>
                                                <span className="font-mono text-[8px] text-muted-foreground ml-1">{item.unit}</span>
                                            </div>
                                        </div>

                                        <div className="w-full bg-secondary h-1 rounded-full overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full transition-all duration-500",
                                                    isLow ? "bg-tactical-red" : "bg-tactical-green"
                                                )}
                                                style={{ width: `${stockPercent}%` }}
                                            />
                                        </div>

                                        {hasIncoming && (
                                            <div className="flex items-center gap-2 mt-1 bg-tactical-amber/10 border border-tactical-amber/20 p-1.5 rounded text-tactical-amber">
                                                <Truck className="h-3 w-3 animate-bounce-slow" />
                                                <span className="font-mono text-[8px] font-bold tracking-widest">
                                                    IN-TRANSIT: +{item.incomingQuantity} {item.unit} (ETA: {new Date(item.incomingEta!).toLocaleTimeString()})
                                                </span>
                                            </div>
                                        )}

                                        {isLow && !hasIncoming && (
                                            <div className="flex items-center gap-2 mt-1 bg-tactical-red/10 border border-tactical-red/20 p-1.5 rounded text-tactical-red">
                                                <AlertCircle className="h-3 w-3" />
                                                <span className="font-mono text-[8px] font-bold tracking-widest">CRITICAL STOCK LEVEL</span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
