import { createContext, useContext, useState, useRef, useCallback, useEffect, type ReactNode } from "react";
import { api } from "@/lib/api";
import { aiCommandService } from "@/lib/ai";
import { CriticalDecisionDialog, type CannibalizationDecision } from "@/components/CriticalDecisionDialog";

// ── Types ────────────────────────────────────────────────────────────────────

export type SimSpeed = 1 | 2 | 5 | 10;

export interface CombatLogEntry {
  id: string;
  timestamp: Date;
  simTime: Date;
  type: "incident" | "aircraft" | "fuel" | "resolve" | "system" | "warehouse";
  severity: "info" | "warning" | "critical";
  message: string;
}

interface SimulationState {
  isRunning: boolean;
  speed: SimSpeed;
  simTime: Date;
  startTime: Date;
  combatLog: CombatLogEntry[];
  tickCount: number;
}

interface SimulationContextValue extends SimulationState {
  play: () => void;
  pause: () => void;
  setSpeed: (s: SimSpeed) => void;
  reset: () => void;
  addLogEntry: (entry: Omit<CombatLogEntry, "id" | "timestamp">) => void;
}

// ── Event Templates ──────────────────────────────────────────────────────────

const BASE_IDS = ["hb-1", "hb-2", "sb-1", "sb-2", "rb-1", "rb-2"];
const OPERATIONAL_BASE_IDS = ["hb-1", "hb-2", "sb-1", "sb-2", "rb-1"]; // exclude offline rb-2

const INCIDENT_TEMPLATES = [
  { title: "Engine temperature warning", description: "Engine bay temperature sensors detecting elevated readings on aircraft during post-flight inspection. Requires cooldown period and thermal assessment.", severity: "medium" },
  { title: "Runway FOD detected", description: "Foreign object debris identified on runway section during routine sweep. Operations paused for clearance.", severity: "high" },
  { title: "Communications array interference", description: "Intermittent interference detected on primary communications frequency. Switching to backup channels.", severity: "medium" },
  { title: "Fuel contamination alert", description: "Fuel quality sensors detecting potential contamination in storage tank. Sampling underway.", severity: "critical" },
  { title: "Perimeter breach — sector 7", description: "Motion sensors triggered in perimeter sector 7. Security patrol dispatched for investigation.", severity: "high" },
  { title: "Landing gear indicator fault", description: "Landing gear position indicator showing intermittent false readings during approach checks.", severity: "medium" },
  { title: "Bird strike during takeoff", description: "Bird strike reported on departure. Aircraft returning for inspection. No visible damage from ground.", severity: "high" },
  { title: "Ammunition storage humidity alert", description: "Humidity levels in ammunition storage exceeding acceptable parameters. Dehumidification activated.", severity: "low" },
  { title: "Pilot medical stand-down", description: "Flight crew member reporting symptoms. Grounded pending medical evaluation. Backup pilot on standby.", severity: "low" },
  { title: "Avionics software glitch", description: "Navigation computer showing intermittent reboot cycles. Software diagnostic in progress.", severity: "medium" },
  { title: "Hydraulic pressure drop", description: "Hydraulic system pressure below normal operating range on pre-flight check. Aircraft held for inspection.", severity: "critical" },
  { title: "Unauthorized drone sighting", description: "Unidentified drone detected within airbase restricted airspace. Counter-UAS protocol activated.", severity: "high" },
  { title: "Weather radar malfunction", description: "Base weather radar returning inconsistent data. Manual weather observation activated.", severity: "low" },
  { title: "Structural crack found during inspection", description: "Hairline crack identified in wing root during scheduled inspection. Aircraft grounded for assessment.", severity: "critical" },
  { title: "Ground support equipment failure", description: "Tow tractor hydraulic failure on taxiway. Aircraft movement operations affected.", severity: "medium" },
];

const AIRCRAFT_IDS = [
  "ac-1", "ac-2", "ac-3", "ac-4", "ac-5", "ac-6", "ac-7",
  "ac-8", "ac-9", "ac-10", "ac-11", "ac-12", "ac-13", "ac-14",
];

// ── Helpers ──────────────────────────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let logIdCounter = 0;
function makeLogId(): string {
  return `log-${Date.now()}-${logIdCounter++}`;
}

// ── Context ──────────────────────────────────────────────────────────────────

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulation must be used within SimulationProvider");
  return ctx;
}

export function useSimulationOptional() {
  return useContext(SimulationContext);
}

// ── Provider ─────────────────────────────────────────────────────────────────

const INITIAL_SIM_TIME = new Date("2026-03-08T06:00:00Z");
const TICK_INTERVAL_MS = 1000; // real-world ms per tick
const SIM_MINUTES_PER_TICK = 15; // 1 tick = 15 simulated minutes (at 1x)

// Probability per tick that an event fires (tuned per type)
const EVENT_CHANCE_INCIDENT = 0.12; // ~12% per tick → roughly one every 8 ticks
const EVENT_CHANCE_FUEL_DRAIN = 0.25;
const EVENT_CHANCE_AIRCRAFT_EVENT = 0.08;
const EVENT_CHANCE_RESOLVE = 0.06;
const EVENT_CHANCE_WAREHOUSE = 0.10;

const MAX_LOG_ENTRIES = 200;

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SimulationState>({
    isRunning: false,
    speed: 1,
    simTime: new Date(INITIAL_SIM_TIME),
    startTime: new Date(INITIAL_SIM_TIME),
    combatLog: [],
    tickCount: 0,
  });

  const [decisionOpen, setDecisionOpen] = useState(false);
  const [decisionData, setDecisionData] = useState<CannibalizationDecision | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Log helper ───────────────────────────────────────────────────────────
  const addLogEntry = useCallback((entry: Omit<CombatLogEntry, "id" | "timestamp">) => {
    setState(prev => ({
      ...prev,
      combatLog: [
        { ...entry, id: makeLogId(), timestamp: new Date() },
        ...prev.combatLog,
      ].slice(0, MAX_LOG_ENTRIES),
    }));
  }, []);

  // ── Tick function ────────────────────────────────────────────────────────
  const tick = useCallback(async () => {
    const s = stateRef.current;
    if (!s.isRunning) return;

    const minutesAdvance = SIM_MINUTES_PER_TICK * s.speed;
    const newSimTime = new Date(s.simTime.getTime() + minutesAdvance * 60 * 1000);

    setState(prev => ({
      ...prev,
      simTime: newSimTime,
      tickCount: prev.tickCount + 1,
    }));

    // ── Generate random events ─────────────────────────────────────────

    // 0) Cannibalization Analysis on T+0
    if (s.tickCount === 0 && !decisionOpen) {
      try {
        const fleet = await api.getAircraft();
        const analysis = await aiCommandService.analyzeCannibalization(fleet);
        
        if (analysis && analysis.donorAircraft) {
          setDecisionData(analysis);
          setDecisionOpen(true);
          
          // Pause simulation while decision is pending
          setState(prev => ({ ...prev, isRunning: false }));
          
          addLogEntry({
            simTime: newSimTime,
            type: "system",
            severity: "critical",
            message: "AI ANALYSIS COMPLETE — Cannibalization advisory pending commander approval",
          });

          await api.createNotification({
            type: "system",
            title: "CRITICAL DECISION PENDING",
            message: "Cannibalization advisory requires commander review.",
          });
          
          return; // Stop further tick processing
        }
      } catch (e) {
        console.error("Cannibalization analysis failed", e);
      }
    }

    // 1) New incident
    if (Math.random() < EVENT_CHANCE_INCIDENT) {
      const template = pick(INCIDENT_TEMPLATES);
      const baseId = pick(OPERATIONAL_BASE_IDS);
      try {
        const inc = await api.createIncident({
          baseId,
          title: template.title,
          description: template.description,
          severity: template.severity,
        });
        addLogEntry({
          simTime: newSimTime,
          type: "incident",
          severity: template.severity === "critical" ? "critical" : template.severity === "high" ? "warning" : "info",
          message: `New ${template.severity.toUpperCase()} incident at ${baseId}: ${template.title}`,
        });
      } catch (e) {
        // silent
      }
    }

    // 2) Fuel drain at a random base
    if (Math.random() < EVENT_CHANCE_FUEL_DRAIN) {
      const baseId = pick(OPERATIONAL_BASE_IDS);
      const drain = randInt(1, 4);
      try {
        // Fetch current fuel level first
        const bases = await api.getAirbases();
        const base = bases.find((b: any) => b.id === baseId);
        if (base && base.fuelLevel > 0) {
          const newLevel = Math.max(0, base.fuelLevel - drain);
          await api.updateAirbase(baseId, { fuelLevel: newLevel });
          if (newLevel < 30) {
            addLogEntry({
              simTime: newSimTime,
              type: "fuel",
              severity: newLevel < 15 ? "critical" : "warning",
              message: `Fuel level at ${base.name} dropped to ${newLevel}%${newLevel < 15 ? " — CRITICAL" : ""}`,
            });
          }
        }
      } catch (e) {
        // silent
      }
    }

    // 3) Aircraft status change (operational → maintenance or vice versa)
    if (Math.random() < EVENT_CHANCE_AIRCRAFT_EVENT) {
      const acId = pick(AIRCRAFT_IDS);
      try {
        const allAc = await api.getAircraft();
        const ac = allAc.find((a: any) => a.id === acId);
        if (ac) {
          if (ac.status === "operational") {
            // Small chance to go into maintenance
            await api.updateAircraft(acId, { status: "maintenance" });
            addLogEntry({
              simTime: newSimTime,
              type: "aircraft",
              severity: "warning",
              message: `${ac.designation} (${ac.type}) entered MAINTENANCE — unscheduled inspection`,
            });
          } else if (ac.status === "maintenance") {
            // Chance to return to operational
            await api.updateAircraft(acId, { status: "operational", maintenanceEta: null });
            addLogEntry({
              simTime: newSimTime,
              type: "aircraft",
              severity: "info",
              message: `${ac.designation} (${ac.type}) returned to OPERATIONAL status`,
            });
          }
        }
      } catch (e) {
        // silent
      }
    }

    // 4) Resolve a random active incident
    if (Math.random() < EVENT_CHANCE_RESOLVE) {
      try {
        const incidents = await api.getIncidents();
        const active = incidents.filter((i: any) => !i.resolved);
        if (active.length > 0) {
          const target: any = pick(active);
          await api.resolveIncident(target.id);
          addLogEntry({
            simTime: newSimTime,
            type: "resolve" as const,
            severity: "info" as const,
            message: `Incident resolved: ${target.title}`,
          });
        }
      } catch (e) {
        // silent
      }
    }

    // 5) Warehouse stock change
    if (Math.random() < EVENT_CHANCE_WAREHOUSE) {
      try {
        const items = await api.getWarehouse();
        if (items.length > 0) {
          const item: any = pick(items);
          const change = randInt(-5, 3);
          const newStock = Math.max(0, Math.min(item.maxStock, item.currentStock + change));
          if (newStock !== item.currentStock) {
            await api.updateWarehouseItem(item.id, { currentStock: newStock });
            if (change < 0 && newStock < item.maxStock * 0.2) {
              addLogEntry({
                simTime: newSimTime,
                type: "warehouse" as const,
                severity: "warning" as const,
                message: `${item.name} stock low at ${item.baseId}: ${newStock}/${item.maxStock} ${item.unit}`,
              });
            }
          }
        }
      } catch (e) {
        // silent
      }
    }
  }, [addLogEntry]);

  // ── Interval management ──────────────────────────────────────────────────
  useEffect(() => {
    if (state.isRunning) {
      intervalRef.current = setInterval(tick, TICK_INTERVAL_MS);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.isRunning, tick]);

  // ── Controls ─────────────────────────────────────────────────────────────
  const play = useCallback(() => {
    setState(prev => {
      const entry: CombatLogEntry = {
        id: makeLogId(),
        timestamp: new Date(),
        simTime: prev.simTime,
        type: "system",
        severity: "info",
        message: prev.tickCount === 0 ? "SIMULATION ENGINE STARTED — All systems nominal" : "SIMULATION RESUMED",
      };
      return {
        ...prev,
        isRunning: true,
        combatLog: [entry, ...prev.combatLog].slice(0, MAX_LOG_ENTRIES),
      };
    });
  }, []);

  const pause = useCallback(() => {
    setState(prev => {
      const entry: CombatLogEntry = {
        id: makeLogId(),
        timestamp: new Date(),
        simTime: prev.simTime,
        type: "system",
        severity: "info",
        message: "SIMULATION PAUSED",
      };
      return {
        ...prev,
        isRunning: false,
        combatLog: [entry, ...prev.combatLog].slice(0, MAX_LOG_ENTRIES),
      };
    });
  }, []);

  const setSpeed = useCallback((speed: SimSpeed) => {
    setState(prev => {
      const entry: CombatLogEntry = {
        id: makeLogId(),
        timestamp: new Date(),
        simTime: prev.simTime,
        type: "system",
        severity: "info",
        message: `Simulation speed set to ${speed}x`,
      };
      return {
        ...prev,
        speed,
        combatLog: [entry, ...prev.combatLog].slice(0, MAX_LOG_ENTRIES),
      };
    });
  }, []);

  const reset = useCallback(async () => {
    // Pause first
    setState(prev => ({ ...prev, isRunning: false }));
    if (intervalRef.current) clearInterval(intervalRef.current);

    try {
      await api.resetSimulation();
    } catch (e) {
      // silent — reset may not be available
    }

    const resetEntry: CombatLogEntry = {
      id: makeLogId(),
      timestamp: new Date(),
      simTime: INITIAL_SIM_TIME,
      type: "system",
      severity: "info",
      message: "SIMULATION RESET — Database restored to initial state",
    };
    setState({
      isRunning: false,
      speed: 1,
      simTime: new Date(INITIAL_SIM_TIME),
      startTime: new Date(INITIAL_SIM_TIME),
      combatLog: [resetEntry],
      tickCount: 0,
    });
  }, []);

  const handleApproveDecision = async () => {
    setDecisionOpen(false);
    if (!decisionData) return;

    try {
      const now = stateRef.current.simTime;
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Create maintenance schedule events for recipients
      for (const rec of decisionData.recipients) {
        // Find recipient's current base
        const allAc = await api.getAircraft();
        const recAc = allAc.find((a: any) => a.id === rec.id);
        const donorAc = allAc.find((a: any) => a.id === decisionData.donorAircraft.id);

        if (recAc) {
          await api.createScheduleEvent({
            baseId: recAc.currentBaseId,
            aircraftId: rec.id,
            title: `Part Transfer: ${rec.componentsNeeded.join(", ")}`,
            type: "maintenance",
            startTime: now,
            endTime: tomorrow,
            description: `Receiving scavenged parts from ${decisionData.donorAircraft.designation}. Reference: AI Cannibalization Advisory.`,
            location: "Maintenance Hangar",
          });

          // If donor is at a different base, schedule donor transfer or part delivery
          if (donorAc && donorAc.currentBaseId !== recAc.currentBaseId) {
             await api.createScheduleEvent({
               baseId: recAc.currentBaseId,
               title: "Scavenged Parts Delivery",
               type: "delivery",
               startTime: now,
               endTime: new Date(now.getTime() + 4 * 60 * 60 * 1000), // 4 hours from now
               description: `Expedited transport of ${rec.componentsNeeded.join(", ")} from ${donorAc.currentBaseId}.`,
             });
          }
        }
      }

      await api.createNotification({
        type: "system",
        title: "CANNIBALIZATION APPROVED",
        message: `Maintenance plan created for ${decisionData.recipients.length} aircraft.`,
      });

      addLogEntry({
        simTime: stateRef.current.simTime,
        type: "system",
        severity: "info",
        message: "CANNIBALIZATION APPROVED — Scheduling part transfers...",
      });

      play(); // Resume simulation
    } catch (e) {
      console.error("Failed to process approval", e);
    }
  };

  const handleDenyDecision = async () => {
    setDecisionOpen(false);
    
    await api.createNotification({
      type: "system",
      title: "ADVISORY DENIED",
      message: "Commander rejected cannibalization advisory. No action taken.",
    });

    addLogEntry({
      simTime: stateRef.current.simTime,
      type: "system",
      severity: "warning",
      message: "CANNIBALIZATION DENIED — No action taken. Expected degraded readiness.",
    });

    play(); // Resume simulation
  };

  return (
    <SimulationContext.Provider
      value={{
        ...state,
        play,
        pause,
        setSpeed,
        reset,
        addLogEntry,
      }}
    >
      {children}
      <CriticalDecisionDialog
        open={decisionOpen}
        decision={decisionData}
        onApprove={handleApproveDecision}
        onDeny={handleDenyDecision}
      />
    </SimulationContext.Provider>
  );
}
