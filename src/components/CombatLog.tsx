import { useState, useEffect, useRef } from "react";
import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

interface LogEntry {
    id: string;
    timestamp: string;
    message: string;
    type: "info" | "alert" | "success" | "warning";
}

export function CombatLog() {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);
    const lastStateRef = useRef<any>(null);

    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const simState = await api.getSimulationState().catch(() => null);
                if (!simState) return;

                // Simple heuristic: if time jumped significantly or state changed, add a pseudo-log
                // In a real app, the backend would provide an event log endpoint.
                // For this hackathon, we simulate it based on heartbeat detection.
                if (lastStateRef.current && simState.isRunning) {
                    // Check for new info (placeholder for real events)
                    if (simState.formattedTime !== lastStateRef.current.formattedTime && Math.random() > 0.9) {
                        const types: LogEntry["type"][] = ["info", "success", "info", "info"];
                        const msgs = [
                            "SATELLITE DOWNLINK REFRESHED",
                            "LOGISTICS UPLINK SECURE",
                            "ENCRYPTED COMM CHANNEL ACTIVE",
                            "SCANNING FOR NEW OPERATIONAL THREATS"
                        ];
                        const newLog: LogEntry = {
                            id: Date.now().toString(),
                            timestamp: simState.formattedTime,
                            message: msgs[Math.floor(Math.random() * msgs.length)],
                            type: types[Math.floor(Math.random() * types.length)]
                        };
                        setLogs(prev => [...prev.slice(-19), newLog]);
                    }
                }
                lastStateRef.current = simState;
            } catch (e) {
                console.error(e);
            }
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="bg-black/90 border border-primary/30 rounded-lg overflow-hidden flex flex-col h-full shadow-inner">
            <div className="bg-primary/10 px-3 py-1.5 border-b border-primary/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Terminal className="h-3 w-3 text-primary" />
                    <span className="font-mono text-[9px] font-bold text-primary tracking-widest">TACTICAL FEED [ENCRYPTED]</span>
                </div>
                <div className="flex gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-tactical-green animate-pulse" />
                    <div className="h-1.5 w-1.5 rounded-full bg-primary/20" />
                    <div className="h-1.5 w-1.5 rounded-full bg-primary/20" />
                </div>
            </div>

            <div
                ref={scrollRef}
                className="flex-1 p-3 overflow-y-auto font-mono text-[9px] space-y-1.5 scrollbar-thin scrollbar-thumb-primary/20"
            >
                {logs.length === 0 && (
                    <p className="text-primary/40 animate-pulse tracking-widest">INITIALIZING SECURE LINK...</p>
                )}
                {logs.map(log => (
                    <div key={log.id} className="flex gap-2 leading-tight">
                        <span className="text-primary/60 shrink-0">[{log.timestamp}]</span>
                        <span className={cn(
                            "uppercase break-all",
                            log.type === "success" && "text-tactical-green",
                            log.type === "alert" && "text-tactical-red",
                            log.type === "warning" && "text-tactical-amber",
                            log.type === "info" && "text-primary"
                        )}>
                            {log.message}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
