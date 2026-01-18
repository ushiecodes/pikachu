import os
import sys
import traci
import math
import time

# --- CONFIGURATION ---
TLS_BIRLA = "cluster_2791844221_2791863377_3132758999_3132759000_#1more"
TLS_TITAN = "cluster_1328325064_2791830291_2791844233_2791844234"

# Use both edges you found earlier to see which one is the "Long Route"
START_EDGE_1 = "-307998621#0"
START_EDGE_2 = "274469361#1" 

def generate_routes():
    """Generates a fresh routes file to ensure no syntax errors"""
    print("Generating robust route file...")
    with open("routes.rou.xml", "w") as f:
        f.write(f"""<routes>
    <vType id="car" vClass="passenger" length="5.0" minGap="2.5" maxSpeed="10" color="yellow"/>
    <vType id="emergency" vClass="emergency" accel="2.0" decel="4.5" length="6.0" minGap="2.5" maxSpeed="8" color="red" guiShape="emergency">
        <param key="has.bluelight.device" value="true"/>
    </vType>

    <trip id="amb_1" type="emergency" depart="2" from="{START_EDGE_1}" />

    <trip id="amb_2" type="emergency" depart="15" from="{START_EDGE_2}" />

    <flow id="f1" type="car" begin="0" end="1000" number="50" from="{START_EDGE_1}" />
    <flow id="f2" type="car" begin="0" end="1000" number="50" from="{START_EDGE_2}" />
</routes>""")

def get_distance(veh_id, tls_id):
    try:
        v_x, v_y = traci.vehicle.getPosition(veh_id)
        j_x, j_y = traci.junction.getPosition(tls_id)
        return math.hypot(v_x - j_x, v_y - j_y)
    except:
        return 9999

def run():
    print("--- STARTING ROBUST DEMO ---")
    step = 0
    active_preemption = {TLS_BIRLA: False, TLS_TITAN: False}
    
    # FORCE Loop to run for 2000 steps (Prevents instant closing)
    while step < 2000:
        traci.simulationStep()
        
        # --- SLOW MOTION (0.1s per frame) ---
        time.sleep(0.1)

        # 1. SCAN FOR EV
        veh_ids = traci.vehicle.getIDList()
        target_junctions = []

        # Debug print if empty (to diagnose "No Traffic" issues)
        if step % 100 == 0 and len(veh_ids) == 0:
            print(f"Step {step}: Waiting for vehicles to spawn...")

        for veh_id in veh_ids:
            if traci.vehicle.getVehicleClass(veh_id) == "emergency":
                
                # Check Birla
                d_birla = get_distance(veh_id, TLS_BIRLA)
                if d_birla < 600:
                    target_junctions.append(TLS_BIRLA)
                    if step % 10 == 0:
                        print(f"EV '{veh_id}' Approaching Birla: {int(d_birla)}m")

                # Check Titan
                d_titan = get_distance(veh_id, TLS_TITAN)
                if d_titan < 600:
                    target_junctions.append(TLS_TITAN)
                    if step % 10 == 0:
                        print(f"EV '{veh_id}' Approaching Titan: {int(d_titan)}m")

        # 2. TRAFFIC LIGHT CONTROL
        for tls_id in [TLS_BIRLA, TLS_TITAN]:
            if tls_id in target_junctions:
                # Force Green (Phase 0)
                traci.trafficlight.setPhase(tls_id, 0)
                active_preemption[tls_id] = True
            elif active_preemption[tls_id]:
                # Reset to Normal
                traci.trafficlight.setProgram(tls_id, "0")
                active_preemption[tls_id] = False

        step += 1

    print("Simulation finished steps.")
    traci.close()

if __name__ == "__main__":
    if 'SUMO_HOME' in os.environ:
        sys.path.append(os.path.join(os.environ['SUMO_HOME'], 'tools'))
    
    generate_routes()
    
    # Launch GUI
    sumoCmd = ["sumo-gui", "-n", "osm.net.xml", "-r", "routes.rou.xml", "--start"]
    traci.start(sumoCmd)
    
    try:
        run()
    except Exception as e:
        print(f"CRASH: {e}")
    
    input("Press Enter to close the simulation window...")