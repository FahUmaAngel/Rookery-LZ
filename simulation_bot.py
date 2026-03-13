import sqlite3
import time
import random
import logging
import os
import uuid
from datetime import datetime, timedelta

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - SIMULATION BOT - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# Path to the SQLite database
DB_PATH = os.path.join(os.path.dirname(__file__), "prisma", "dev.db")

def get_connection():
    return sqlite3.connect(DB_PATH)

def simulate_fuel_consumption(conn):
    """Gradually decrease fuel level for operational airbases."""
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, fuelLevel, status FROM Airbase WHERE status = 'operational'")
    bases = cursor.fetchall()
    
    for base in bases:
        base_id, name, current_fuel, status = base
        # If fuel is above 10, consume 1-5%
        if current_fuel > 10:
            consumption = random.randint(1, 5)
            new_fuel = max(0, current_fuel - consumption)
            cursor.execute("UPDATE Airbase SET fuelLevel = ? WHERE id = ?", (new_fuel, base_id))
            if new_fuel < current_fuel:
                 logger.info(f"[{name}] Fuel consumed: -{consumption}%. Current level: {new_fuel}%")
        elif current_fuel <= 10 and current_fuel > 0:
            logger.warning(f"[{name}] CRITICAL FUEL LEVEL: {current_fuel}%.")

    conn.commit()

def generate_random_incidents(conn):
    """Randomly generate incidents at airbases."""
    # 10% chance to generate an incident per interval
    if random.random() > 0.10:
        return

    cursor = conn.cursor()
    cursor.execute("SELECT id, name FROM Airbase")
    bases = cursor.fetchall()
    
    if not bases:
        return

    # Pick a random base
    base = random.choice(bases)
    base_id, name = base

    incidents = [
        ("Communications array degraded", "Temporary loss of secure datalink", "medium"),
        ("Minor runway debris", "Wildlife strike on runway requires sweep", "low"),
        ("Radar system failure", "Primary approach radar offline", "critical"),
        ("Generator fault", "Backup power engaged due to generator failure", "high"),
        ("Weather warning", "Approaching storm system limiting visibility", "medium")
    ]

    title, desc, severity = random.choice(incidents)
    
    # Prisma SQLite expects DateTime as milliseconds since epoch (integer)
    now_ms = int(time.time() * 1000)

    cursor.execute(
        """
        INSERT INTO Incident (baseId, title, description, severity, resolved, createdAt)
        VALUES (?, ?, ?, ?, 0, ?)
        """,
        (base_id, title, desc, severity, now_ms)
    )
    conn.commit()
    logger.warning(f"🚨 INCIDENT at [{name}]: {title} ({severity.upper()})")

def process_aircraft_maintenance(conn):
    """Simulate maintenance resolution."""
    cursor = conn.cursor()
    # SQLite handles boolean true as 1, false as 0. 
    # But in prisma it's a string enum 'maintenance'
    cursor.execute("SELECT id, designation, currentBaseId FROM Aircraft WHERE status = 'maintenance'")
    aircrafts = cursor.fetchall()

    for aircraft in aircrafts:
        a_id, designation, base_id = aircraft
        # 20% chance maintenance is completed per tick
        if random.random() < 0.20:
            cursor.execute("UPDATE Aircraft SET status = 'operational' WHERE id = ?", (a_id,))
            logger.info(f"✈️ Aircraft {designation} maintenance COMPLETE. Status: OPERATIONAL.")
    
    conn.commit()


def generate_random_schedule_events(conn):
    """Randomly generate upcoming operations and inject them into the schedule."""
    # 15% chance to schedule a new event per interval
    if random.random() > 0.15:
        return

    cursor = conn.cursor()
    cursor.execute("SELECT id, name FROM Airbase")
    bases = cursor.fetchall()
    
    if not bases:
        return

    base = random.choice(bases)
    base_id, name = base

    event_templates = [
        {"type": "delivery", "title": "Ammunition Restock", "desc": "C-130 dropping JP-8 and AIM-120"},
        {"type": "arrival", "title": "JAS-39 Flight Arrival", "desc": "Rotational shift swap from F21 Luleå"},
        {"type": "departure", "title": "Recon Sortie", "desc": "Baltic Sea patrol departure flight"},
        {"type": "exercise", "title": "Base Defense Drill", "desc": "Alert scramble and perimeter defense exercise"},
        {"type": "maintenance", "title": "Radar Calibration", "desc": "Scheduled maintenance of primary tracking array"}
    ]

    template = random.choice(event_templates)
    
    # Schedule the event between 1 and 6 hours from now
    now_secs = time.time()
    hours_from_now = random.randint(1, 6)
    duration_hours = random.choice([0.5, 1, 2, 4])
    
    start_time_secs = now_secs + (hours_from_now * 3600)
    end_time_secs = start_time_secs + (duration_hours * 3600)
    
    event_id = f"evt-sim-{uuid.uuid4().hex[:8]}"

    # SQLite Prisma datetime is stored as epoch milliseconds integer
    cursor.execute(
        """
        INSERT INTO ScheduleEvent (id, baseId, title, description, type, startTime, endTime)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            event_id,
            base_id, 
            template["title"], 
            template["desc"], 
            template["type"], 
            int(start_time_secs * 1000), 
            int(end_time_secs * 1000)
        )
    )
    conn.commit()
    logger.info(f"📅 SCHEDULED at [{name}]: {template['title']} ({template['type'].upper()}) starting in {hours_from_now} hours.")


def main():
    logger.info("Initializing Lookery-LZ Python Simulation Bot...")
    if not os.path.exists(DB_PATH):
        logger.error(f"Database not found at {DB_PATH}. Please ensure you ran 'npx prisma db push' or 'seed'.")
        return

    logger.info("Connected to database. Listening for tactical updates...")

    while True:
        try:
            conn = get_connection()
            
            # 1. Simulate fuel burning at active bases
            simulate_fuel_consumption(conn)
            
            # 2. Randomly create new incidents
            generate_random_incidents(conn)
            
            # 3. Process ongoing maintenance
            process_aircraft_maintenance(conn)
            
            # 4. Generate random schedule events
            generate_random_schedule_events(conn)

            conn.close()
            
            # Wait for 10 seconds before the next simulation tick
            time.sleep(10)
            
        except Exception as e:
            logger.error(f"Error in simulation loop: {e}")
            time.sleep(5)

if __name__ == "__main__":
    main()
