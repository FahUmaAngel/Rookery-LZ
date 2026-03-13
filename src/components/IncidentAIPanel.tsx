import { useState, useEffect } from "react";
import { Brain, AlertTriangle, Shield, Cpu, ChevronRight, Activity, Loader2, Crosshair } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Incident } from "@/data/mockData";

interface AiAnalysis {
    incidentId: number;
    baseName: string;
    severityAssessment: { level: string; reasoning: string };
    affectedSystems: string[];
    recommendedActions: { priority: string; action: string; detail: string }[];
    riskSummary: string;
    analyzedAt: string;
}

interface IncidentAIPanelProps {
    incident: Incident | null;
}

const priorityConfig: Record<string, { color: string; bg: string; border: string }> = {
    IMMEDIATE: { color: "text-tactical-red", bg: "bg-tactical-red/10", border: "border-tactical-red/30" },
    HIGH: { color: "text-tactical-amber", bg: "bg-tactical-amber/10", border: "border-tactical-amber/30" },
    STANDARD: { color: "text-tactical-blue", bg: "bg-tactical-blue/10", border: "border-tactical-blue/30" },
};

const severityBadgeConfig: Record<string, { color: string; bg: string }> = {
    CRITICAL: { color: "text-tactical-red", bg: "bg-tactical-red/15" },
    HIGH: { color: "text-tactical-amber", bg: "bg-tactical-amber/15" },
    MEDIUM: { color: "text-tactical-blue", bg: "bg-tactical-blue/15" },
    LOW: { color: "text-muted-foreground", bg: "bg-secondary" },
};

export function IncidentAIPanel({ incident }: IncidentAIPanelProps) {
    const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);
    const [loading, setLoading] = useState(false);
    const [expandedAction, setExpandedAction] = useState<number | null>(null);

    useEffect(() => {
        if (!incident) {
            setAnalysis(null);
            return;
        }

        setLoading(true);
        setAnalysis(null);
        setExpandedAction(null);
        api.getIncidentAnalysis(incident.id as unknown as number).then(data => {
            setAnalysis(data);
            setLoading(false);
        }).catch(() => {
            setLoading(false);
        });
    }, [incident?.id]);

    // Empty state
    if (!incident) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
                <div className="p-4 rounded-full bg-secondary/50 mb-4">
                    <Brain className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <h3 className="font-mono text-sm font-bold text-muted-foreground tracking-wider mb-2">
                    AI ANALYSIS
                </h3>
                <p className="font-mono text-[10px] text-muted-foreground/70 tracking-wider leading-relaxed max-w-[200px]">
                    SELECT AN INCIDENT TO VIEW AI-GENERATED TRIAGE ANALYSIS AND RESPONSE RECOMMENDATIONS
                </p>
                <div className="mt-6 flex items-center gap-2 text-muted-foreground/40">
                    <Crosshair className="h-3 w-3" />
                    <span className="font-mono text-[9px] tracking-widest">AWAITING TARGET</span>
                </div>
            </div>
        );
    }

    // Loading state
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
                <div className="relative mb-4">
                    <div className="p-4 rounded-full bg-primary/10 border border-primary/20">
                        <Brain className="h-8 w-8 text-primary animate-pulse" />
                    </div>
                    <Loader2 className="absolute -top-1 -right-1 h-5 w-5 text-primary animate-spin" />
                </div>
                <h3 className="font-mono text-sm font-bold text-primary tracking-wider mb-2 animate-pulse">
                    ANALYZING...
                </h3>
                <p className="font-mono text-[10px] text-muted-foreground tracking-wider">
                    AI ENGINE PROCESSING INCIDENT DATA
                </p>
                <div className="mt-4 flex gap-1">
                    {[0, 1, 2, 3, 4].map(i => (
                        <div
                            key={i}
                            className="h-1 w-6 rounded-full bg-primary/30 animate-pulse"
                            style={{ animationDelay: `${i * 200}ms` }}
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (!analysis) return null;

    const sevBadge = severityBadgeConfig[analysis.severityAssessment.level] || severityBadgeConfig.MEDIUM;

    return (
        <div className="h-full overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border px-4 py-3 z-10">
                <div className="flex items-center gap-2 mb-1">
                    <Brain className="h-4 w-4 text-primary" />
                    <span className="font-mono text-[10px] text-primary tracking-widest font-bold">AI TRIAGE ANALYSIS</span>
                </div>
                <h3 className="font-mono text-xs font-bold text-foreground truncate">{incident.title}</h3>
                <span className="font-mono text-[9px] text-muted-foreground tracking-wider">{analysis.baseName}</span>
            </div>

            <div className="p-4 space-y-4">
                {/* Severity Assessment */}
                <div className="rounded-lg border border-border bg-card p-3">
                    <div className="flex items-center gap-2 mb-2">
                        <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono text-[10px] tracking-widest text-muted-foreground font-bold">SEVERITY ASSESSMENT</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className={cn("font-mono text-xs tracking-widest font-bold px-2 py-0.5 rounded", sevBadge.color, sevBadge.bg)}>
                            {analysis.severityAssessment.level}
                        </span>
                    </div>
                    <p className="font-mono text-[10px] text-muted-foreground leading-relaxed">
                        {analysis.severityAssessment.reasoning}
                    </p>
                </div>

                {/* Affected Systems */}
                <div className="rounded-lg border border-border bg-card p-3">
                    <div className="flex items-center gap-2 mb-2">
                        <Cpu className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono text-[10px] tracking-widest text-muted-foreground font-bold">AFFECTED SYSTEMS</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {analysis.affectedSystems.map((sys) => (
                            <span
                                key={sys}
                                className="font-mono text-[9px] tracking-wider px-2 py-1 rounded border border-primary/20 bg-primary/5 text-primary font-bold"
                            >
                                {sys}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Risk Summary */}
                <div className={cn(
                    "rounded-lg border p-3",
                    analysis.severityAssessment.level === "CRITICAL" || analysis.severityAssessment.level === "HIGH"
                        ? "border-tactical-red/20 bg-tactical-red/5"
                        : "border-border bg-card"
                )}>
                    <div className="flex items-center gap-2 mb-2">
                        <Activity className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono text-[10px] tracking-widest text-muted-foreground font-bold">RISK SUMMARY</span>
                    </div>
                    <p className="font-mono text-[10px] text-foreground leading-relaxed">
                        {analysis.riskSummary}
                    </p>
                </div>

                {/* Recommended Actions */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono text-[10px] tracking-widest text-muted-foreground font-bold">RECOMMENDED ACTIONS</span>
                        <span className="font-mono text-[9px] text-muted-foreground/60 ml-auto">{analysis.recommendedActions.length} STEPS</span>
                    </div>
                    <div className="space-y-2">
                        {analysis.recommendedActions.map((action, idx) => {
                            const cfg = priorityConfig[action.priority] || priorityConfig.STANDARD;
                            const isExpanded = expandedAction === idx;
                            return (
                                <div
                                    key={idx}
                                    className={cn(
                                        "rounded-lg border transition-all cursor-pointer",
                                        cfg.border,
                                        isExpanded ? cfg.bg : "bg-card hover:bg-secondary/50"
                                    )}
                                    onClick={() => setExpandedAction(isExpanded ? null : idx)}
                                >
                                    <div className="flex items-center gap-2 p-3">
                                        <span className="font-mono text-[10px] text-muted-foreground/50 w-4 shrink-0">
                                            {(idx + 1).toString().padStart(2, '0')}
                                        </span>
                                        <span className={cn("font-mono text-[8px] tracking-widest font-bold px-1.5 py-0.5 rounded shrink-0", cfg.color, cfg.bg)}>
                                            {action.priority}
                                        </span>
                                        <span className="font-mono text-[10px] text-foreground font-bold flex-1 truncate">
                                            {action.action}
                                        </span>
                                        <ChevronRight className={cn(
                                            "h-3 w-3 text-muted-foreground/50 transition-transform shrink-0",
                                            isExpanded && "rotate-90"
                                        )} />
                                    </div>
                                    {isExpanded && (
                                        <div className="px-3 pb-3 pt-0">
                                            <p className="font-mono text-[10px] text-muted-foreground leading-relaxed pl-6">
                                                {action.detail}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Analysis timestamp */}
                <div className="pt-2 border-t border-border/50 flex items-center justify-between">
                    <span className="font-mono text-[8px] text-muted-foreground/50 tracking-widest">
                        AI ENGINE v1.0 — RULE-BASED ANALYSIS
                    </span>
                    <span className="font-mono text-[8px] text-muted-foreground/50 tracking-wider">
                        {new Date(analysis.analyzedAt).toLocaleTimeString()}
                    </span>
                </div>
            </div>
        </div>
    );
}
