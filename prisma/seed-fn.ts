import { airbases, aircraft, incidents, warehouseItems, scheduleEvents } from '../src/data/mockData';
import { mockCyberThreats } from '../src/data/cyberData';

export async function seedDatabase(prisma: any) {
    // 1. Seed Airbases
    for (const base of airbases) {
        await prisma.airbase.upsert({
            where: { id: base.id },
            update: {
                name: base.name,
                level: base.level,
                status: base.status,
                location: base.location,
                coordX: base.coordinates.x,
                coordY: base.coordinates.y,
                runwayStatus: base.runwayStatus,
                fuelLevel: base.fuelLevel,
                personnelCount: base.personnelCount,
                personnelCapacity: base.personnelCapacity,
            },
            create: {
                id: base.id,
                name: base.name,
                level: base.level,
                status: base.status,
                location: base.location,
                coordX: base.coordinates.x,
                coordY: base.coordinates.y,
                runwayStatus: base.runwayStatus,
                fuelLevel: base.fuelLevel,
                personnelCount: base.personnelCount,
                personnelCapacity: base.personnelCapacity,
            },
        });
    }

    // 2. Seed Aircraft
    for (const ac of aircraft) {
        await prisma.aircraft.upsert({
            where: { id: ac.id },
            update: {
                type: ac.type,
                designation: ac.designation,
                role: ac.role,
                squad: ac.squad || null,
                status: ac.status,
                currentBaseId: ac.currentBaseId,
                targetBaseId: ac.targetBaseId || null,
                flightHours: ac.flightHours,
                operationalHourLimit: ac.operationalHourLimit,
                maintenanceEta: ac.maintenanceETA ? new Date(ac.maintenanceETA) : null,
            },
            create: {
                id: ac.id,
                type: ac.type,
                designation: ac.designation,
                role: ac.role,
                squad: ac.squad || null,
                status: ac.status,
                currentBaseId: ac.currentBaseId,
                targetBaseId: ac.targetBaseId || null,
                flightHours: ac.flightHours,
                operationalHourLimit: ac.operationalHourLimit,
                maintenanceEta: ac.maintenanceETA ? new Date(ac.maintenanceETA) : null,
                components: {
                    create: ac.components.map(comp => ({
                        id: comp.id,
                        name: comp.name,
                        flightHours: comp.flightHours,
                        operationalHourLimit: comp.operationalHourLimit,
                        ...(comp.anomaly ? {
                            anomaly: {
                                create: {
                                    description: comp.anomaly.description,
                                    source: comp.anomaly.source
                                }
                            }
                        } : {})
                    })),
                },
            },
        });
    }

    // 3. Seed Incidents
    for (const inc of incidents) {
        await prisma.incident.create({
            data: {
                baseId: inc.baseId,
                title: inc.title,
                description: inc.description,
                severity: inc.severity,
                resolved: inc.resolved,
                createdAt: new Date(inc.timestamp),
            },
        });
    }

    // 4. Seed Warehouse Items
    for (const item of warehouseItems) {
        await prisma.warehouseItem.create({
            data: {
                baseId: item.baseId,
                name: item.name,
                category: item.category,
                currentStock: item.currentStock,
                maxStock: item.maxStock,
                unit: item.unit,
                incomingEta: item.incomingETA ? new Date(item.incomingETA) : null,
                incomingQuantity: item.incomingQuantity || null,
            },
        });
    }

    // 5. Seed Schedule Events
    for (const event of scheduleEvents) {
        await prisma.scheduleEvent.create({
            data: {
                baseId: event.baseId,
                aircraftId: event.aircraftId || null,
                title: event.title,
                type: event.type,
                startTime: new Date(event.startTime),
                endTime: new Date(event.endTime),
                description: event.description,
                location: event.location || null,
                flightNumber: event.flightNumber || null,
            },
        });
    }

    // 6. Seed Cyber Threats
    for (const ct of mockCyberThreats) {
        await prisma.cyberThreat.create({
            data: {
                id: ct.id,
                type: ct.type,
                severity: ct.severity,
                status: ct.status,
                targetBaseId: ct.targetBaseId,
                targetSystem: ct.targetSystem,
                sourceIP: ct.sourceIP,
                detectedAt: new Date(ct.detectedAt),
                title: ct.title,
                description: ct.description,
            },
        });
    }
}
