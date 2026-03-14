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

def create_notification(conn, type, title, message):
    """Helper to create a persistent notification in the database."""
    cursor = conn.cursor()
    now_ms = int(time.time() * 1000)
    notif_id = str(uuid.uuid4())
    cursor.execute(
        """
        INSERT INTO Notification (id, type, title, message, timestamp, read)
        VALUES (?, ?, ?, ?, ?, 0)
        """,
        (notif_id, type, title, message, now_ms)
    )
    conn.commit()

def reset_database():
    """Reset the database to its initial state using Prisma seeding."""
    logger.info("Resetting database to initial state...")
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Clear all dynamic and static tables to be re-seeded
        tables = [
            "Notification", "CyberThreat", "Incident", "ScheduleEvent", 
            "WarehouseItem", "ComponentAnomaly", "AircraftComponent", 
            "Aircraft", "Airbase"
        ]
        
        for table in tables:
            cursor.execute(f"DELETE FROM {table}")
        
        conn.commit()
        conn.close()
        
        # Run prisma seed to re-populate
        import subprocess
        logger.info("Running database seed...")
        subprocess.run(["npx", "prisma", "db", "seed"], check=True, capture_output=True)
        logger.info("Database reset and seeding successful.")
        
    except Exception as e:
        logger.error(f"Failed to reset database: {e}")

def simulate_fuel_consumption(conn):
    """Gradually decrease fuel level for operational airbases."""
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, fuelLevel, status FROM Airbase WHERE status = 'operational'")
    bases = cursor.fetchall()
    
    for base in bases:
        base_id, name, current_fuel, status = base
        if current_fuel > 10:
            consumption = random.randint(1, 4)
            new_fuel = max(0, current_fuel - consumption)
            cursor.execute("UPDATE Airbase SET fuelLevel = ? WHERE id = ?", (new_fuel, base_id))
        elif current_fuel <= 10 and current_fuel > 0:
            logger.warning(f"[{name}] CRITICAL FUEL LEVEL: {current_fuel}%.")
            create_notification(conn, "system", "Critical Fuel Warning", f"Airbase {name} is at {current_fuel}% fuel capacity.")

    conn.commit()

def generate_random_incidents(conn):
    """Randomly generate incidents at airbases."""
    if random.random() > 0.15: # Increased frequency
        return

    cursor = conn.cursor()
    cursor.execute("SELECT id, name FROM Airbase")
    bases = cursor.fetchall()
    
    if not bases: return

    base = random.choice(bases)
    base_id, name = base

    incidents = [
        ("Communications array degraded", "Temporary loss of secure datalink", "medium"),
        ("Minor runway debris", "Wildlife strike on runway requires sweep", "low"),
        ("Radar system failure", "Primary approach radar offline", "critical"),
        ("Generator fault", "Backup power engaged due to generator failure", "high"),
        ("Weather warning", "Approaching storm system limiting visibility", "medium"),
        ("Unauthorized perimeter breach", "Motion sensors triggered in Sector 4", "high"),
        ("Fuel pump malfunction", "Transfer from storage tanks halted", "medium"),
        ("Hydraulic leak detected", "Pool of fluid found in Hangar 3", "low"),
        ("Personnel shortage", "Flu outbreak affecting ground crew readiness", "medium"),
        ("GPS spoofing detected", "Local navigational signals compromised", "critical")
    ]

    title, desc, severity = random.choice(incidents)
    now_ms = int(time.time() * 1000)

    cursor.execute(
        "INSERT INTO Incident (baseId, title, description, severity, resolved, createdAt) VALUES (?, ?, ?, ?, 0, ?)",
        (base_id, title, desc, severity, now_ms)
    )
    conn.commit()
    logger.warning(f"🚨 INCIDENT at [{name}]: {title}")
    create_notification(conn, "incident", title, f"Reported at {name}: {desc}")

def generate_cyber_attacks(conn):
    """Randomly generate cyber threats."""
    if random.random() > 0.50:
        return

    types = [
        ("intrusion", "Unauthorized Access Attempt", "Brute-force login on defensive comms gateway detected.", "critical"),
        ("ddos", "Inbound Traffic Spike", "Large scale flood targeting primary API gateway.", "high"),
        ("malware", "System Anomaly", "Unusual CPU spikes in SCADA network control units.", "critical"),
        ("reconnaissance", "Network Scan", "Detailed port scanning detected from unknown external IP.", "medium"),
        ("jamming", "Signal Interference", "Localized RF noise blocking tactical frequencies.", "high")
    ]
    
    type_key, title, desc, severity = random.choice(types)
    threat_id = str(uuid.uuid4())
    now_ms = int(time.time() * 1000)
    
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO CyberThreat (id, type, severity, status, targetSystem, sourceIP, detectedAt, title, description)
        VALUES (?, ?, ?, 'active', 'Tactical Network', 'UNDISCLOSED', ?, ?, ?)
        """,
        (threat_id, type_key, severity, now_ms, title, desc)
    )
    conn.commit()
    logger.error(f"💻 CYBER ATTACK: {title} ({severity.upper()})")
    create_notification(conn, "security", title, desc)

def simulate_aircraft_movement(conn):
    """Simulate aircraft sorties, patrols, and returns."""
    cursor = conn.cursor()
    
    # 1. Start a new sortie for idle aircraft
    # Pick a random idle operational aircraft
    cursor.execute("SELECT id, designation, currentBaseId FROM Aircraft WHERE status = 'operational'")
    idle_aircraft = cursor.fetchall()
    
    if idle_aircraft and random.random() < 0.15:
        a_id, desig, base_id = random.choice(idle_aircraft)
        # Find potential target bases
        cursor.execute("SELECT id FROM Airbase WHERE id != ?", (base_id,))
        other_bases = cursor.fetchall()
        if other_bases:
            target_id = random.choice(other_bases)[0]
            cursor.execute("UPDATE Aircraft SET status = 'in-transit', targetBaseId = ? WHERE id = ?", (target_id, a_id))
            conn.commit()
            logger.info(f"🛫 SORTIE: {desig} departing {base_id} for {target_id}")
            create_notification(conn, "shipment", f"Sortie Launched: {desig}", f"Aircraft en route to target base {target_id}.")

    # 2. Progress in-transit aircraft
    cursor.execute("SELECT id, designation, targetBaseId FROM Aircraft WHERE status = 'in-transit'")
    flying = cursor.fetchall()
    
    for a_id, desig, target_id in flying:
        # 30% chance to arrive each tick
        if random.random() < 0.30:
            cursor.execute("UPDATE Aircraft SET status = 'operational', currentBaseId = ?, targetBaseId = NULL WHERE id = ?", (target_id, a_id))
            conn.commit()
            logger.info(f"🛬 ARRIVAL: {desig} landed at {target_id}")
            create_notification(conn, "shipment", f"Aircraft Arrived: {desig}", f"Landed safely at {target_id}.")

def process_aircraft_maintenance(conn):
    """Simulate maintenance resolution."""
    cursor = conn.cursor()
    cursor.execute("SELECT id, designation FROM Aircraft WHERE status = 'maintenance'")
    aircrafts = cursor.fetchall()

    for a_id, designation in aircrafts:
        if random.random() < 0.20:
            cursor.execute("UPDATE Aircraft SET status = 'operational' WHERE id = ?", (a_id,))
            logger.info(f"🔧 Aircraft {designation} maintenance COMPLETE.")
            create_notification(conn, "system", "Maintenance Complete", f"Aircraft {designation} is now back in service.")
    
    conn.commit()

def main():
    logger.info("Initializing Enhanced Lookery-LZ Simulation Bot...")
    if not os.path.exists(DB_PATH):
        logger.error(f"Database not found at {DB_PATH}.")
        return

    # Reset to initial state on startup
    reset_database()

    while True:
        try:
            conn = get_connection()
            
            simulate_fuel_consumption(conn)
            generate_random_incidents(conn)
            generate_cyber_attacks(conn)
            simulate_aircraft_movement(conn)
            process_aircraft_maintenance(conn)

            conn.close()
            time.sleep(10)
            
        except Exception as e:
            logger.error(f"Error in simulation loop: {e}")
            time.sleep(5)

if __name__ == "__main__":
    main()
