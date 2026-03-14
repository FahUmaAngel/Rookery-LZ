import { useState, useEffect } from "react";
import { Activity, Plane, MapPin, CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

interface ScheduleEvent {
    id: number;
    baseId: string;
    aircraftId: string | null;
    title: string;
    type: string;
    startTime: string;
    endTime: string;
    description: string;
    aircraft?: { designation: string; status: string };
}

export function MissionPipeline() {
    const [missions, setMissions] = useState<ScheduleEvent[]>([]);
    const [simTime, setSimTime] = useState<number>(Date.now());
    const [loading, setLoading] = useState(true);

    const fetchData = () => {
        Promise.all([
            api.getSchedule().catch(() => []),
            api.getSimulationState().catch(() => null)
        ]).then(([schedData, simData]) => {
            setMissions(Array.isArray(schedData) ? schedData : []);
            if (simData && simData.simulatedTime) {
                setSimTime(simData.simulatedTime);
            }
            setLoading(false);
        }).catch(err => {
            console.error("MissionPipeline fetch error:", err);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 2000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div className="text-muted-foreground font-mono text-[10px] animate-pulse">LOADING MISSION DATA...</div>;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-mono text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                    <Activity className="h-3 w-3 text-primary" />
                    ACTIVE MISSION PIPELINE
                </h3>
                <span className="font-mono text-[8px] text-muted-foreground uppercase">{missions.length} SCHEDULED ITEMS</span>
            </div>

            <div className="space-y-3">
                {missions.map(mission => {
                    const start = new Date(mission.startTime).getTime();
                    const end = new Date(mission.endTime).getTime();
                    const isOngoing = simTime >= start && simTime < end;
                    const isCompleted = simTime >= end;
                    const isUpcoming = simTime < start;

                    let progress = 0;
                    if (isOngoing) {
                        progress = ((simTime - start) / (end - start)) * 100;
                    } else if (isCompleted) {
                        progress = 100;
                    }

                    return (
                        <div
                            key={mission.id}
                            className={cn(
                                "bg-card/30 border p-3 rounded-lg transition-all",
                                isOngoing ? "border-primary shadow-sm shadow-primary/10" : "border-border/50 opacity-80",
                                isCompleted && "bg-secondary/20"
                            )}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <div className={cn(
                                        "p-1.5 rounded border",
                                        isOngoing ? "bg-primary/20 border-primary text-primary" : "bg-secondary border-border text-muted-foreground"
                                    )}>
                                        <Plane className="h-3.5 w-3.5" />
                                    </div>
                                    <div>
                                        <h4 className="font-mono text-[11px] font-bold text-foreground leading-none">{mission.title}</h4>
                                        <p className="font-mono text-[8px] text-muted-foreground mt-1 flex items-center gap-1">
                                            <MapPin className="h-2 w-2" /> {mission.baseId} • {mission.aircraft?.designation || "UNASSIGNED"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span className={cn(
                                        "font-mono text-[8px] font-bold tracking-widest px-2 py-0.5 rounded",
                                        isOngoing ? "bg-primary/20 text-primary animate-pulse" :
                                            isCompleted ? "bg-tactical-green/20 text-tactical-green" : "bg-secondary text-muted-foreground"
                                    )}>
                                        {isOngoing ? "IN-PROGRESS" : isCompleted ? "COMPLETED" : "PLANNED"}
                                    </span>
                                    <span className="font-mono text-[8px] text-muted-foreground">
                                        {new Date(mission.startTime).toLocaleTimeString()}
                                    </span>
                                </div>
                            </div>

                            {(isOngoing || isUpcoming) && (
                                <div className="space-y-1.5">
                                    <div className="w-full bg-secondary h-1 rounded-full overflow-hidden">
                                        <div
                                            className={cn(
                                                "h-full transition-all duration-1000",
                                                isOngoing ? "bg-primary" : "bg-muted"
                                            )}
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    {isOngoing && (
                                        <div className="flex justify-between items-center text-[8px] font-mono text-muted-foreground tracking-widest">
                                            <span>ELAPSED: {Math.round(progress)}%</span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-2 w-2" />
                                                ETA: {new Date(mission.endTime).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {isCompleted && (
                                <div className="flex items-center gap-2 text-tactical-green bg-tactical-green/5 border border-tactical-green/10 p-1.5 rounded">
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span className="font-mono text-[8px] font-bold tracking-widest uppercase">Mission Archive Entry Recorded</span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
