export type BaseLevel = "huvudbas" | "sidobas" | "reservbas";
export type BaseStatus = "operational" | "degraded" | "offline";
export type AircraftStatus = "operational" | "maintenance" | "in-transit" | "grounded";
export type IncidentSeverity = "low" | "medium" | "high" | "critical";

export interface Airbase {
  id: string;
  name: string;
  level: BaseLevel;
  status: BaseStatus;
  location: string;
  coordinates: { x: number; y: number }; // SVG map coordinates
  aircraftCount: number;
  maintenanceCount: number;
  personnelCount: number;
  runwayStatus: "open" | "limited" | "closed";
  incomingAircraft: number;
  outgoingAircraft: number;
  fuelLevel: number; // percentage
}

export interface Aircraft {
  id: string;
  type: string;
  designation: string;
  role: string;
  status: AircraftStatus;
  currentBaseId: string;
  targetBaseId?: string;
  maintenanceETA?: string;
  flightHours: number;
}

export interface Incident {
  id: string;
  baseId: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  timestamp: string;
  resolved: boolean;
}

export interface WarehouseItem {
  id: string;
  baseId: string;
  name: string;
  category: "fuel" | "weapons" | "repair" | "personnel" | "general";
  currentStock: number;
  maxStock: number;
  unit: string;
  incomingETA?: string;
  incomingQuantity?: number;
}

export interface ScheduleEvent {
  id: string;
  baseId: string;
  title: string;
  type: "arrival" | "departure" | "maintenance" | "delivery" | "exercise";
  startTime: string;
  endTime: string;
  aircraftId?: string;
  description: string;
}

export const airbases: Airbase[] = [
  {
    id: "hb-1",
    name: "Luleå / Kallax",
    level: "huvudbas",
    status: "operational",
    location: "Norrbotten",
    coordinates: { x: 285, y: 105 },
    aircraftCount: 12,
    maintenanceCount: 2,
    personnelCount: 450,
    runwayStatus: "open",
    incomingAircraft: 3,
    outgoingAircraft: 1,
    fuelLevel: 82,
  },
  {
    id: "hb-2",
    name: "Såtenäs",
    level: "huvudbas",
    status: "operational",
    location: "Västra Götaland",
    coordinates: { x: 175, y: 340 },
    aircraftCount: 10,
    maintenanceCount: 1,
    personnelCount: 380,
    runwayStatus: "open",
    incomingAircraft: 2,
    outgoingAircraft: 2,
    fuelLevel: 91,
  },
  {
    id: "sb-1",
    name: "Ronneby / Blekinge",
    level: "sidobas",
    status: "degraded",
    location: "Blekinge",
    coordinates: { x: 215, y: 405 },
    aircraftCount: 5,
    maintenanceCount: 3,
    personnelCount: 180,
    runwayStatus: "limited",
    incomingAircraft: 1,
    outgoingAircraft: 0,
    fuelLevel: 45,
  },
  {
    id: "sb-2",
    name: "Vidsel",
    level: "sidobas",
    status: "operational",
    location: "Norrbotten",
    coordinates: { x: 260, y: 140 },
    aircraftCount: 4,
    maintenanceCount: 0,
    personnelCount: 120,
    runwayStatus: "open",
    incomingAircraft: 0,
    outgoingAircraft: 1,
    fuelLevel: 73,
  },
  {
    id: "rb-1",
    name: "Väg-bas Alfa",
    level: "reservbas",
    status: "operational",
    location: "Gotland",
    coordinates: { x: 265, y: 360 },
    aircraftCount: 2,
    maintenanceCount: 0,
    personnelCount: 45,
    runwayStatus: "open",
    incomingAircraft: 1,
    outgoingAircraft: 0,
    fuelLevel: 60,
  },
  {
    id: "rb-2",
    name: "Väg-bas Bravo",
    level: "reservbas",
    status: "offline",
    location: "Jämtland",
    coordinates: { x: 195, y: 210 },
    aircraftCount: 0,
    maintenanceCount: 0,
    personnelCount: 0,
    runwayStatus: "closed",
    incomingAircraft: 0,
    outgoingAircraft: 0,
    fuelLevel: 0,
  },
];

export const aircraft: Aircraft[] = [
  { id: "ac-1", type: "JAS 39C Gripen", designation: "39-1", role: "Fighter", status: "operational", currentBaseId: "hb-1", flightHours: 2340 },
  { id: "ac-2", type: "JAS 39C Gripen", designation: "39-2", role: "Fighter", status: "operational", currentBaseId: "hb-1", flightHours: 1890 },
  { id: "ac-3", type: "JAS 39C Gripen", designation: "39-3", role: "Fighter", status: "maintenance", currentBaseId: "hb-1", maintenanceETA: "2026-03-10", flightHours: 3100 },
  { id: "ac-4", type: "JAS 39E Gripen", designation: "39E-1", role: "Fighter", status: "operational", currentBaseId: "hb-2", flightHours: 560 },
  { id: "ac-5", type: "JAS 39E Gripen", designation: "39E-2", role: "Fighter", status: "in-transit", currentBaseId: "hb-2", targetBaseId: "sb-1", flightHours: 420 },
  { id: "ac-6", type: "TP 84 Hercules", designation: "84-1", role: "Transport", status: "operational", currentBaseId: "hb-2", flightHours: 8900 },
  { id: "ac-7", type: "TP 84 Hercules", designation: "84-2", role: "Transport", status: "operational", currentBaseId: "hb-1", flightHours: 7650 },
  { id: "ac-8", type: "HKP 14E NH90", designation: "14E-1", role: "Helicopter", status: "operational", currentBaseId: "sb-1", flightHours: 1200 },
  { id: "ac-9", type: "HKP 14E NH90", designation: "14E-2", role: "Helicopter", status: "maintenance", currentBaseId: "sb-1", maintenanceETA: "2026-03-12", flightHours: 1560 },
  { id: "ac-10", type: "TP 100 Argus", designation: "100-1", role: "AEW&C", status: "operational", currentBaseId: "hb-1", flightHours: 4200 },
  { id: "ac-11", type: "JAS 39C Gripen", designation: "39-4", role: "Fighter", status: "operational", currentBaseId: "sb-2", flightHours: 2780 },
  { id: "ac-12", type: "JAS 39C Gripen", designation: "39-5", role: "Fighter", status: "in-transit", currentBaseId: "hb-1", targetBaseId: "rb-1", flightHours: 1950 },
  { id: "ac-13", type: "HKP 16 Blackhawk", designation: "16-1", role: "Helicopter", status: "grounded", currentBaseId: "sb-1", flightHours: 3400 },
  { id: "ac-14", type: "JAS 39C Gripen", designation: "39-6", role: "Fighter", status: "operational", currentBaseId: "rb-1", flightHours: 2100 },
];

export const incidents: Incident[] = [
  { id: "inc-1", baseId: "sb-1", title: "Runway surface damage", description: "Section B3 of runway showing cracks requiring repair. Operations limited to reduced weight landings.", severity: "high", timestamp: "2026-03-08T06:30:00Z", resolved: false },
  { id: "inc-2", baseId: "hb-1", title: "Radar calibration drift", description: "Primary radar showing 0.3° calibration drift. Secondary systems operational.", severity: "medium", timestamp: "2026-03-08T04:15:00Z", resolved: false },
  { id: "inc-3", baseId: "rb-1", title: "Road surface inspection", description: "Scheduled road surface inspection completed. All clear for operations.", severity: "low", timestamp: "2026-03-07T14:00:00Z", resolved: true },
  { id: "inc-4", baseId: "hb-2", title: "Fuel pump malfunction", description: "Pump station 2 offline. Switching to backup system. Refueling operations slowed.", severity: "medium", timestamp: "2026-03-08T08:45:00Z", resolved: false },
  { id: "inc-5", baseId: "sb-1", title: "HKP 16 hydraulic failure", description: "Critical hydraulic system failure on HKP 16-1 during pre-flight. Aircraft grounded pending investigation.", severity: "critical", timestamp: "2026-03-08T09:10:00Z", resolved: false },
  { id: "inc-6", baseId: "hb-1", title: "Perimeter sensor alert", description: "Zone 4 perimeter sensor triggered. Security patrol dispatched. Likely wildlife.", severity: "low", timestamp: "2026-03-08T02:30:00Z", resolved: true },
];

export const warehouseItems: WarehouseItem[] = [
  { id: "wh-1", baseId: "hb-1", name: "JP-8 Aviation Fuel", category: "fuel", currentStock: 82000, maxStock: 100000, unit: "liters" },
  { id: "wh-2", baseId: "hb-1", name: "RB 99 AMRAAM", category: "weapons", currentStock: 24, maxStock: 48, unit: "units", incomingETA: "2026-03-10", incomingQuantity: 12 },
  { id: "wh-3", baseId: "hb-1", name: "Engine Spare Parts Kit", category: "repair", currentStock: 8, maxStock: 12, unit: "kits" },
  { id: "wh-4", baseId: "hb-1", name: "Pilot Flight Suits", category: "personnel", currentStock: 45, maxStock: 60, unit: "sets" },
  { id: "wh-5", baseId: "hb-1", name: "RB 15F Anti-Ship Missile", category: "weapons", currentStock: 6, maxStock: 16, unit: "units" },
  { id: "wh-6", baseId: "hb-1", name: "Hydraulic Fluid MIL-PRF-83282", category: "repair", currentStock: 340, maxStock: 500, unit: "liters", incomingETA: "2026-03-09", incomingQuantity: 160 },
  { id: "wh-7", baseId: "sb-1", name: "JP-8 Aviation Fuel", category: "fuel", currentStock: 18000, maxStock: 40000, unit: "liters", incomingETA: "2026-03-09", incomingQuantity: 15000 },
  { id: "wh-8", baseId: "sb-1", name: "Tire Assembly Kit", category: "repair", currentStock: 3, maxStock: 8, unit: "kits" },
  { id: "wh-9", baseId: "rb-1", name: "JP-8 Aviation Fuel", category: "fuel", currentStock: 6000, maxStock: 10000, unit: "liters" },
  { id: "wh-10", baseId: "rb-1", name: "Camouflage Netting", category: "general", currentStock: 12, maxStock: 20, unit: "sets" },
];

export const scheduleEvents: ScheduleEvent[] = [
  { id: "ev-1", baseId: "hb-1", title: "JAS 39C Landing", type: "arrival", startTime: "2026-03-08T10:00:00Z", endTime: "2026-03-08T10:30:00Z", aircraftId: "ac-12", description: "Transfer from Sätenäs" },
  { id: "ev-2", baseId: "hb-1", title: "TP 84 Departure", type: "departure", startTime: "2026-03-08T12:00:00Z", endTime: "2026-03-08T12:30:00Z", aircraftId: "ac-7", description: "Supply run to Ronneby" },
  { id: "ev-3", baseId: "hb-1", title: "JAS 39C Maintenance", type: "maintenance", startTime: "2026-03-08T08:00:00Z", endTime: "2026-03-10T16:00:00Z", aircraftId: "ac-3", description: "Scheduled engine overhaul" },
  { id: "ev-4", baseId: "hb-1", title: "Weapons Delivery", type: "delivery", startTime: "2026-03-10T09:00:00Z", endTime: "2026-03-10T10:00:00Z", description: "RB 99 AMRAAM resupply (12 units)" },
  { id: "ev-5", baseId: "hb-1", title: "Wing Exercise Alpha", type: "exercise", startTime: "2026-03-11T06:00:00Z", endTime: "2026-03-11T18:00:00Z", description: "Combined air defense exercise with 4 aircraft" },
  { id: "ev-6", baseId: "sb-1", title: "NH90 Maintenance", type: "maintenance", startTime: "2026-03-08T07:00:00Z", endTime: "2026-03-12T17:00:00Z", aircraftId: "ac-9", description: "Avionics system upgrade" },
  { id: "ev-7", baseId: "sb-1", title: "Fuel Tanker Arrival", type: "delivery", startTime: "2026-03-09T14:00:00Z", endTime: "2026-03-09T16:00:00Z", description: "15,000L JP-8 fuel delivery" },
  { id: "ev-8", baseId: "rb-1", title: "JAS 39C Arrival", type: "arrival", startTime: "2026-03-08T15:00:00Z", endTime: "2026-03-08T15:30:00Z", aircraftId: "ac-12", description: "Relocation from Kallax" },
];

export const baseLevelLabel: Record<BaseLevel, string> = {
  huvudbas: "HUVUDBAS",
  sidobas: "SIDOBAS",
  reservbas: "RESERVBAS",
};

export const baseLevelColor: Record<BaseLevel, string> = {
  huvudbas: "tactical-green",
  sidobas: "tactical-blue",
  reservbas: "tactical-amber",
};

export function getBaseById(id: string) {
  return airbases.find((b) => b.id === id);
}

export function getAircraftByBase(baseId: string) {
  return aircraft.filter((a) => a.currentBaseId === baseId);
}

export function getIncidentsByBase(baseId: string) {
  return incidents.filter((i) => i.baseId === baseId);
}

export function getWarehouseByBase(baseId: string) {
  return warehouseItems.filter((w) => w.baseId === baseId);
}

export function getScheduleByBase(baseId: string) {
  return scheduleEvents.filter((e) => e.baseId === baseId);
}
