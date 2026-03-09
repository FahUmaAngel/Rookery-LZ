-- CreateTable
CREATE TABLE "Airbase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "coordX" REAL NOT NULL,
    "coordY" REAL NOT NULL,
    "runwayStatus" TEXT NOT NULL,
    "fuelLevel" INTEGER NOT NULL DEFAULT 100,
    "personnelCount" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "Aircraft" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "currentBaseId" TEXT NOT NULL,
    "targetBaseId" TEXT,
    "flightHours" REAL NOT NULL DEFAULT 0,
    "maintenanceEta" DATETIME,
    CONSTRAINT "Aircraft_currentBaseId_fkey" FOREIGN KEY ("currentBaseId") REFERENCES "Airbase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Aircraft_targetBaseId_fkey" FOREIGN KEY ("targetBaseId") REFERENCES "Airbase" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Incident" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "baseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Incident_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES "Airbase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WarehouseItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "baseId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "currentStock" INTEGER NOT NULL DEFAULT 0,
    "maxStock" INTEGER NOT NULL,
    "unit" TEXT NOT NULL,
    "incomingEta" DATETIME,
    "incomingQuantity" INTEGER,
    CONSTRAINT "WarehouseItem_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES "Airbase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ScheduleEvent" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "baseId" TEXT NOT NULL,
    "aircraftId" TEXT,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "startTime" DATETIME NOT NULL,
    "endTime" DATETIME NOT NULL,
    "description" TEXT NOT NULL,
    CONSTRAINT "ScheduleEvent_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES "Airbase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ScheduleEvent_aircraftId_fkey" FOREIGN KEY ("aircraftId") REFERENCES "Aircraft" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Aircraft_designation_key" ON "Aircraft"("designation");
