import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { baseLevelLabel } from "@/data/mockData";
import { cn } from "@/lib/utils";
import {
  Calendar, Plane, Wrench, Truck, Target, Clock, Brain, ShieldAlert,
  Activity, CheckCircle2, AlertTriangle, XCircle, RefreshCw, Filter,
  MapPin, Hash, Fuel, Settings, Cog, Shield, FlaskConical, Zap, Eye, Wind
} from "lucide-react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { API, api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";
import { useSimulation } from "@/context/SimulationContext"; // FIX: Added missing import
import { aiCommandService } from "@/lib/ai";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// --- Types ---
interface ScheduleEvent {
  id: string;
  type: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location?: string;
  flightNumber?: string;
}

interface Base {
  id: string;
  name: string;
  level: string;
  schedule?: ScheduleEvent[];
}

interface AiBriefing {
  readinessState: 'optimal' | 'vulnerable' | 'strained' | string;
  commanderSummary: string;
  criticalAlerts?: string[];
  recommendedPostures?: string[];
}

// --- SAAB maintenance subtype detection ---
// Keyword-based classification from event title/description
const MAINTENANCE_SUBTYPES = {
  refuel: {
    label: "REFUELING",
    keywords: ["refuel", "fuel", "jp-8", "tanker", "เติมน้ำมัน"],
    color: "#f59e0b",
    bg: "bg-amber-500",
    border: "border-amber-500",
    text: "text-amber-400",
    icon: Fuel,
  },
  engine: {
    label: "ENGINE OVERHAUL",
    keywords: ["engine", "overhaul", "turbofan", "rm12", "thrust", "เครื่องยนต์"],
    color: "#ef4444",
    bg: "bg-red-500",
    border: "border-red-500",
    text: "text-red-400",
    icon: Cog,
  },
  avionics: {
    label: "AVIONICS / EW",
    keywords: ["avionics", "radar", "ew", "ps-05", "electronic", "sensor", "โรดาร์"],
    color: "#8b5cf6",
    bg: "bg-violet-500",
    border: "border-violet-500",
    text: "text-violet-400",
    icon: Eye,
  },
  weapon: {
    label: "WEAPON SYSTEMS",
    keywords: ["weapon", "cannon", "missile", "rb", "gun", "bk", "armament", "oerlikon"],
    color: "#dc2626",
    bg: "bg-rose-600",
    border: "border-rose-600",
    text: "text-rose-400",
    icon: Shield,
  },
  structural: {
    label: "STRUCTURAL / AIRFRAME",
    keywords: ["structural", "airframe", "fuselage", "wing", "landing gear", "wheel", "tire", "brake", "ล้อ", "ซ่อมโครงสร้าง"],
    color: "#06b6d4",
    bg: "bg-cyan-500",
    border: "border-cyan-500",
    text: "text-cyan-400",
    icon: Settings,
  },
  hydraulic: {
    label: "HYDRAULICS / PNEUMATICS",
    keywords: ["hydraulic", "pneumatic", "actuator", "valve", "pressure"],
    color: "#3b82f6",
    bg: "bg-blue-500",
    border: "border-blue-500",
    text: "text-blue-400",
    icon: Wind,
  },
  electrical: {
    label: "ELECTRICAL / POWER",
    keywords: ["electrical", "power", "battery", "generator", "wiring", "apu"],
    color: "#eab308",
    bg: "bg-yellow-500",
    border: "border-yellow-500",
    text: "text-yellow-400",
    icon: Zap,
  },
  inspection: {
    label: "PERIODIC INSPECTION",
    keywords: ["inspection", "phase", "check", "100h", "200h", "annual", "routine", "scheduled"],
    color: "#10b981",
    bg: "bg-emerald-500",
    border: "border-emerald-500",
    text: "text-emerald-400",
    icon: FlaskConical,
  },
  general: {
    label: "GENERAL MAINTENANCE",
    keywords: [],
    color: "#6b7280",
    bg: "bg-gray-500",
    border: "border-gray-500",
    text: "text-gray-400",
    icon: Wrench,
  },
} as const;

type MaintSubtype = keyof typeof MAINTENANCE_SUBTYPES;

function detectMaintSubtype(event: ScheduleEvent): MaintSubtype {
  const haystack = `${event.title} ${event.description}`.toLowerCase();
  for (const [key, cfg] of Object.entries(MAINTENANCE_SUBTYPES)) {
    if (key === "general") continue;
    if (cfg.keywords.some((kw) => haystack.includes(kw))) {
      return key as MaintSubtype;
    }
  }
  return "general";
}

// --- Event type config for list view ---
const eventTypeConfig: Record<string, { icon: React.ComponentType<{ className?: string }>, color: string, border: string, bg: string, label: string }> = {
  arrival: { icon: Plane, color: "text-tactical-green", border: "border-tactical-green/30", bg: "bg-tactical-green/10", label: "ARRIVAL" },
  departure: { icon: Plane, color: "text-tactical-amber", border: "border-tactical-amber/30", bg: "bg-tactical-amber/10", label: "DEPARTURE" },
  maintenance: { icon: Wrench, color: "text-tactical-blue", border: "border-tactical-blue/30", bg: "bg-tactical-blue/10", label: "MAINTENANCE" },
  delivery: { icon: Truck, color: "text-muted-foreground", border: "border-border", bg: "bg-secondary", label: "DELIVERY" },
  exercise: { icon: Target, color: "text-tactical-red", border: "border-tactical-red/30", bg: "bg-tactical-red/10", label: "EXERCISE" },
};

// --- Helper Formatting ---
const formatDuration = (start: Date, end: Date) => {
  const diffMs = end.getTime() - start.getTime();
  const diffMins = Math.round(diffMs / 60000);
  const hours = Math.floor(diffMins / 60);
  const minutes = diffMins % 60;
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
};

// Hours shown in timetable (00 to 24)
const TIMETABLE_HOURS = 24;

export default function LocalSchedule() {
  const { id } = useParams<{ id: string }>();
  const sim = useSimulation(); // Hook #2 (Simulation Context)
  
  const [base, setBase] = useState<Base | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"list" | "maintenance">("list");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [aiBriefing, setAiBriefing] = useState<AiBriefing | null>(null);
  const [briefingLoading, setBriefingLoading] = useState(true);
  const [briefingError, setBriefingError] = useState(false);

  const refetchData = useCallback(() => {
    if (id) {
      api.getAirbaseById(id).then(data => {
        setBase(data || null);
        setLoading(false);
      });
    }
  }, [id]);

  useEffect(() => { refetchData(); }, [refetchData]);
  useSimRefresh(refetchData);

  const triggerAiBriefing = useCallback((scheduleData: ScheduleEvent[], baseName: string) => {
    setBriefingLoading(true);
    setBriefingError(false);
    const sortedEvents = [...scheduleData].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    aiCommandService.summarizeSchedule(baseName, sortedEvents)
      .then(brief => { setAiBriefing(brief as AiBriefing); })
      .catch(() => { setBriefingError(true); })
      .finally(() => { setBriefingLoading(false); });
  }, []);

  useEffect(() => {
    if (base && base.schedule && base.name && !aiBriefing && !briefingError && !briefingLoading) {
      triggerAiBriefing(base.schedule, base.name);
    }
  }, [base?.id, base?.schedule, triggerAiBriefing, aiBriefing, briefingError, briefingLoading, base?.name]);

  useEffect(() => {
    if (base && base.schedule) { triggerAiBriefing(base.schedule, base.name); }
  }, [base?.id]);

  // Hook #18: activeSubtypes (Must be before any EARLY RETURNS)
  const rawEventsSafe = base?.schedule || [];
  const maintEventsSafe = rawEventsSafe.filter(e => e.type === "maintenance");
  const activeSubtypes = useMemo(() => {
    const seen = new Set<MaintSubtype>();
    maintEventsSafe.forEach(e => seen.add(detectMaintSubtype(e)));
    return Array.from(seen);
  }, [maintEventsSafe.map(e => `${e.id}-${e.title}`).join('|')]);

  const handleManualRefresh = () => {
    if (base && base.schedule) { triggerAiBriefing(base.schedule, base.name); }
  };

  const navItems = [
    { label: "Overview", path: `/base/${id}` },
    { label: "Aircraft", path: `/base/${id}/aircraft` },
    { label: "Schedule", path: `/base/${id}/schedule` },
    { label: "Warehouse", path: `/base/${id}/warehouse` },
    { label: "Emergency", path: `/base/${id}/emergency` },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background tactical-grid">
        <Navbar title="LOADING..." subtitle="OPERATIONS TEMPO" items={navItems} />
        <div className="flex-1 p-6 md:p-8 space-y-6 max-w-6xl mx-auto w-full">
          <div className="flex items-center gap-3 mb-6">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 rounded-xl border border-border/50 bg-card/30 p-6 flex flex-col gap-4">
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div className="lg:col-span-2 space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="rounded-lg border border-border/50 p-4 bg-card/10 flex gap-4">
                  <Skeleton className="h-12 w-24 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!base) return null;

  const rawEvents = base.schedule || [];

  // ---------- Use Simulation Time for "Today" ----------
  const todaySim = new Date(sim.simTime);
  todaySim.setHours(0, 0, 0, 0);

  // ---------- List-view filter ----------
  const filteredEvents = rawEvents.filter(event => {
    if (typeFilter !== "all" && event.type !== typeFilter) return false;
    if (dateFilter !== "all") {
      const eventDate = new Date(event.startTime);
      const eventDateReset = new Date(eventDate); eventDateReset.setHours(0, 0, 0, 0);
      if (dateFilter === "today" && eventDateReset.getTime() !== todaySim.getTime()) return false;
      if (dateFilter === "upcoming" && eventDateReset.getTime() < todaySim.getTime()) return false;
      if (dateFilter === "past" && eventDateReset.getTime() >= todaySim.getTime()) return false;
    }
    return true;
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  // ---------- Timetable: 5-day window centered on Sim Time ----------
  const daysToShow = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(todaySim); d.setDate(todaySim.getDate() + i - 1); return d;
  });

  const maintEvents = rawEvents.filter(e => e.type === "maintenance");

  const dayLabel = (idx: number) =>
    idx === 0 ? "YESTERDAY" : idx === 1 ? "TODAY" : idx === 2 ? "TOMORROW" : `D+${idx - 1}`;

  // AI readiness
  const getReadinessConfig = (state?: string) => {
    switch (state?.toLowerCase()) {
      case "optimal": return { color: "text-tactical-green", icon: CheckCircle2, border: "border-tactical-green/30", bg: "bg-tactical-green/10" };
      case "vulnerable": return { color: "text-tactical-red", icon: XCircle, border: "border-tactical-red/30", bg: "bg-tactical-red/10" };
      default: return { color: "text-tactical-amber", icon: AlertTriangle, border: "border-tactical-amber/30", bg: "bg-tactical-amber/10" };
    }
  };

  const rConfig = aiBriefing ? getReadinessConfig(aiBriefing.readinessState) : { color: "text-muted-foreground", icon: Activity, border: "border-border", bg: "bg-secondary" };
  const ReadinessIcon = rConfig.icon;

  // ==================== RENDER ====================
  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar
        title={base.name}
        subtitle={(baseLevelLabel as Record<string, string>)[base.level] || base.level}
        items={navItems}
      />

      <div className="flex-1 p-6 md:p-8 space-y-6 max-w-6xl mx-auto w-full">

        {/* ---- Header Row (title + tabs + filters) ---- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-mono font-bold tracking-tight text-foreground uppercase">Operations Tempo</h1>
              <p className="font-mono text-sm text-muted-foreground">COMMANDER'S TACTICAL SCHEDULE OVERVIEW</p>
            </div>
          </div>

          {/* TABS + FILTERS in one row */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Tabs */}
            <div className="flex items-center border border-border/50 rounded-lg overflow-hidden bg-card/30">
              <button
                onClick={() => setActiveTab("list")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold tracking-wider transition-all",
                  activeTab === "list"
                    ? "bg-primary/20 text-primary border-r border-primary/30"
                    : "text-muted-foreground hover:text-foreground border-r border-border/30"
                )}
              >
                <Clock className="h-3 w-3" /> EVENT MANIFEST
              </button>
              <button
                onClick={() => setActiveTab("maintenance")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold tracking-wider transition-all",
                  activeTab === "maintenance"
                    ? "bg-tactical-blue/20 text-tactical-blue"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Wrench className="h-3 w-3" /> MAINTENANCE
              </button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[140px] h-8 bg-card/50 border-border/50 font-mono text-xs">
                  <SelectValue placeholder="Event Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ALL TYPES</SelectItem>
                  <SelectItem value="arrival">ARRIVAL</SelectItem>
                  <SelectItem value="departure">DEPARTURE</SelectItem>
                  <SelectItem value="maintenance">MAINTENANCE</SelectItem>
                  <SelectItem value="exercise">EXERCISE</SelectItem>
                  <SelectItem value="delivery">DELIVERY</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[140px] h-8 bg-card/50 border-border/50 font-mono text-xs">
                  <SelectValue placeholder="Timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ALL TIME</SelectItem>
                  <SelectItem value="today">TODAY</SelectItem>
                  <SelectItem value="upcoming">UPCOMING</SelectItem>
                  <SelectItem value="past">PAST</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* ---- Main content grid ---- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ---- Left: AI Briefing ---- */}
          <div className="flex flex-col space-y-6 lg:col-span-1">
            <div className="rounded-xl border border-border/50 bg-card/50 p-6 backdrop-blur-sm shadow-sm relative overflow-hidden flex-1 group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10" />
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Brain className={cn("h-5 w-5 text-primary", briefingLoading ? "animate-pulse" : "")} />
                  <h3 className="font-mono text-sm font-bold tracking-widest text-foreground uppercase">AI Assessment</h3>
                </div>
                <Button
                  variant="ghost" size="icon"
                  onClick={handleManualRefresh}
                  disabled={briefingLoading || rawEvents.length === 0}
                  className="h-6 w-6 rounded-full hover:bg-primary/20 opacity-50 group-hover:opacity-100 transition-opacity"
                  title="Refresh Assessment"
                >
                  <RefreshCw className={cn("h-3 w-3 text-primary", briefingLoading ? "animate-spin" : "")} />
                </Button>
              </div>

              {briefingLoading ? (
                <div className="space-y-4 py-8 flex flex-col items-center justify-center text-center">
                  <Brain className="h-8 w-8 text-primary/50 animate-bounce mb-2" />
                  <p className="font-mono text-xs text-muted-foreground tracking-widest animate-pulse">ANALYZING TEMPO DATA...</p>
                </div>
              ) : briefingError ? (
                <div className="space-y-4 py-8 flex flex-col items-center justify-center text-center">
                  <AlertTriangle className="h-8 w-8 text-tactical-amber/50 mb-2" />
                  <p className="font-mono text-xs text-tactical-amber tracking-widest mb-4">SYSTEM LINK DISRUPTED</p>
                  <Button variant="outline" size="sm" onClick={handleManualRefresh} className="font-mono text-xs">RETRY ASSESSMENT</Button>
                </div>
              ) : aiBriefing ? (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <div className={cn("flex flex-col p-4 rounded-lg border", rConfig.border, rConfig.bg)}>
                    <span className="font-mono text-[10px] uppercase text-muted-foreground mb-1">Estimated Readiness Posture</span>
                    <div className="flex items-center gap-2">
                      <ReadinessIcon className={cn("h-5 w-5", rConfig.color)} />
                      <span className={cn("font-mono text-lg font-bold tracking-wider", rConfig.color)}>{aiBriefing.readinessState?.toUpperCase() || 'UNKNOWN'}</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-mono text-xs font-bold text-foreground mb-2 flex items-center gap-2">
                      <span className="w-1 h-3 bg-primary block" /> TACTICAL SUMMARY
                    </h4>
                    <p className="text-sm font-mono text-muted-foreground leading-relaxed">{aiBriefing.commanderSummary}</p>
                  </div>
                  {aiBriefing.criticalAlerts && aiBriefing.criticalAlerts.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-mono text-[10px] tracking-widest uppercase text-tactical-amber flex items-center gap-1">
                        <ShieldAlert className="h-3 w-3" /> Potential Bottlenecks
                      </h4>
                      <ul className="space-y-2">
                        {aiBriefing.criticalAlerts.map((alert, idx) => (
                          <li key={idx} className="flex gap-2 text-xs font-mono items-start">
                            <span className="text-tactical-amber mt-[2px]">{">"}</span>
                            <span className="text-muted-foreground">{alert}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {aiBriefing.recommendedPostures && aiBriefing.recommendedPostures.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-border/50">
                      <h4 className="font-mono text-[10px] tracking-widest uppercase text-tactical-green flex items-center gap-1">
                        <Activity className="h-3 w-3" /> Recommended Posture
                      </h4>
                      <ul className="space-y-2">
                        {aiBriefing.recommendedPostures.map((posture, idx) => (
                          <li key={idx} className="flex gap-2 text-xs font-mono items-start">
                            <span className="text-primary mt-[2px]">-</span>
                            <span className="text-muted-foreground">{posture}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <p className="font-mono text-xs text-muted-foreground mb-4">ASSESSMENT UNAVAILABLE</p>
                  {rawEvents.length > 0 && (
                    <Button variant="outline" size="sm" onClick={handleManualRefresh} className="font-mono text-xs">GENERATE ASSESSMENT</Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ---- Right: List OR Timetable ---- */}
          <div className="lg:col-span-2">
            {activeTab === "list" ? (
              // ======== EVENT MANIFEST (list) ========
              <div className="rounded-xl border border-border/50 bg-card/30 p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-mono text-sm font-bold tracking-widest text-foreground uppercase flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" /> Event Manifest
                  </h3>
                  <span className="font-mono text-xs text-muted-foreground">
                    SHOWING {filteredEvents.length} OF {rawEvents.length}
                  </span>
                </div>

                {filteredEvents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 border border-dashed border-border rounded-lg bg-card/20">
                    <Calendar className="h-8 w-8 text-muted-foreground/30 mb-3" />
                    <p className="font-mono text-sm text-muted-foreground tracking-widest">
                      {rawEvents.length === 0 ? "NO SCHEDULED EVENTS KNOWN" : "NO EVENTS MATCHING FILTERS"}
                    </p>
                    {rawEvents.length > 0 && (
                      <Button variant="link" size="sm" onClick={() => { setTypeFilter("all"); setDateFilter("all"); }} className="mt-2 font-mono text-xs text-primary">
                        CLEAR FILTERS
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="relative pl-6">
                    <div className="absolute left-[11px] top-6 bottom-6 w-px bg-border/50" />
                    <div className="space-y-6">
                      {filteredEvents.map((event, index) => {
                        const cfg = eventTypeConfig[event.type] || { icon: Activity, color: "text-muted-foreground", border: "border-border", bg: "bg-secondary", label: event.type.toUpperCase() };
                        const Icon = cfg.icon;
                        const start = new Date(event.startTime);
                        const end = new Date(event.endTime);
                        return (
                          <div key={event.id} className="relative group animate-in slide-in-from-right-4 duration-500" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}>
                            <div className={cn("absolute -left-[30px] top-4 z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border shadow-sm transition-transform group-hover:scale-110", cfg.border, cfg.bg)}>
                              <div className={cn("h-1.5 w-1.5 rounded-full", cfg.color.replace('text-', 'bg-'))} />
                            </div>
                            <div className="flex flex-col md:flex-row gap-4 lg:gap-6 rounded-lg border border-border/50 bg-card/50 p-4 hover:border-border transition-colors">
                              <div className="md:w-32 shrink-0">
                                <div className="flex flex-col">
                                  <span className={cn("font-mono text-xs font-bold tracking-widest", cfg.color)}>{cfg.label}</span>
                                  <span className="font-mono text-lg font-medium text-foreground">
                                    {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                                  </span>
                                  <span className="font-mono text-[10px] text-muted-foreground mt-1">{start.toLocaleDateString()}</span>
                                </div>
                              </div>
                              <div className="flex-1 flex flex-col justify-center">
                                <h4 className="font-mono text-sm font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{event.title}</h4>
                                <p className="font-mono text-xs text-muted-foreground mb-3 max-w-xl">{event.description}</p>
                                <div className="flex flex-wrap items-center gap-3">
                                  {!!event.flightNumber && (
                                    <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/30 font-bold">
                                      <Hash className="h-3 w-3" />{event.flightNumber}
                                    </span>
                                  )}
                                  {!!event.location && (
                                    <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-tactical-amber/10 text-tactical-amber border border-tactical-amber/30">
                                      <MapPin className="h-3 w-3" />{event.location}
                                    </span>
                                  )}
                                  <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border/50">
                                    <Clock className="h-3 w-3" /> Duration: {formatDuration(start, end)}
                                  </span>
                                  <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border/50">
                                    <Icon className="h-3 w-3" />{cfg.label}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // ======== MAINTENANCE TIMETABLE ========
              <div className="rounded-xl border border-tactical-blue/30 bg-card/30 p-6 backdrop-blur-sm space-y-4 animate-in fade-in duration-500">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-sm font-bold tracking-widest text-tactical-blue uppercase flex items-center gap-2">
                    <Wrench className="h-4 w-4" /> MAINTENANCE TIMETABLE
                  </h3>
                  <span className="font-mono text-xs text-muted-foreground">
                    {maintEvents.length} MAINTENANCE OPS · D-1 → D+3
                  </span>
                </div>

                {/* Legend */}
                {activeSubtypes.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 rounded-lg bg-black/20 border border-border/20">
                    {activeSubtypes.map(key => {
                      const s = MAINTENANCE_SUBTYPES[key];
                      const Icon = s.icon;
                      return (
                        <div key={key} className={cn("flex items-center gap-1.5 px-2 py-1 rounded border text-[10px] font-mono font-bold", s.text, s.border, s.bg + "/20")}>
                          <Icon className="h-2.5 w-2.5" />
                          {s.label}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Time axis header */}
                <div className="flex">
                  {/* Row label column */}
                  <div className="w-24 shrink-0" />
                  {/* Hour labels */}
                  <div className="flex-1 relative">
                    <div className="flex">
                      {[0, 4, 8, 12, 16, 20, 24].map(h => (
                        <div key={h} className="flex-1 text-center">
                          <span className="font-mono text-[9px] text-muted-foreground/50">
                            {String(h).padStart(2, "0")}:00
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Day rows */}
                <div className="space-y-2">
                  {daysToShow.map((dayDate, dayIdx) => {
                    const todayStr = todaySim.toISOString().split("T")[0];
                    const dayStr = dayDate.toISOString().split("T")[0];
                    const isToday = dayStr === todayStr;

                    const dayMaintEvents = maintEvents.filter(e => {
                      const eDate = new Date(e.startTime);
                      // Include event if its range overlaps this day
                      const eEnd = new Date(e.endTime);
                      const dayStart = new Date(dayDate);
                      const dayEnd = new Date(dayDate); dayEnd.setDate(dayEnd.getDate() + 1);
                      return eDate < dayEnd && eEnd >= dayStart;
                    });

                    return (
                      <div key={dayStr} className={cn("flex rounded-lg border overflow-hidden", isToday ? "border-tactical-blue/40" : "border-border/20")}>
                        {/* Day label */}
                        <div className={cn("w-24 shrink-0 flex flex-col items-center justify-center py-3 px-2 border-r", isToday ? "bg-tactical-blue/10 border-tactical-blue/20" : "bg-card/20 border-border/10")}>
                          <span className={cn("font-mono text-[9px] font-bold tracking-widest", isToday ? "text-tactical-blue" : "text-muted-foreground")}>
                            {dayLabel(dayIdx)}
                          </span>
                          <span className="font-mono text-[8px] text-muted-foreground/50 mt-0.5">
                            {dayDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}
                          </span>
                          <span className={cn("font-mono text-[8px] mt-1 font-bold", isToday ? "text-tactical-blue/70" : "text-muted-foreground/30")}>
                            {dayMaintEvents.length} OPS
                          </span>
                        </div>

                        {/* Gantt area */}
                        <div className={cn("flex-1 relative min-h-[56px]", isToday ? "bg-tactical-blue/5" : "bg-black/10")}>
                          {/* Hour grid lines */}
                          <div className="absolute inset-0 flex pointer-events-none">
                            {Array.from({ length: TIMETABLE_HOURS + 1 }, (_, h) => (
                              <div
                                key={h}
                                className="absolute top-0 bottom-0 border-l border-white/5"
                                style={{ left: `${(h / TIMETABLE_HOURS) * 100}%` }}
                              />
                            ))}
                            {/* Current time indicator (only on today row) */}
                            {isToday && (() => {
                              const now = sim.simTime;
                              const pct = (now.getHours() + now.getMinutes() / 60) / TIMETABLE_HOURS * 100;
                              return (
                                <div className="absolute top-0 bottom-0 w-px bg-primary/60 z-10" style={{ left: `${pct}%` }}>
                                  <div className="absolute -top-0.5 -left-1 w-2 h-2 bg-primary rounded-full" />
                                </div>
                              );
                            })()}
                          </div>

                          {/* Event bars - stacked vertically within each row */}
                          <div className="relative px-0 py-1 flex flex-col gap-1 min-h-[56px]">
                            {dayMaintEvents.length === 0 ? (
                              <div className="flex h-full min-h-[48px] items-center justify-center">
                                <span className="font-mono text-[9px] text-muted-foreground/20 italic tracking-widest">NO MAINTENANCE OPS</span>
                              </div>
                            ) : (
                              dayMaintEvents.map(event => {
                                const subtype = detectMaintSubtype(event);
                                const s = MAINTENANCE_SUBTYPES[subtype];
                                const Icon = s.icon;

                                const evStart = new Date(event.startTime);
                                const evEnd = new Date(event.endTime);

                                // Clamp to this day's 00:00 – 24:00
                                const dayStartMs = dayDate.getTime();
                                const dayEndMs = dayDate.getTime() + 24 * 3600 * 1000;
                                const clampedStart = Math.max(evStart.getTime(), dayStartMs);
                                const clampedEnd = Math.min(evEnd.getTime(), dayEndMs);

                                const leftPct = ((clampedStart - dayStartMs) / (dayEndMs - dayStartMs)) * 100;
                                const widthPct = Math.max(((clampedEnd - clampedStart) / (dayEndMs - dayStartMs)) * 100, 2); // min 2%

                                return (
                                  <div key={event.id} className="relative h-6" title={`${event.title}\n${evStart.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })} – ${evEnd.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}\n${s.label}\n${event.location || ""}`}>
                                    <div
                                      className={cn(
                                        "absolute top-0.5 h-5 rounded border flex items-center gap-1 px-2 overflow-hidden transition-all hover:opacity-90 cursor-default group/bar",
                                        s.border
                                      )}
                                      style={{
                                        left: `${leftPct}%`,
                                        width: `${widthPct}%`,
                                        backgroundColor: s.color + "33",
                                        borderColor: s.color + "99",
                                      }}
                                    >
                                      <Icon className="h-2.5 w-2.5 shrink-0" style={{ color: s.color }} />
                                      <span
                                        className="font-mono text-[9px] font-bold truncate whitespace-nowrap"
                                        style={{ color: s.color }}
                                      >
                                        {event.title}
                                        {event.location ? ` @ ${event.location}` : ""}
                                      </span>
                                      {/* Tooltip on hover (additional detail) */}
                                      <span className="absolute left-0 -top-6 hidden group-hover/bar:flex items-center gap-1 bg-card border border-border rounded px-2 py-0.5 font-mono text-[9px] text-foreground whitespace-nowrap z-20 shadow-lg pointer-events-none">
                                        {s.label} · {evStart.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}–{evEnd.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Empty state */}
                {maintEvents.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 border border-dashed border-tactical-blue/20 rounded-lg bg-card/20">
                    <Wrench className="h-8 w-8 text-muted-foreground/20 mb-3" />
                    <p className="font-mono text-sm text-muted-foreground tracking-widest">NO MAINTENANCE EVENTS SCHEDULED</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
