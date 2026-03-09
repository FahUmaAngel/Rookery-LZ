import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = new Elysia();

app
    .use(cors())
    .get('/api/airbases', async () => {
        return await prisma.airbase.findMany({
            include: {
                aircraftAtBase: true,
                incidents: true,
            },
        });
    })
    .get('/api/airbases/:id', async ({ params: { id } }) => {
        return await prisma.airbase.findUnique({
            where: { id },
            include: {
                aircraftAtBase: true,
                incidents: true,
                warehouse: true,
                schedule: true,
            },
        });
    })
    .get('/api/aircraft', async () => {
        return await prisma.aircraft.findMany();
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
    .listen(3001);

console.log(`🚀 Server is running at http://localhost:3001`);
