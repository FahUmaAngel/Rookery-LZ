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
  personnelCapacity: number;
  // Phase 2: Derived department fields (computed by server)
  baseCommand?: number;
  logistics?: number;
  securityQrf?: number;
  
  lineDept?: number;
  maintDept?: number;
  specDept?: number;
  
  lineCapacity?: number;
  maintCapacity?: number;
  specCapacity?: number;
  
  deployedLine?: number;
  deployedMaint?: number;
  deployedSpec?: number;
  
  deployedPersonnel?: number;     // total deployed including base support
  availablePersonnel?: number;    // flexible pool
  runwayStatus: "open" | "limited" | "closed";
  incomingAircraft: number;
  outgoingAircraft: number;
  fuelLevel: number; // percentage
}

export interface AircraftComponent {
  id: string;
  name: string;
  flightHours: number;
  operationalHourLimit: number;
  anomaly?: {
    description: string;
    source: string;
  };
}

export interface Aircraft {
  id: string;
  type: string;
  designation: string;
  role: string;
  squad?: string;
  status: AircraftStatus;
  currentBaseId: string;
  targetBaseId?: string;
  maintenanceETA?: string;
  flightHours: number;
  operationalHourLimit: number;
  components: AircraftComponent[];
}

export interface Incident {
  id: string;
  baseId: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  timestamp: string;
  createdAt?: string;
  resolved: boolean;
}

export interface WarehouseItem {
  id: string;
  baseId: string;
  name: string;
  category: "consumables" | "parts" | "weapons" | "support" | "personnel" | "tools";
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
  gate?: string; // kept as 'gate' in DB for backward compat
  location?: string; // display label: Stand, Shelter, Revetment, FARP, Hangar, etc.
  flightNumber?: string;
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
    personnelCapacity: 600,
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
    personnelCapacity: 600,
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
    personnelCapacity: 250,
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
    personnelCapacity: 250,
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
    personnelCapacity: 80,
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
    personnelCapacity: 80,
    runwayStatus: "closed",
    incomingAircraft: 0,
    outgoingAircraft: 0,
    fuelLevel: 0,
  },
];

export const aircraft: Aircraft[] = [
  {
    id: "ac-1", type: "JAS 39C Gripen", designation: "39-1", role: "Fighter", squad: "211. jaktflygdivisionen", status: "operational", currentBaseId: "hb-1", flightHours: 2340, operationalHourLimit: 4000,
    components: [
      { id: "ac-1-eng", name: "RM12 Engine", flightHours: 2340, operationalHourLimit: 4000, anomaly: { description: "Minor pressure fluctuation during afterburner engagement", source: "Telemetry Stream" } },
      { id: "ac-1-afr", name: "Airframe", flightHours: 2340, operationalHourLimit: 6000 },
      { id: "ac-1-avi", name: "Avionics Suite", flightHours: 1800, operationalHourLimit: 3000 },
      { id: "ac-1-lgr", name: "Landing Gear", flightHours: 2340, operationalHourLimit: 5000 },
      { id: "ac-1-hyd", name: "Hydraulic System", flightHours: 2100, operationalHourLimit: 3500 },
    ],
  },
  {
    id: "ac-2", type: "JAS 39C Gripen", designation: "39-2", role: "Fighter", squad: "211. jaktflygdivisionen", status: "operational", currentBaseId: "hb-1", flightHours: 1890, operationalHourLimit: 4000,
    components: [
      { id: "ac-2-eng", name: "RM12 Engine", flightHours: 1890, operationalHourLimit: 4000 },
      { id: "ac-2-afr", name: "Airframe", flightHours: 1890, operationalHourLimit: 6000 },
      { id: "ac-2-avi", name: "Avionics Suite", flightHours: 1500, operationalHourLimit: 3000 },
      { id: "ac-2-lgr", name: "Landing Gear", flightHours: 1890, operationalHourLimit: 5000 },
      { id: "ac-2-hyd", name: "Hydraulic System", flightHours: 1700, operationalHourLimit: 3500 },
    ],
  },
  {
    id: "ac-3", type: "JAS 39C Gripen", designation: "39-3", role: "Fighter", squad: "212. jaktflygdivisionen", status: "maintenance", currentBaseId: "hb-1", maintenanceETA: "2026-03-10", flightHours: 3100, operationalHourLimit: 4000,
    components: [
      { id: "ac-3-eng", name: "RM12 Engine", flightHours: 3100, operationalHourLimit: 4000 },
      { id: "ac-3-afr", name: "Airframe", flightHours: 3100, operationalHourLimit: 6000 },
      { id: "ac-3-avi", name: "Avionics Suite", flightHours: 2800, operationalHourLimit: 3000 },
      { id: "ac-3-lgr", name: "Landing Gear", flightHours: 3100, operationalHourLimit: 5000 },
      { id: "ac-3-hyd", name: "Hydraulic System", flightHours: 3000, operationalHourLimit: 3500 },
    ],
  },
  {
    id: "ac-4", type: "JAS 39E Gripen", designation: "39E-1", role: "Fighter", squad: "71. stridsflygdivisionen", status: "operational", currentBaseId: "hb-2", flightHours: 560, operationalHourLimit: 6000,
    components: [
      { id: "ac-4-eng", name: "F414G Engine", flightHours: 560, operationalHourLimit: 6000 },
      { id: "ac-4-afr", name: "Airframe", flightHours: 560, operationalHourLimit: 8000 },
      { id: "ac-4-avi", name: "Avionics Suite", flightHours: 560, operationalHourLimit: 5000 },
      { id: "ac-4-lgr", name: "Landing Gear", flightHours: 560, operationalHourLimit: 6000 },
      { id: "ac-4-hyd", name: "Hydraulic System", flightHours: 400, operationalHourLimit: 4500 },
    ],
  },
  {
    id: "ac-5", type: "JAS 39E Gripen", designation: "39E-2", role: "Fighter", squad: "72. stridsflygdivisionen", status: "in-transit", currentBaseId: "hb-2", targetBaseId: "sb-1", flightHours: 420, operationalHourLimit: 6000,
    components: [
      { id: "ac-5-eng", name: "F414G Engine", flightHours: 420, operationalHourLimit: 6000 },
      { id: "ac-5-afr", name: "Airframe", flightHours: 420, operationalHourLimit: 8000 },
      { id: "ac-5-avi", name: "Avionics Suite", flightHours: 420, operationalHourLimit: 5000 },
      { id: "ac-5-lgr", name: "Landing Gear", flightHours: 420, operationalHourLimit: 6000 },
      { id: "ac-5-hyd", name: "Hydraulic System", flightHours: 350, operationalHourLimit: 4500 },
    ],
  },
  {
    id: "ac-6", type: "TP 84 Hercules", designation: "84-1", role: "Transport", squad: "71. transportflygdivisionen", status: "operational", currentBaseId: "hb-2", flightHours: 8900, operationalHourLimit: 15000,
    components: [
      { id: "ac-6-eng", name: "T56 Turboprop (×4)", flightHours: 8900, operationalHourLimit: 12000 },
      { id: "ac-6-afr", name: "Airframe", flightHours: 8900, operationalHourLimit: 20000 },
      { id: "ac-6-avi", name: "Avionics Suite", flightHours: 6500, operationalHourLimit: 10000 },
      { id: "ac-6-lgr", name: "Landing Gear", flightHours: 8900, operationalHourLimit: 15000 },
      { id: "ac-6-hyd", name: "Hydraulic System", flightHours: 7800, operationalHourLimit: 10000 },
    ],
  },
  {
    id: "ac-7", type: "TP 84 Hercules", designation: "84-2", role: "Transport", squad: "71. transportflygdivisionen", status: "operational", currentBaseId: "hb-1", flightHours: 7650, operationalHourLimit: 15000,
    components: [
      { id: "ac-7-eng", name: "T56 Turboprop (×4)", flightHours: 7650, operationalHourLimit: 12000 },
      { id: "ac-7-afr", name: "Airframe", flightHours: 7650, operationalHourLimit: 20000 },
      { id: "ac-7-avi", name: "Avionics Suite", flightHours: 5200, operationalHourLimit: 10000 },
      { id: "ac-7-lgr", name: "Landing Gear", flightHours: 7650, operationalHourLimit: 15000 },
      { id: "ac-7-hyd", name: "Hydraulic System", flightHours: 6900, operationalHourLimit: 10000 },
    ],
  },
  {
    id: "ac-8", type: "HKP 14E NH90", designation: "14E-1", role: "Helicopter", squad: "3. helikopterskvadronen", status: "operational", currentBaseId: "sb-1", flightHours: 1200, operationalHourLimit: 5000,
    components: [
      { id: "ac-8-eng", name: "RTM322 Engine (×2)", flightHours: 1200, operationalHourLimit: 5000 },
      { id: "ac-8-afr", name: "Airframe", flightHours: 1200, operationalHourLimit: 8000 },
      { id: "ac-8-avi", name: "Avionics Suite", flightHours: 1200, operationalHourLimit: 4000 },
      { id: "ac-8-rot", name: "Main Rotor Assembly", flightHours: 1200, operationalHourLimit: 3000 },
      { id: "ac-8-hyd", name: "Hydraulic System", flightHours: 1000, operationalHourLimit: 3500 },
    ],
  },
  {
    id: "ac-9", type: "HKP 14E NH90", designation: "14E-2", role: "Helicopter", squad: "3. helikopterskvadronen", status: "maintenance", currentBaseId: "sb-1", maintenanceETA: "2026-03-12", flightHours: 1560, operationalHourLimit: 5000,
    components: [
      { id: "ac-9-eng", name: "RTM322 Engine (×2)", flightHours: 1560, operationalHourLimit: 5000 },
      { id: "ac-9-afr", name: "Airframe", flightHours: 1560, operationalHourLimit: 8000 },
      { id: "ac-9-avi", name: "Avionics Suite", flightHours: 1560, operationalHourLimit: 4000 },
      { id: "ac-9-rot", name: "Main Rotor Assembly", flightHours: 1560, operationalHourLimit: 3000 },
      { id: "ac-9-hyd", name: "Hydraulic System", flightHours: 1400, operationalHourLimit: 3500 },
    ],
  },
  {
    id: "ac-10", type: "TP 100 Argus", designation: "100-1", role: "AEW&C", squad: "73. specialflygdivisionen", status: "operational", currentBaseId: "hb-1", flightHours: 4200, operationalHourLimit: 8000,
    components: [
      { id: "ac-10-eng", name: "CT7 Turboprop (×2)", flightHours: 4200, operationalHourLimit: 8000 },
      { id: "ac-10-afr", name: "Airframe", flightHours: 4200, operationalHourLimit: 12000 },
      { id: "ac-10-avi", name: "Erieye Radar System", flightHours: 4200, operationalHourLimit: 6000 },
      { id: "ac-10-lgr", name: "Landing Gear", flightHours: 4200, operationalHourLimit: 8000 },
      { id: "ac-10-hyd", name: "Hydraulic System", flightHours: 3800, operationalHourLimit: 6000 },
    ],
  },
  {
    id: "ac-11", type: "JAS 39C Gripen", designation: "39-4", role: "Fighter", squad: "TUJ", status: "operational", currentBaseId: "sb-2", flightHours: 2780, operationalHourLimit: 4000,
    components: [
      { id: "ac-11-eng", name: "RM12 Engine", flightHours: 2780, operationalHourLimit: 4000 },
      { id: "ac-11-afr", name: "Airframe", flightHours: 2780, operationalHourLimit: 6000 },
      { id: "ac-11-avi", name: "Avionics Suite", flightHours: 2400, operationalHourLimit: 3000 },
      { id: "ac-11-lgr", name: "Landing Gear", flightHours: 2780, operationalHourLimit: 5000 },
      { id: "ac-11-hyd", name: "Hydraulic System", flightHours: 2600, operationalHourLimit: 3500 },
    ],
  },
  {
    id: "ac-12", type: "JAS 39C Gripen", designation: "39-5", role: "Fighter", squad: "211. jaktflygdivisionen", status: "in-transit", currentBaseId: "hb-1", targetBaseId: "rb-1", flightHours: 1950, operationalHourLimit: 4000,
    components: [
      { id: "ac-12-eng", name: "RM12 Engine", flightHours: 1950, operationalHourLimit: 4000 },
      { id: "ac-12-afr", name: "Airframe", flightHours: 1950, operationalHourLimit: 6000 },
      { id: "ac-12-avi", name: "Avionics Suite", flightHours: 1600, operationalHourLimit: 3000 },
      { id: "ac-12-lgr", name: "Landing Gear", flightHours: 1950, operationalHourLimit: 5000 },
      { id: "ac-12-hyd", name: "Hydraulic System", flightHours: 1800, operationalHourLimit: 3500 },
    ],
  },
  {
    id: "ac-13", type: "HKP 16 Blackhawk", designation: "16-1", role: "Helicopter", squad: "3. helikopterskvadronen", status: "grounded", currentBaseId: "sb-1", flightHours: 3400, operationalHourLimit: 6000,
    components: [
      { id: "ac-13-eng", name: "T700 Engine (×2)", flightHours: 3400, operationalHourLimit: 5000 },
      { id: "ac-13-afr", name: "Airframe", flightHours: 3400, operationalHourLimit: 10000 },
      { id: "ac-13-avi", name: "Avionics Suite", flightHours: 3400, operationalHourLimit: 4500 },
      { id: "ac-13-rot", name: "Main Rotor Assembly", flightHours: 3400, operationalHourLimit: 4000, anomaly: { description: "Critical vibration in main rotor hub", source: "HUMS Sensor Alert" } },
      { id: "ac-13-hyd", name: "Hydraulic System", flightHours: 3200, operationalHourLimit: 4000 },
    ],
  },
  {
    id: "ac-14", type: "JAS 39C Gripen", designation: "39-6", role: "Fighter", squad: "172. stridsflygdivisionen", status: "operational", currentBaseId: "rb-1", flightHours: 2100, operationalHourLimit: 4000,
    components: [
      { id: "ac-14-eng", name: "RM12 Engine", flightHours: 2100, operationalHourLimit: 4000 },
      { id: "ac-14-afr", name: "Airframe", flightHours: 2100, operationalHourLimit: 6000 },
      { id: "ac-14-avi", name: "Avionics Suite", flightHours: 1700, operationalHourLimit: 3000 },
      { id: "ac-14-lgr", name: "Landing Gear", flightHours: 2100, operationalHourLimit: 5000 },
      { id: "ac-14-hyd", name: "Hydraulic System", flightHours: 1900, operationalHourLimit: 3500 },
    ],
  },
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
  // Huvudbas 1 (hb-1) - Luleå / Kallax - JAS 39C/E, TP 84, TP 100
  { id: "wh-1", baseId: "hb-1", name: "JP-8 Aviation Fuel", category: "consumables", currentStock: 82000, maxStock: 100000, unit: "liters" },
  { id: "wh-2", baseId: "hb-1", name: "Hydraulic Fluid MIL-PRF-83282", category: "consumables", currentStock: 340, maxStock: 500, unit: "liters", incomingETA: "2026-03-09", incomingQuantity: 160 },
  { id: "wh-3", baseId: "hb-1", name: "Nitrogen Gas Cylinders", category: "consumables", currentStock: 45, maxStock: 50, unit: "cylinders" },
  { id: "wh-4", baseId: "hb-1", name: "RM12 Engine Spare Parts Kit", category: "parts", currentStock: 8, maxStock: 12, unit: "kits" },
  { id: "wh-5", baseId: "hb-1", name: "JAS 39 Main Landing Gear Assembly", category: "parts", currentStock: 2, maxStock: 4, unit: "units" },
  { id: "wh-6", baseId: "hb-1", name: "Erieye Radar Component Spares", category: "parts", currentStock: 1, maxStock: 2, unit: "kits" },
  { id: "wh-7", baseId: "hb-1", name: "T56 Turboprop Spares (TP 84)", category: "parts", currentStock: 4, maxStock: 6, unit: "kits" },
  { id: "wh-8", baseId: "hb-1", name: "RB 99 AMRAAM", category: "weapons", currentStock: 24, maxStock: 48, unit: "units", incomingETA: "2026-03-10", incomingQuantity: 12 },
  { id: "wh-9", baseId: "hb-1", name: "RB 15F Anti-Ship Missile", category: "weapons", currentStock: 6, maxStock: 16, unit: "units" },
  { id: "wh-10", baseId: "hb-1", name: "27mm Mauser BK-27 Ammunition", category: "weapons", currentStock: 4500, maxStock: 10000, unit: "rounds" },
  { id: "wh-11", baseId: "hb-1", name: "Tow Tractor (Electric)", category: "support", currentStock: 3, maxStock: 5, unit: "units" },
  { id: "wh-12", baseId: "hb-1", name: "Mobile Ground Power Unit (GPU)", category: "support", currentStock: 4, maxStock: 6, unit: "units" },
  { id: "wh-13", baseId: "hb-1", name: "Pilot Flight Suits (Standard)", category: "personnel", currentStock: 45, maxStock: 60, unit: "sets" },
  { id: "wh-14", baseId: "hb-1", name: "Aircraft Diagnostic Terminal", category: "tools", currentStock: 5, maxStock: 5, unit: "units" },

  // Huvudbas 2 (hb-2) - Såtenäs - JAS 39E, TP 84
  { id: "wh-15", baseId: "hb-2", name: "JP-8 Aviation Fuel", category: "consumables", currentStock: 91000, maxStock: 100000, unit: "liters" },
  { id: "wh-16", baseId: "hb-2", name: "F414G Engine Spare Parts Kit", category: "parts", currentStock: 5, maxStock: 8, unit: "kits" },
  { id: "wh-17", baseId: "hb-2", name: "RB 98 IRIS-T", category: "weapons", currentStock: 18, maxStock: 32, unit: "units" },
  { id: "wh-18", baseId: "hb-2", name: "Meteor BVRAAM", category: "weapons", currentStock: 12, maxStock: 24, unit: "units" },
  { id: "wh-19", baseId: "hb-2", name: "Chaff/Flare Countermeasure Pods", category: "weapons", currentStock: 80, maxStock: 120, unit: "pods" },
  { id: "wh-20", baseId: "hb-2", name: "Heavy Cargo Loading Ramp (TP 84)", category: "support", currentStock: 2, maxStock: 2, unit: "units" },

  // Sidobas 1 (sb-1) - Ronneby - JAS 39E (transit), HKP 14E
  { id: "wh-21", baseId: "sb-1", name: "JP-8 Aviation Fuel", category: "consumables", currentStock: 18000, maxStock: 40000, unit: "liters", incomingETA: "2026-03-09", incomingQuantity: 15000 },
  { id: "wh-22", baseId: "sb-1", name: "RTM322 Engine Spares (HKP 14E)", category: "parts", currentStock: 3, maxStock: 6, unit: "kits" },
  { id: "wh-23", baseId: "sb-1", name: "NH90 Main Rotor Blade Replacement", category: "parts", currentStock: 1, maxStock: 2, unit: "units" },
  { id: "wh-24", baseId: "sb-1", name: "T700 Engine Spares (HKP 16)", category: "parts", currentStock: 4, maxStock: 6, unit: "kits" },
  { id: "wh-25", baseId: "sb-1", name: "Search & Rescue Medical Kits", category: "personnel", currentStock: 15, maxStock: 20, unit: "kits" },

  // Sidobas 2 (sb-2) - Vidsel - JAS 39C
  { id: "wh-26", baseId: "sb-2", name: "JP-8 Aviation Fuel", category: "consumables", currentStock: 35000, maxStock: 50000, unit: "liters" },
  { id: "wh-27", baseId: "sb-2", name: "RM12 Engine Spare Parts Kit", category: "parts", currentStock: 2, maxStock: 4, unit: "kits" },
  { id: "wh-28", baseId: "sb-2", name: "RB 99 AMRAAM", category: "weapons", currentStock: 8, maxStock: 16, unit: "units" },
  
  // Reservbas 1 (rb-1) - Väg-bas Alfa - JAS 39C
  { id: "wh-29", baseId: "rb-1", name: "JP-8 Aviation Fuel", category: "consumables", currentStock: 6000, maxStock: 10000, unit: "liters" },
  { id: "wh-30", baseId: "rb-1", name: "Engine Oil", category: "consumables", currentStock: 40, maxStock: 100, unit: "liters" },
  { id: "wh-31", baseId: "rb-1", name: "Mobile Ammunition Loader", category: "support", currentStock: 1, maxStock: 1, unit: "units" },
  { id: "wh-32", baseId: "rb-1", name: "Camouflage Netting (Woodland)", category: "support", currentStock: 12, maxStock: 20, unit: "sets" },
  { id: "wh-33", baseId: "rb-1", name: "Field Medical Station Kit", category: "personnel", currentStock: 1, maxStock: 2, unit: "kits" },
  { id: "wh-34", baseId: "rb-1", name: "Portable Diagnostic Kit", category: "tools", currentStock: 2, maxStock: 2, unit: "units" },
];

export const scheduleEvents: ScheduleEvent[] = [
  // --- EXISTING EVENTS ---
  { id: "ev-1", baseId: "hb-1", title: "JAS 39C Landing", type: "arrival", startTime: "2026-03-08T10:00:00Z", endTime: "2026-03-08T10:30:00Z", aircraftId: "ac-12", description: "Transfer from Sätenäs", location: "Stand A-1", flightNumber: "SAF-112" },
  { id: "ev-2", baseId: "hb-1", title: "TP 84 Departure", type: "departure", startTime: "2026-03-08T12:00:00Z", endTime: "2026-03-08T12:30:00Z", aircraftId: "ac-7", description: "Supply run to Ronneby", location: "Stand C-3", flightNumber: "SAF-840" },
  { id: "ev-3", baseId: "hb-1", title: "JAS 39C Maintenance", type: "maintenance", startTime: "2026-03-08T08:00:00Z", endTime: "2026-03-10T16:00:00Z", aircraftId: "ac-3", description: "Scheduled engine overhaul", location: "Hangar 1" },
  { id: "ev-4", baseId: "hb-1", title: "Weapons Delivery", type: "delivery", startTime: "2026-03-10T09:00:00Z", endTime: "2026-03-10T10:00:00Z", description: "RB 99 AMRAAM resupply (12 units)", location: "Shelter 4" },
  { id: "ev-5", baseId: "hb-1", title: "Wing Exercise Alpha", type: "exercise", startTime: "2026-03-11T06:00:00Z", endTime: "2026-03-11T18:00:00Z", description: "Combined air defense exercise with 4 aircraft" },
  { id: "ev-6", baseId: "sb-1", title: "NH90 Maintenance", type: "maintenance", startTime: "2026-03-08T07:00:00Z", endTime: "2026-03-12T17:00:00Z", aircraftId: "ac-9", description: "Avionics system upgrade", location: "Hangar 2" },
  { id: "ev-7", baseId: "sb-1", title: "Fuel Tanker Arrival", type: "delivery", startTime: "2026-03-09T14:00:00Z", endTime: "2026-03-09T16:00:00Z", description: "15,000L JP-8 fuel delivery", location: "FARP Alpha" },
  { id: "ev-8", baseId: "rb-1", title: "JAS 39C Arrival", type: "arrival", startTime: "2026-03-08T15:00:00Z", endTime: "2026-03-08T15:30:00Z", aircraftId: "ac-12", description: "Relocation from Kallax", location: "Revetment 2", flightNumber: "SAF-113" },

  // --- NEW MAINTENANCE EVENTS FOR SUBTYPES ---
  // Refueling
  { id: "ev-m1", baseId: "hb-1", title: "JP-8 Rapid Refueling", type: "maintenance", startTime: "2026-03-08T06:30:00Z", endTime: "2026-03-08T07:15:00Z", aircraftId: "ac-1", description: "Post-flight rapid refueling mission", location: "FARP Alpha" },
  { id: "ev-m2", baseId: "hb-1", title: "Fuel Tank Integrity Check", type: "maintenance", startTime: "2026-03-09T10:00:00Z", endTime: "2026-03-09T11:30:00Z", aircraftId: "ac-2", description: "Routine fuel tank pressure test", location: "Stand A-2" },
  
  // Engine
  { id: "ev-m3", baseId: "hb-1", title: "RM12 Turbofan Inspection", type: "maintenance", startTime: "2026-03-08T09:00:00Z", endTime: "2026-03-08T14:00:00Z", aircraftId: "ac-10", description: "Borescope inspection of RM12 engine", location: "Hangar 3" },
  { id: "ev-m4", baseId: "hb-1", title: "Thrust Vectoring Calibration", type: "maintenance", startTime: "2026-03-10T13:00:00Z", endTime: "2026-03-10T17:00:00Z", aircraftId: "ac-11", description: "Engine nozzle diagnostic and calibration", location: "Engine Run-up Area" },

  // Avionics
  { id: "ev-m5", baseId: "hb-1", title: "PS-05/A Radar Calibration", type: "maintenance", startTime: "2026-03-08T11:00:00Z", endTime: "2026-03-08T13:00:00Z", aircraftId: "ac-1", description: "Electronic sensor and radar drift correction", location: "Avionics Shop" },
  { id: "ev-m6", baseId: "hb-1", title: "EW Suite Software Patch", type: "maintenance", startTime: "2026-03-09T08:00:00Z", endTime: "2026-03-09T09:30:00Z", description: "Update to electronic warfare library", location: "Software Integration Lab" },

  // Weapon Systems
  { id: "ev-m7", baseId: "hb-1", title: "BK-27 Cannon Service", type: "maintenance", startTime: "2026-03-07T14:00:00Z", endTime: "2026-03-07T16:00:00Z", aircraftId: "ac-2", description: "27mm cannon cleaning and arming mechanism check", location: "Armament Shed" },
  { id: "ev-m8", baseId: "hb-1", title: "RB 15F Pylon Integrity", type: "maintenance", startTime: "2026-03-11T09:00:00Z", endTime: "2026-03-11T12:00:00Z", aircraftId: "ac-4", description: "Missile pylon structural attachment check", location: "Weapon Loading Area" },

  // Structural
  { id: "ev-m9", baseId: "hb-1", title: "Landing Gear Wheel Swap", type: "maintenance", startTime: "2026-03-08T14:30:00Z", endTime: "2026-03-08T16:00:00Z", aircraftId: "ac-12", description: "Replacement of right main tire", location: "Stand B-1" },
  { id: "ev-m10", baseId: "hb-1", title: "Fuselage Skin ND-Inspection", type: "maintenance", startTime: "2026-03-10T08:00:00Z", endTime: "2026-03-10T12:00:00Z", aircraftId: "ac-7", description: "Non-destructive testing for micro-cracks", location: "Hangar 1" },

  // Hydraulic
  { id: "ev-m11", baseId: "hb-1", title: "Hydraulic Actuator Flush", type: "maintenance", startTime: "2026-03-09T13:00:00Z", endTime: "2026-03-09T16:00:00Z", aircraftId: "ac-5", description: "Fluid flush and filter replacement", location: "Hydraulics Bay" },

  // Electrical
  { id: "ev-m12", baseId: "hb-1", title: "APU Battery Replacement", type: "maintenance", startTime: "2026-03-08T07:30:00Z", endTime: "2026-03-08T08:45:00Z", aircraftId: "ac-6", description: "Main electrical power unit battery life replacement", location: "Maintenance Pad" },
  { id: "ev-m13", baseId: "hb-1", title: "Wiring Loom Continuity Test", type: "maintenance", startTime: "2026-03-11T14:00:00Z", endTime: "2026-03-11T18:00:00Z", description: "General electrical health check", location: "Shelter 2" },

  // Inspection
  { id: "ev-m14", baseId: "hb-1", title: "400h Periodic Phase Check", type: "maintenance", startTime: "2026-03-07T06:00:00Z", endTime: "2026-03-11T18:00:00Z", aircraftId: "ac-8", description: "Full airframe and system deep inspection", location: "Hangar 4" },
  { id: "ev-m15", baseId: "hb-1", title: "Routine Pre-Exercise Check", type: "maintenance", startTime: "2026-03-10T20:00:00Z", endTime: "2026-03-10T22:00:00Z", description: "Visual and system operational check prior to exercise Alpha", location: "Flight Line" },

  // General
  { id: "ev-m16", baseId: "hb-1", title: "Exterior Airframe Wash", type: "maintenance", startTime: "2026-03-07T10:00:00Z", endTime: "2026-03-07T12:00:00Z", aircraftId: "ac-14", description: "Cleaning for corrosion prevention", location: "Wash Rack" },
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
