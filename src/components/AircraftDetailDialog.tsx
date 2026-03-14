import { type Aircraft, getBaseById } from "@/data/mockData";
import { StatusBadge } from "./StatusBadge";
import { AlertTriangle } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "./ui/dialog";
import { cn } from "@/lib/utils";

function getLifeBarColor(percentage: number) {
    if (percentage >= 85) return "tactical-red";
    if (percentage >= 60) return "tactical-amber";
    return "tactical-green";
}

function LifeBar({
    current,
    limit,
    size = "sm",
}: {
    current: number;
    limit: number;
    size?: "sm" | "md";
}) {
    const pct = Math.min((current / limit) * 100, 100);
    const color = getLifeBarColor(pct);
    const height = size === "md" ? "h-2.5" : "h-1.5";

    return (
        <div className={cn("w-full rounded-full bg-muted/40 overflow-hidden", height)}>
            <div
                className={cn(
                    "h-full rounded-full transition-all duration-500",
                    `bg-${color}`,
                    pct >= 85 && "shadow-[0_0_6px_hsl(var(--tactical-red)/0.6)]",
                    pct >= 60 && pct < 85 && "shadow-[0_0_6px_hsl(var(--tactical-amber)/0.4)]"
                )}
                style={{ width: `${pct}%` }}
            />
        </div>
    );
}

export function AircraftDetailDialog({
    aircraft,
    open,
    onOpenChange,
}: {
    aircraft: Aircraft | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    if (!aircraft) return null;

    const base = getBaseById(aircraft.currentBaseId);
    const overallPct = Math.min(
        (aircraft.flightHours / aircraft.operationalHourLimit) * 100,
        100
    );
    const overallColor = getLifeBarColor(overallPct);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="border-border bg-card max-w-lg">
                <DialogHeader>
                    <div className="flex items-center justify-between pr-6">
                        <div>
                            <DialogTitle className="font-mono text-base tracking-wider text-foreground">
                                {aircraft.designation}
                            </DialogTitle>
                            <DialogDescription className="font-mono text-xs text-muted-foreground mt-0.5">
                                <span>{aircraft.type}</span>
                                <span className="mx-1.5 opacity-50">·</span>
                                <span>{aircraft.role.toUpperCase()}</span>
                                {aircraft.squad && (
                                    <>
                                        <span className="mx-1.5 opacity-50">|</span>
                                        <span className="text-tactical-blue/90">{aircraft.squad.toUpperCase()}</span>
                                    </>
                                )}
                            </DialogDescription>
                        </div>
                        <StatusBadge status={aircraft.status} />
                    </div>
                </DialogHeader>

                {/* Location */}
                <div className="font-mono text-[10px] text-muted-foreground tracking-wider -mt-1">
                    BASE: {base?.name ?? "Unknown"}
                </div>

                {/* Overall Life Bar */}
                <div className="rounded-lg border border-border bg-background/50 p-3">
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-[10px] font-bold tracking-wider text-foreground">
                            OVERALL AIRFRAME LIFE
                        </span>
                        <span
                            className={cn(
                                "font-mono text-[10px] font-bold tracking-wider",
                                `text-${overallColor}`
                            )}
                        >
                            {overallPct.toFixed(1)}%
                        </span>
                    </div>
                    <LifeBar
                        current={aircraft.flightHours}
                        limit={aircraft.operationalHourLimit}
                        size="md"
                    />
                    <div className="flex items-center justify-between mt-1.5">
                        <span className="font-mono text-[10px] text-muted-foreground">
                            {aircraft.flightHours.toLocaleString()} FH
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                            / {aircraft.operationalHourLimit.toLocaleString()} FH LIMIT
                        </span>
                    </div>
                </div>

                {/* Component Breakdown */}
                <div>
                    <h3 className="font-mono text-[10px] font-bold tracking-wider text-foreground mb-2">
                        COMPONENT STATUS
                    </h3>
                    <div className="space-y-2.5">
                        {aircraft.components.map((comp) => {
                            const compPct = Math.min(
                                (comp.flightHours / comp.operationalHourLimit) * 100,
                                100
                            );
                            const compColor = getLifeBarColor(compPct);

                            return (
                                <div
                                    key={comp.id}
                                    className={cn(
                                        "rounded border bg-background/30 p-2.5",
                                        comp.anomaly ? "border-tactical-amber/50 bg-tactical-amber/5" : "border-border"
                                    )}
                                >
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-mono text-[10px] tracking-wider text-foreground/80">
                                                {comp.name}
                                            </span>
                                            {comp.anomaly && (
                                                <AlertTriangle className="h-3 w-3 text-tactical-amber animate-pulse" />
                                            )}
                                        </div>
                                        <span
                                            className={cn(
                                                "font-mono text-[10px] font-semibold tracking-wider",
                                                `text-${compColor}`
                                            )}
                                        >
                                            {compPct.toFixed(1)}%
                                        </span>
                                    </div>
                                    <LifeBar current={comp.flightHours} limit={comp.operationalHourLimit} />
                                    <div className="flex items-center justify-between mt-1">
                                        <span className="font-mono text-[9px] text-muted-foreground">
                                            {comp.flightHours.toLocaleString()} FH
                                        </span>
                                        <span className="font-mono text-[9px] text-muted-foreground">
                                            / {comp.operationalHourLimit.toLocaleString()} FH
                                        </span>
                                    </div>
                                    {comp.anomaly && (
                                        <div className="mt-2 rounded bg-tactical-amber/10 p-2 border border-tactical-amber/20">
                                            <div className="font-mono text-[9px] font-bold text-tactical-amber mb-0.5 flex items-center gap-1">
                                                <span>ANOMALY DETECTED</span>
                                                <span className="opacity-50">|</span>
                                                <span className="text-tactical-amber/80">{comp.anomaly.source.toUpperCase()}</span>
                                            </div>
                                            <div className="font-mono text-[9px] text-tactical-amber/90">
                                                {comp.anomaly.description}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
