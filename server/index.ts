import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { PrismaClient } from '@prisma/client';
import { node } from '@elysiajs/node';
import 'dotenv/config';

if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in environment variables');
}

const prisma = new PrismaClient();
const app = new Elysia({ adapter: node() });

app
    .use(cors())
    .get('/', () => ({ message: 'Lookery-LZ Tactical Backend is running', port: 3002 }))
    .get('/api/health', () => ({ status: 'ok', database: !!process.env.DATABASE_URL }))
    .get('/api/airbases', async () => {
        const bases = await prisma.airbase.findMany({
            include: {
                aircraftAtBase: {
                    include: { components: { include: { anomaly: true } } }
                },
                aircraftTarget: true,
                incidents: true,
                warehouse: true,
            },
        });

        return bases.map((base: any) => {
            const fuelItems = base.warehouse.filter((item: any) => 
                item.name.toLowerCase().includes('fuel')
            );
            
            let fuelLevel = base.fuelLevel;
            if (fuelItems.length > 0) {
                const current = fuelItems.reduce((acc: number, item: any) => acc + item.currentStock, 0);
                const max = fuelItems.reduce((acc: number, item: any) => acc + item.maxStock, 0);
                fuelLevel = Math.round((current / max) * 100);
            }

            // Phase 2: Department-Based Capacity Model
            const totalPersonnel = base.personnelCount;
            
            // 1. Baseline Base Roles (Non-Aircraft)
            const baseCommand = Math.floor(totalPersonnel * 0.10);
            const logistics = Math.floor(totalPersonnel * 0.20);
            const securityQrf = Math.floor(totalPersonnel * 0.30);
            
            // 2. Aircraft Operations Departments
            const opsPool = Math.max(0, totalPersonnel - (baseCommand + logistics + securityQrf));
            const lineDept = Math.floor(opsPool * 0.50);
            const maintDept = Math.floor(opsPool * 0.30);
            const specDept = Math.floor(opsPool * 0.20);
            
            // Calculate capacities
            const lineCapacity = Math.floor(lineDept / 3);
            const maintCapacity = Math.floor(maintDept / 5);
            const specCapacity = Math.floor(specDept / 8);
            
            // 3. Current Utilization
            const operationalAircraft = base.aircraftAtBase.filter((a: any) => a.status === 'operational').length;
            const maintenanceAircraft = base.aircraftAtBase.filter((a: any) => a.status === 'maintenance').length;
            const groundedAircraft = base.aircraftAtBase.filter((a: any) => a.status === 'grounded').length;

            const deployedLine = operationalAircraft * 3;
            const deployedMaint = maintenanceAircraft * 5;
            const deployedSpec = groundedAircraft * 8;
            
            const deployedPersonnel = baseCommand + logistics + securityQrf + deployedLine + deployedMaint + deployedSpec;
            const availablePersonnel = Math.max(0, totalPersonnel - deployedPersonnel);

            return {
                ...base,
                coordinates: { x: base.coordX, y: base.coordY },
                aircraftCount: base.aircraftAtBase.length,
                maintenanceCount: maintenanceAircraft,
                incomingAircraft: base.aircraftTarget.length,
                outgoingAircraft: base.aircraftAtBase.filter((a: any) => !!a.targetBaseId).length,
                fuelLevel,
                baseCommand,
                logistics,
                securityQrf,
                lineDept,
                maintDept,
                specDept,
                lineCapacity,
                maintCapacity,
                specCapacity,
                deployedLine,
                deployedMaint,
                deployedSpec,
                deployedPersonnel,
                availablePersonnel,
            };
        });
    })
    .get('/api/airbases/:id', async ({ params: { id } }) => {
        const base = await prisma.airbase.findUnique({
            where: { id },
            include: {
                aircraftAtBase: {
                    include: { components: { include: { anomaly: true } } }
                },
                aircraftTarget: true,
                incidents: true,
                warehouse: true,
                schedule: true,
            },
        });

        if (!base) return null;

        const fuelItems = base.warehouse.filter((item: any) => 
            item.name.toLowerCase().includes('fuel')
        );
        
        let fuelLevel = base.fuelLevel;
        if (fuelItems.length > 0) {
            const current = fuelItems.reduce((acc: number, item: any) => acc + item.currentStock, 0);
            const max = fuelItems.reduce((acc: number, item: any) => acc + item.maxStock, 0);
            fuelLevel = Math.round((current / max) * 100);
        }

        // Phase 2: Department-Based Capacity Model
        const totalPersonnel = base.personnelCount;
        
        // 1. Baseline Base Roles (Non-Aircraft)
        const baseCommand = Math.floor(totalPersonnel * 0.10);
        const logistics = Math.floor(totalPersonnel * 0.20);
        const securityQrf = Math.floor(totalPersonnel * 0.30);
        
        // 2. Aircraft Operations Departments
        const opsPool = Math.max(0, totalPersonnel - (baseCommand + logistics + securityQrf));
        const lineDept = Math.floor(opsPool * 0.50);
        const maintDept = Math.floor(opsPool * 0.30);
        const specDept = Math.floor(opsPool * 0.20);
        
        // Calculate capacities
        const lineCapacity = Math.floor(lineDept / 3);
        const maintCapacity = Math.floor(maintDept / 5);
        const specCapacity = Math.floor(specDept / 8);
        
        // 3. Current Utilization
        const operationalAircraft = base.aircraftAtBase.filter((a: any) => a.status === 'operational').length;
        const maintenanceAircraft = base.aircraftAtBase.filter((a: any) => a.status === 'maintenance').length;
        const groundedAircraft = base.aircraftAtBase.filter((a: any) => a.status === 'grounded').length;

        const deployedLine = operationalAircraft * 3;
        const deployedMaint = maintenanceAircraft * 5;
        const deployedSpec = groundedAircraft * 8;
        
        const deployedPersonnel = baseCommand + logistics + securityQrf + deployedLine + deployedMaint + deployedSpec;
        const availablePersonnel = Math.max(0, totalPersonnel - deployedPersonnel);

        return {
            ...base,
            coordinates: { x: base.coordX, y: base.coordY },
            aircraftCount: base.aircraftAtBase.length,
            maintenanceCount: maintenanceAircraft,
            incomingAircraft: base.aircraftTarget.length,
            outgoingAircraft: base.aircraftAtBase.filter((a: any) => !!a.targetBaseId).length,
            fuelLevel,
            baseCommand,
            logistics,
            securityQrf,
            lineDept,
            maintDept,
            specDept,
            lineCapacity,
            maintCapacity,
            specCapacity,
            deployedLine,
            deployedMaint,
            deployedSpec,
            deployedPersonnel,
            availablePersonnel,
        };
    })
    .get('/api/aircraft', async () => {
        return await prisma.aircraft.findMany({
            include: { components: { include: { anomaly: true } } },
        });
    })
    .get('/api/incidents', async () => {
        return await prisma.incident.findMany({
            orderBy: { createdAt: 'desc' },
        });
    })
    .get('/api/warehouse', async () => {
        return await prisma.warehouseItem.findMany();
    })
    .get('/api/schedule', async () => {
        return await prisma.scheduleEvent.findMany({
            orderBy: { startTime: 'asc' },
        });
    })
    .get('/api/cyber-threats', async () => {
        return await prisma.cyberThreat.findMany({
            orderBy: { detectedAt: 'desc' },
        });
    })
    .get('/api/notifications', async () => {
        return await prisma.notification.findMany({
            orderBy: { timestamp: 'desc' },
        });
    })
    .get('/api/incidents/:id/analysis', async ({ params: { id } }) => {
        const incident = await prisma.incident.findUnique({
            where: { id: parseInt(id) },
            include: { base: true },
        });

        if (!incident) return { error: 'Incident not found' };

        // Rule-based AI analysis engine
        const text = `${incident.title} ${incident.description}`.toLowerCase();

        // Detect affected systems via keyword matching
        const systemKeywords: Record<string, string[]> = {
            'HYDRAULICS': ['hydraulic', 'hyd', 'fluid pressure', 'actuator'],
            'ENGINE': ['engine', 'turbine', 'thrust', 'compressor', 'afterburner', 'power plant'],
            'AVIONICS': ['radar', 'avionics', 'sensor', 'display', 'navigation', 'nav system', 'comms', 'radio'],
            'FUEL SYSTEM': ['fuel', 'tank', 'refuel', 'leak', 'petroleum', 'jp-'],
            'RUNWAY': ['runway', 'taxiway', 'fod', 'surface', 'pavement', 'landing strip'],
            'LANDING GEAR': ['landing gear', 'wheel', 'tire', 'brake', 'strut'],
            'WEAPONS SYSTEM': ['weapons', 'ordnance', 'missile', 'munition', 'armament', 'pylon'],
            'STRUCTURAL': ['fuselage', 'wing', 'structural', 'crack', 'fatigue', 'corrosion', 'airframe'],
            'ELECTRICAL': ['electrical', 'generator', 'battery', 'wiring', 'power supply', 'circuit'],
            'COMMUNICATIONS': ['communication', 'radio', 'frequency', 'uplink', 'datalink'],
            'PERSONNEL': ['personnel', 'crew', 'pilot', 'injury', 'medical', 'staffing'],
            'PERIMETER SECURITY': ['security', 'perimeter', 'intrusion', 'breach', 'unauthorized'],
        };

        const affectedSystems: string[] = [];
        for (const [system, keywords] of Object.entries(systemKeywords)) {
            if (keywords.some(kw => text.includes(kw))) {
                affectedSystems.push(system);
            }
        }
        if (affectedSystems.length === 0) affectedSystems.push('GENERAL OPERATIONS');

        // Generate severity assessment
        const severityAssessments: Record<string, { level: string; reasoning: string }> = {
            critical: {
                level: 'CRITICAL',
                reasoning: `This incident poses an immediate threat to operational capability at ${incident.base.name}. Immediate command attention and resource allocation required.`,
            },
            high: {
                level: 'HIGH',
                reasoning: `Significant operational impact detected at ${incident.base.name}. This incident may degrade mission readiness if not addressed within the next operational cycle.`,
            },
            medium: {
                level: 'MEDIUM',
                reasoning: `Moderate impact on operations at ${incident.base.name}. Standard response procedures should be sufficient, but monitor for escalation.`,
            },
            low: {
                level: 'LOW',
                reasoning: `Minor operational impact at ${incident.base.name}. Can be addressed during normal maintenance windows without affecting current operations.`,
            },
        };

        const severityAssessment = severityAssessments[incident.severity] || severityAssessments.medium;

        // Generate response actions based on severity + affected systems
        const actions: { priority: string; action: string; detail: string }[] = [];

        if (incident.severity === 'critical' || incident.severity === 'high') {
            actions.push({
                priority: 'IMMEDIATE',
                action: 'Alert base commander and operations duty officer',
                detail: `Notify ${incident.base.name} command post of ${incident.severity.toUpperCase()} incident status. Initiate situation briefing.`,
            });
        }

        if (affectedSystems.includes('HYDRAULICS') || affectedSystems.includes('ENGINE') || affectedSystems.includes('LANDING GEAR')) {
            actions.push({
                priority: 'IMMEDIATE',
                action: 'Ground affected aircraft pending inspection',
                detail: 'Suspend flight operations for the affected aircraft type until maintenance assessment is complete. Issue NOTAM if required.',
            });
            actions.push({
                priority: 'HIGH',
                action: 'Deploy maintenance team for technical assessment',
                detail: 'Assign qualified technicians to inspect the affected systems. Prepare component replacement kits from warehouse.',
            });
        }

        if (affectedSystems.includes('RUNWAY')) {
            actions.push({
                priority: 'IMMEDIATE',
                action: 'Restrict runway operations',
                detail: 'Limit or close runway access until FOD sweep or surface assessment is completed. Divert incoming traffic to alternate bases.',
            });
        }

        if (affectedSystems.includes('FUEL SYSTEM')) {
            actions.push({
                priority: 'IMMEDIATE',
                action: 'Isolate fuel system and deploy hazmat team',
                detail: 'Shut down fuel distribution. Establish safety perimeter. Begin environmental containment procedures.',
            });
        }

        if (affectedSystems.includes('PERSONNEL')) {
            actions.push({
                priority: 'IMMEDIATE',
                action: 'Activate medical response team',
                detail: 'Deploy base medical personnel to the incident site. Prepare medevac if severity warrants.',
            });
        }

        if (affectedSystems.includes('PERIMETER SECURITY')) {
            actions.push({
                priority: 'IMMEDIATE',
                action: 'Activate security alert protocol',
                detail: 'Increase guard force posture. Deploy rapid response team to affected sector. Verify access logs.',
            });
        }

        if (affectedSystems.includes('AVIONICS') || affectedSystems.includes('COMMUNICATIONS')) {
            actions.push({
                priority: 'HIGH',
                action: 'Run diagnostics on affected systems',
                detail: 'Initiate built-in test equipment (BITE) checks. Verify backup communication pathways are operational.',
            });
        }

        if (affectedSystems.includes('WEAPONS SYSTEM')) {
            actions.push({
                priority: 'HIGH',
                action: 'Secure ordnance and notify weapons safety officer',
                detail: 'Implement weapons safety procedures. Verify all ordnance is in safe configuration. Restrict access to weapons storage.',
            });
        }

        // Always add monitoring and reporting actions
        actions.push({
            priority: incident.severity === 'critical' ? 'HIGH' : 'STANDARD',
            action: 'Establish continuous monitoring and reporting',
            detail: `Set up ${incident.severity === 'critical' || incident.severity === 'high' ? '30-minute' : '2-hour'} situation reports to command. Document all actions taken.`,
        });

        if (!incident.resolved) {
            actions.push({
                priority: 'STANDARD',
                action: 'Prepare resource reallocation plan',
                detail: `Assess impact on ${incident.base.name} operational capacity. Coordinate with adjacent bases for potential asset redistribution.`,
            });
        }

        // Simulate AI processing delay for realism
        await new Promise(resolve => setTimeout(resolve, 800));

        return {
            incidentId: incident.id,
            baseName: incident.base.name,
            severityAssessment,
            affectedSystems,
            recommendedActions: actions,
            riskSummary: incident.severity === 'critical' || incident.severity === 'high'
                ? `High-priority incident at ${incident.base.name} affecting ${affectedSystems.join(', ')}. Immediate intervention recommended to prevent degradation of operational readiness.`
                : `Manageable incident at ${incident.base.name}. Affected systems: ${affectedSystems.join(', ')}. Standard procedures should contain impact.`,
            analyzedAt: new Date().toISOString(),
        };
    })

    // ── Simulation Mutation Endpoints ──────────────────────────────────────

    // Create a new incident (used by simulation engine)
    .post('/api/incidents', async ({ body }: { body: any }) => {
        const incident = await prisma.incident.create({
            data: {
                baseId: body.baseId,
                title: body.title,
                description: body.description,
                severity: body.severity,
                resolved: false,
            },
        });
        return incident;
    })

    // Create a new notification
    .post('/api/notifications', async ({ body }: { body: any }) => {
        const notification = await prisma.notification.create({
            data: {
                type: body.type,
                title: body.title,
                message: body.message,
                read: false,
            },
        });
        return notification;
    })

    // Create a new schedule event
    .post('/api/schedule', async ({ body }: { body: any }) => {
        const event = await prisma.scheduleEvent.create({
            data: {
                baseId: body.baseId,
                aircraftId: body.aircraftId,
                title: body.title,
                type: body.type,
                startTime: new Date(body.startTime),
                endTime: new Date(body.endTime),
                description: body.description,
                location: body.location,
            },
        });
        return event;
    })

    // Resolve an incident
    .patch('/api/incidents/:id/resolve', async ({ params: { id } }: { params: { id: string } }) => {
        const incident = await prisma.incident.update({
            where: { id: parseInt(id) },
            data: { resolved: true },
        });
        return incident;
    })

    // Update aircraft status (ground, put in maintenance, make operational, etc.)
    .patch('/api/aircraft/:id', async ({ params: { id }, body }: { params: { id: string }; body: any }) => {
        const data: any = {};
        if (body.status !== undefined) data.status = body.status;
        if (body.flightHours !== undefined) data.flightHours = body.flightHours;
        if (body.currentBaseId !== undefined) data.currentBaseId = body.currentBaseId;
        if (body.targetBaseId !== undefined) data.targetBaseId = body.targetBaseId;
        if (body.maintenanceEta !== undefined) data.maintenanceEta = body.maintenanceEta ? new Date(body.maintenanceEta) : null;

        const aircraft = await prisma.aircraft.update({
            where: { id },
            data,
            include: { components: { include: { anomaly: true } } },
        });
        return aircraft;
    })

    // Update airbase fuel level / status
    .patch('/api/airbases/:id', async ({ params: { id }, body }: { params: { id: string }; body: any }) => {
        const data: any = {};
        if (body.fuelLevel !== undefined) data.fuelLevel = body.fuelLevel;
        if (body.status !== undefined) data.status = body.status;
        if (body.runwayStatus !== undefined) data.runwayStatus = body.runwayStatus;

        const base = await prisma.airbase.update({
            where: { id },
            data,
        });
        return base;
    })

    // Update warehouse stock levels
    .patch('/api/warehouse/:id', async ({ params: { id }, body }: { params: { id: string }; body: any }) => {
        const data: any = {};
        if (body.currentStock !== undefined) data.currentStock = body.currentStock;

        const item = await prisma.warehouseItem.update({
            where: { id: parseInt(id) },
            data,
        });
        return item;
    })

    // Reset simulation — restore database to seed state
    .post('/api/simulation/reset', async () => {
        // Delete all data and re-seed from known state
        await prisma.notification.deleteMany();
        await prisma.cyberThreat.deleteMany();
        await prisma.incident.deleteMany();
        await prisma.scheduleEvent.deleteMany();
        await prisma.warehouseItem.deleteMany();
        await prisma.componentAnomaly.deleteMany();
        await prisma.aircraftComponent.deleteMany();
        await prisma.aircraft.deleteMany();
        await prisma.airbase.deleteMany();

        // Re-run seed inline (import seed data)
        const { seedDatabase } = await import('../prisma/seed-fn');
        await seedDatabase(prisma);

        return { status: 'ok', message: 'Simulation reset to initial state' };
    })
    .patch('/api/notifications/:id/read', async ({ params: { id } }) => {
        return await prisma.notification.update({
            where: { id },
            data: { read: true },
        });
    })
    .post('/api/notifications/read-all', async () => {
        await prisma.notification.updateMany({
            data: { read: true },
        });
        return { status: 'ok' };
    })
    .delete('/api/notifications/:id', async ({ params: { id } }) => {
        await prisma.notification.delete({
            where: { id },
        });
        return { status: 'ok' };
    })

    .listen(3002);

console.log(`🚀 Tactical Backend is running at http://localhost:3002`);
