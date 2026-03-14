import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { baseLevelLabel } from "@/data/mockData";
import { cn } from "@/lib/utils";
import { Calendar, Plane, Wrench, Truck, Target, Clock, Brain, ShieldAlert, Activity, CheckCircle2, AlertTriangle, XCircle, RefreshCw, Filter, MapPin, Hash } from "lucide-react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { api } from "@/lib/api";
import { useSimRefresh } from "@/hooks/use-sim-refresh";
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
  level: number;
  schedule?: ScheduleEvent[];
  // Include other relevant Base fields if needed
}

interface AiBriefing {
  readinessState: 'optimal' | 'vulnerable' | 'strained' | string;
  commanderSummary: string;
  criticalAlerts?: string[];
  recommendedPostures?: string[];
}

const eventTypeConfig: Record<string, any> = {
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

export default function LocalSchedule() {
  const { id } = useParams<{ id: string }>();
  const [base, setBase] = useState<Base | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Filtering State
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  
  // AI State
  const [aiBriefing, setAiBriefing] = useState<AiBriefing | null>(null);
  const [briefingLoading, setBriefingLoading] = useState(true);
  const [briefingError, setBriefingError] = useState(false);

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

  const triggerAiBriefing = useCallback((scheduleData: ScheduleEvent[], baseName: string) => {
    setBriefingLoading(true);
    setBriefingError(false);
    const sortedEvents = [...scheduleData].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    
    aiCommandService.summarizeSchedule(baseName, sortedEvents)
      .then(brief => {
        setAiBriefing(brief as AiBriefing);
      })
      .catch(err => {
        console.error("Failed to generate AI briefing:", err);
        setBriefingError(true);
      })
      .finally(() => {
        setBriefingLoading(false);
      });
  }, []);

  // Auto-trigger tactical AI summary when schedule loads initially
  useEffect(() => {
    if (base && base.schedule && base.name && !aiBriefing && !briefingError && !briefingLoading) {
      triggerAiBriefing(base.schedule, base.name);
    }
  }, [base?.id, base?.schedule, triggerAiBriefing, aiBriefing, briefingError, briefingLoading, base?.name]);
  
  // Initial manual trigger for the first load so we don't have to wait for the dependency array to catch it up if it's slow
  useEffect(() => {
      if(base && base.schedule) {
          triggerAiBriefing(base.schedule, base.name);
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base?.id]);


  const handleManualRefresh = () => {
    if (base && base.schedule) {
      triggerAiBriefing(base.schedule, base.name);
    }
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
  
  // Filtering Logic
  const filteredEvents = rawEvents.filter(event => {
    // Type Filter
    if (typeFilter !== "all" && event.type !== typeFilter) return false;
    
    // Date Filter
    if (dateFilter !== "all") {
      const eventDate = new Date(event.startTime);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const eventDateReset = new Date(eventDate);
      eventDateReset.setHours(0,0,0,0);
      
      if (dateFilter === "today") {
          if (eventDateReset.getTime() !== today.getTime()) return false;
      } else if (dateFilter === "upcoming") {
          if (eventDateReset.getTime() < today.getTime()) return false;
      } else if (dateFilter === "past") {
          if (eventDateReset.getTime() >= today.getTime()) return false;
      }
    }
    
    return true;
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());



  const getReadinessConfig = (state?: string) => {
    switch (state?.toLowerCase()) {
      case "optimal": return { color: "text-tactical-green", icon: CheckCircle2, border: "border-tactical-green/30", bg: "bg-tactical-green/10" };
      case "vulnerable": return { color: "text-tactical-red", icon: XCircle, border: "border-tactical-red/30", bg: "bg-tactical-red/10" };
      case "strained": 
      default:
        return { color: "text-tactical-amber", icon: AlertTriangle, border: "border-tactical-amber/30", bg: "bg-tactical-amber/10" };
    }
  };

  const rConfig = aiBriefing ? getReadinessConfig(aiBriefing.readinessState) : { color: "text-muted-foreground", icon: Activity, border: "border-border", bg: "bg-secondary" };
  const ReadinessIcon = rConfig.icon;

  return (
    <div className="flex min-h-screen flex-col bg-background tactical-grid">
      <Navbar title={base.name} subtitle={baseLevelLabel[base.level]} items={navItems} />
      
      <div className="flex-1 p-6 md:p-8 space-y-6 max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-mono font-bold tracking-tight text-foreground uppercase">Operations Tempo</h1>
              <p className="font-mono text-sm text-muted-foreground">COMMANDER'S TACTICAL SCHEDULE OVERVIEW</p>
            </div>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: AI Briefing */}
          <div className="flex flex-col space-y-6 lg:col-span-1">
            <div className="rounded-xl border border-border/50 bg-card/50 p-6 backdrop-blur-sm shadow-sm relative overflow-hidden flex-1 group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10" />
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Brain className={cn("h-5 w-5 text-primary", briefingLoading ? "animate-pulse" : "")} />
                  <h3 className="font-mono text-sm font-bold tracking-widest text-foreground uppercase">AI Assessment</h3>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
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
                    <Button variant="outline" size="sm" onClick={handleManualRefresh} className="font-mono text-xs">
                      RETRY ASSESSMENT
                    </Button>
                  </div>
              ) : aiBriefing ? (
                <div className="space-y-6 animate-in fade-in duration-500">
                  {/* Readiness Badge */}
                  <div className={cn("flex flex-col p-4 rounded-lg border", rConfig.border, rConfig.bg)}>
                    <span className="font-mono text-[10px] uppercase text-muted-foreground mb-1">Estimated Readiness Posture</span>
                    <div className="flex items-center gap-2">
                      <ReadinessIcon className={cn("h-5 w-5", rConfig.color)} />
                      <span className={cn("font-mono text-lg font-bold tracking-wider", rConfig.color)}>{aiBriefing.readinessState?.toUpperCase() || 'UNKNOWN'}</span>
                    </div>
                  </div>

                  {/* Summary */}
                  <div>
                    <h4 className="font-mono text-xs font-bold text-foreground mb-2 flex items-center gap-2">
                      <span className="w-1 h-3 bg-primary block"></span>
                      TACTICAL SUMMARY
                    </h4>
                    <p className="text-sm font-mono text-muted-foreground leading-relaxed">
                      {aiBriefing.commanderSummary}
                    </p>
                  </div>

                  {/* Critical Alerts */}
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

                  {/* Recommended Postures */}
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
                        <Button variant="outline" size="sm" onClick={handleManualRefresh} className="font-mono text-xs">
                          GENERATE ASSESSMENT
                        </Button>
                    )}
                 </div>
              )}
            </div>
          </div>

          {/* Right Column: Timeline Event List */}
          <div className="lg:col-span-2">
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
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => { setTypeFilter("all"); setDateFilter("all"); }}
                        className="mt-2 font-mono text-xs text-primary"
                      >
                         CLEAR FILTERS
                      </Button>
                  )}
                </div>
              ) : (
                <div className="relative pl-6">
                  {/* Vertical Timeline Guide */}
                  <div className="absolute left-[11px] top-6 bottom-6 w-px bg-border/50" />

                  <div className="space-y-6">
                    {filteredEvents.map((event, index) => {
                      const cfg = eventTypeConfig[event.type] || { icon: Activity, color: "text-muted-foreground", border: "border-border", bg: "bg-secondary", label: event.type };
                      const Icon = cfg.icon;
                      const start = new Date(event.startTime);
                      const end = new Date(event.endTime);
                      
                      return (
                        <div key={event.id} className="relative group animate-in slide-in-from-right-4 duration-500" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}>
                          {/* Node Point */}
                          <div className={cn("absolute -left-[30px] top-4 z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border shadow-sm transition-transform group-hover:scale-110", cfg.border, cfg.bg)}>
                            <div className={cn("h-1.5 w-1.5 rounded-full", cfg.color.replace('text-', 'bg-'))} />
                          </div>

                          {/* Event Card */}
                          <div className="flex flex-col md:flex-row gap-4 lg:gap-6 rounded-lg border border-border/50 bg-card/50 p-4 hover:border-border transition-colors">
                            {/* Time Container */}
                            <div className="md:w-32 shrink-0">
                              <div className="flex flex-col">
                                <span className={cn("font-mono text-xs font-bold tracking-widest", cfg.color)}>{cfg.label}</span>
                                <span className="font-mono text-lg font-medium text-foreground">
                                  {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                                </span>
                                <span className="font-mono text-[10px] text-muted-foreground mt-1">
                                  {start.toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            
                             {/* Detail Container */}
                             <div className="flex-1 flex flex-col justify-center">
                               <h4 className="font-mono text-sm font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{event.title}</h4>
                               <p className="font-mono text-xs text-muted-foreground mb-3 max-w-xl">{event.description}</p>
                              
                              <div className="flex flex-wrap items-center gap-3">
                                {!!event.flightNumber && (
                                  <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/30 font-bold">
                                    <Hash className="h-3 w-3" />
                                    {event.flightNumber}
                                  </span>
                                )}
                                {!!event.location && (
                                  <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-tactical-amber/10 text-tactical-amber border border-tactical-amber/30">
                                    <MapPin className="h-3 w-3" />
                                    {event.location}
                                  </span>
                                )}
                                <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border/50">
                                  <Clock className="h-3 w-3" /> 
                                  Duration: {formatDuration(start, end)}
                                </span>
                                <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border/50">
                                  <Icon className="h-3 w-3" />
                                  {cfg.label}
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
          </div>
        </div>
      </div>
    </div>
  );
}
