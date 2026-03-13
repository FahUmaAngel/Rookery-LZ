-- CreateTable
CREATE TABLE "AircraftComponent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "aircraftId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "flightHours" REAL NOT NULL DEFAULT 0,
    "operationalHourLimit" REAL NOT NULL DEFAULT 4000,
    CONSTRAINT "AircraftComponent_aircraftId_fkey" FOREIGN KEY ("aircraftId") REFERENCES "Aircraft" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Aircraft" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "currentBaseId" TEXT NOT NULL,
    "targetBaseId" TEXT,
    "flightHours" REAL NOT NULL DEFAULT 0,
    "operationalHourLimit" REAL NOT NULL DEFAULT 4000,
    "maintenanceEta" DATETIME,
    CONSTRAINT "Aircraft_currentBaseId_fkey" FOREIGN KEY ("currentBaseId") REFERENCES "Airbase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Aircraft_targetBaseId_fkey" FOREIGN KEY ("targetBaseId") REFERENCES "Airbase" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Aircraft" ("currentBaseId", "designation", "flightHours", "id", "maintenanceEta", "role", "status", "targetBaseId", "type") SELECT "currentBaseId", "designation", "flightHours", "id", "maintenanceEta", "role", "status", "targetBaseId", "type" FROM "Aircraft";
DROP TABLE "Aircraft";
ALTER TABLE "new_Aircraft" RENAME TO "Aircraft";
CREATE UNIQUE INDEX "Aircraft_designation_key" ON "Aircraft"("designation");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
