import os
import sys
import traci
import xml.etree.ElementTree as ET
import math
import time
import random

# --- CONFIGURATION ---
NET_FILE = "osm.net.xml"
ROUTE_FILE = "routes.rou.xml"
# Paste your TLS IDs here exactly
TLS_BIRLA = "cluster_2791844221_2791863377_3132758999_3132759000_#1more"
TLS_TITAN = "cluster_1328325064_2791830291_2791844233_2791844234"

def find_valid_start_edge():
    """
    Parses the map to find a REAL road that feeds into the Birla Traffic Light.
    This guarantees the vehicle will spawn.
    """
    print(f"Scanning {NET_FILE} for valid start roads...")
    tree = ET.parse(NET_FILE)
    root = tree.getroot()

    valid_edges = []
    
    # Look for connections that go INTO the Traffic Light
    for connection in root.findall("connection"):
        if connection.get("tl") == TLS_BIRLA:
            edge_id = connection.get("from")
            # Ignore weird internal lanes (starting with :)
            if not edge_id.startswith(":"):
                valid_edges.append(edge_id)
    
    # Remove duplicates
    valid_edges = list(set(valid_edges))
    
    if not valid_edges:
        print("CRITICAL ERROR: No roads found connected to Birla Cross!")
        print("Check if your TLS ID is correct.")
        sys.exit(1)
        
    print(f"Found {len(valid_edges)} valid entry roads: {valid_edges}")
    # Pick the first one (usually the main road)
    return valid_edges[0]

def generate_routes(start_edge):
    print(f"Generating {ROUTE_FILE} using Start Edge: {start_edge}")
    with open(ROUTE_FILE, "w") as f:
        f.write(f"""<routes>
    <vType id="car" vClass="passenger" length="5.0" maxSpeed="12" color="yellow"/>
    <vType id="emergency" vClass="emergency" accel="2.5" decel="4.5" length="6.0" maxSpeed="12" color="red" guiShape="emergency">
        <param key="has.bluelight.device" value="true"/>
    </vType>

    <trip id="ambulance" type="emergency" depart="1" from="{start_edge}" />

    <flow id="traffic" type="car" begin="0" end="3600" number="100" from="{start_edge}" />
</routes>""")

def get_distance(veh_id, tls_id):
    try:
        v_x, v_y = traci.vehicle.getPosition(veh_id)
        j_x, j_y = traci.junction.getPosition(tls_id)
        return math.hypot(v_x - j_x, v_y - j_y)
    except:
        return 9999

def run():
    print("--- STARTING AUTO-CONFIGURED DEMO ---")
    step = 0
    active_preemption = {TLS_BIRLA: False, TLS_TITAN: False}
    
    # Wait loop to ensure we don't close instantly
    while step < 3000:
        traci.simulationStep()
        
        # Slow Motion for visibility
        time.sleep(0.1)

        veh_ids = traci.vehicle.getIDList()
        
        # DEBUG: Print status if empty
        if step < 10 and len(veh_ids) == 0:
            print(f"Step {step}: Waiting for vehicles... (If this persists >10, something is wrong)")
        elif step == 10 and len(veh_ids) > 0:
             print("SUCCESS: Vehicles have spawned!")

        target_junctions = []
        for veh_id in veh_ids:
            if traci.vehicle.getVehicleClass(veh_id) == "emergency":
                
                # Check Birla
                d_birla = get_distance(veh_id, TLS_BIRLA)
                if d_birla < 600:
                    target_junctions.append(TLS_BIRLA)
                    if step % 20 == 0:
                        print(f"EV Approaching Birla: {int(d_birla)}m -> GREEN")

                # Check Titan
                d_titan = get_distance(veh_id, TLS_TITAN)
                if d_titan < 600:
                    target_junctions.append(TLS_TITAN)
                    if step % 20 == 0:
                         print(f"EV Approaching Titan: {int(d_titan)}m -> GREEN")

        # Control Lights
        for tls in [TLS_BIRLA, TLS_TITAN]:
            if tls in target_junctions:
                traci.trafficlight.setPhase(tls, 0)
                active_preemption[tls] = True
            elif active_preemption[tls]:
                traci.trafficlight.setProgram(tls, "0")
                active_preemption[tls] = False

        step += 1
    
    traci.close()

if __name__ == "__main__":
    if 'SUMO_HOME' in os.environ:
        sys.path.append(os.path.join(os.environ['SUMO_HOME'], 'tools'))
    
    # 1. AUTO-DETECT THE CORRECT ROAD
    real_start_edge = find_valid_start_edge()
    
    # 2. GENERATE THE FILE
    generate_routes(real_start_edge)
    
    # 3. RUN
    sumoCmd = ["sumo-gui", "-n", NET_FILE, "-r", ROUTE_FILE]
    traci.start(sumoCmd)
    run()