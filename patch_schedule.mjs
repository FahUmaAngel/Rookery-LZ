import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const patches = [
  { title: "JAS 39C Landing",    location: "Stand A-1",    flightNumber: "SAF-112" },
  { title: "TP 84 Departure",    location: "Stand C-3",    flightNumber: "SAF-840" },
  { title: "JAS 39C Maintenance",location: "Hangar 1",     flightNumber: null },
  { title: "Weapons Delivery",   location: "Shelter 4",    flightNumber: null },
  { title: "NH90 Maintenance",   location: "Hangar 2",     flightNumber: null },
  { title: "Fuel Tanker Arrival",location: "FARP Alpha",   flightNumber: null },
  { title: "JAS 39C Arrival",    location: "Revetment 2",  flightNumber: "SAF-113" },
];

async function main() {
  for (const p of patches) {
    const updated = await prisma.scheduleEvent.updateMany({
      where: { title: p.title },
      data: { location: p.location, flightNumber: p.flightNumber },
    });
    console.log(`Patched "${p.title}": ${updated.count} rows`);
  }
  await prisma.$disconnect();
  console.log('Done!');
}

main().catch(e => { console.error(e); process.exit(1); });
