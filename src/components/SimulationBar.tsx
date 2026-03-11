import { useState } from "react";
import { Play, Pause, RotateCcw, Clock, Gauge, ChevronDown, ChevronUp, Terminal, AlertTriangle, Plane, Fuel, CheckCircle, Cpu, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSimulation, type SimSpeed, type CombatLogEntry } from "@/context/SimulationContext";

const SPEEDS: SimSpeed[] = [1, 2, 5, 10];

const logTypeConfig: Record<CombatLogEntry["type"], { icon: typeof AlertTriangle; color: string }> = {
  incident: { icon: AlertTriangle, color: "text-tactical-red" },
  aircraft: { icon: Plane, color: "text-tactical-blue" },
  fuel: { icon: Fuel, color: "text-tactical-amber" },
  resolve: { icon: CheckCircle, color: "text-tactical-green" },
  system: { icon: Cpu, color: "text-primary" },
  warehouse: { icon: Package, color: "text-tactical-amber" },
};

const severityColor: Record<CombatLogEntry["severity"], string> = {
  info: "text-muted-foreground",
  warning: "text-tactical-amber",
  critical: "text-tactical-red",
};

function formatSimTime(date: Date): string {
  return date.toLocaleString("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export function SimulationBar() {
  const sim = useSimulation();
  const [logOpen, setLogOpen] = useState(false);

  return (
    <div className="shrink-0">
      {/* Control Bar */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm px-4 py-1.5 flex items-center gap-3">
        {/* Sim Mode Badge */}
        <div className={cn(
          "flex items-center gap-1.5 px-2 py-0.5 rounded border font-mono text-[9px] tracking-widest font-bold",
          sim.isRunning
            ? "border-tactical-green/50 bg-tactical-green/10 text-tactical-green"
            : sim.tickCount > 0
              ? "border-tactical-amber/50 bg-tactical-amber/10 text-tactical-amber"
              : "border-border bg-secondary/50 text-muted-foreground"
        )}>
          <div className={cn(
            "h-1.5 w-1.5 rounded-full",
            sim.isRunning ? "bg-tactical-green animate-pulse" : sim.tickCount > 0 ? "bg-tactical-amber" : "bg-muted-foreground"
          )} />
          {sim.isRunning ? "LIVE" : sim.tickCount > 0 ? "PAUSED" : "STANDBY"}
        </div>

        {/* Play / Pause */}
        <div className="flex items-center gap-1">
          {sim.isRunning ? (
            <button
              onClick={sim.pause}
              className="p-1.5 rounded border border-tactical-amber/30 bg-tactical-amber/10 text-tactical-amber hover:bg-tactical-amber/20 transition-colors"
              title="Pause simulation"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={sim.play}
              className="p-1.5 rounded border border-tactical-green/30 bg-tactical-green/10 text-tactical-green hover:bg-tactical-green/20 transition-colors"
              title="Start simulation"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={sim.reset}
            className="p-1.5 rounded border border-border text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
            title="Reset simulation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Speed selector */}
        <div className="flex items-center gap-1">
          <Gauge className="h-3 w-3 text-muted-foreground" />
          <div className="flex">
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => sim.setSpeed(s)}
                className={cn(
                  "px-2 py-0.5 font-mono text-[9px] tracking-wider font-bold border-y first:border-l last:border-r first:rounded-l last:rounded-r transition-colors",
                  sim.speed === s
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Simulation Clock */}
        <div className="flex items-center gap-1.5 ml-2">
          <Clock className={cn("h-3 w-3", sim.isRunning ? "text-tactical-green animate-pulse" : "text-muted-foreground")} />
          <span className={cn(
            "font-mono text-[10px] tracking-wider font-bold tabular-nums",
            sim.isRunning ? "text-tactical-green" : "text-foreground"
          )}>
            {formatSimTime(sim.simTime)}
          </span>
        </div>

        {/* Tick counter */}
        <span className="font-mono text-[8px] tracking-widest text-muted-foreground/60">
          T+{sim.tickCount}
        </span>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Combat Log toggle */}
        <button
          onClick={() => setLogOpen(!logOpen)}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded border font-mono text-[9px] tracking-widest font-bold transition-all",
            logOpen
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border text-muted-foreground hover:text-foreground hover:border-primary/30"
          )}
        >
          <Terminal className="h-3 w-3" />
          COMBAT LOG
          {sim.combatLog.length > 0 && (
            <span className="bg-primary/20 text-primary px-1 rounded-full text-[8px]">{sim.combatLog.length}</span>
          )}
          {logOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>

      {/* Combat Log Panel */}
      {logOpen && (
        <div className="border-b border-border bg-black/80 max-h-48 overflow-y-auto">
          {sim.combatLog.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <Terminal className="h-5 w-5 text-muted-foreground/30 mx-auto mb-2" />
              <p className="font-mono text-[9px] text-muted-foreground/50 tracking-widest">AWAITING SIMULATION START</p>
            </div>
          ) : (
            <div className="divide-y divide-border/30">
              {sim.combatLog.map((entry) => {
                const cfg = logTypeConfig[entry.type];
                const Icon = cfg.icon;
                return (
                  <div key={entry.id} className="px-4 py-1 flex items-start gap-2 hover:bg-white/[0.02]">
                    <span className="font-mono text-[8px] text-muted-foreground/50 tracking-wider tabular-nums shrink-0 pt-0.5 w-[110px]">
                      [{formatSimTime(entry.simTime)}]
                    </span>
                    <Icon className={cn("h-3 w-3 shrink-0 mt-0.5", cfg.color)} />
                    <span className={cn("font-mono text-[9px] tracking-wider leading-relaxed", severityColor[entry.severity])}>
                      {entry.message}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
