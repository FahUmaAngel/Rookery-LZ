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
                    include: { components: true }
                },
                aircraftTarget: true,
                incidents: true,
            },
        });

        return bases.map((base: any) => ({
            ...base,
            coordinates: { x: base.coordX, y: base.coordY },
            aircraftCount: base.aircraftAtBase.length,
            maintenanceCount: base.aircraftAtBase.filter((a: any) => a.status === 'maintenance').length,
            incomingAircraft: base.aircraftTarget.length,
            outgoingAircraft: base.aircraftAtBase.filter((a: any) => !!a.targetBaseId).length,
        }));
    })
    .get('/api/airbases/:id', async ({ params: { id } }) => {
        const base = await prisma.airbase.findUnique({
            where: { id },
            include: {
                aircraftAtBase: {
                    include: { components: true }
                },
                aircraftTarget: true,
                incidents: true,
                warehouse: true,
                schedule: true,
            },
        });

        if (!base) return null;

        return {
            ...base,
            coordinates: { x: base.coordX, y: base.coordY },
            aircraftCount: base.aircraftAtBase.length,
            maintenanceCount: base.aircraftAtBase.filter((a: any) => a.status === 'maintenance').length,
            incomingAircraft: base.aircraftTarget.length,
            outgoingAircraft: base.aircraftAtBase.filter((a: any) => !!a.targetBaseId).length,
        };
    })
    .get('/api/aircraft', async () => {
        return await prisma.aircraft.findMany({
            include: { components: true },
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
    .listen(3002);

console.log(`🚀 Tactical Backend is running at http://localhost:3002`);
