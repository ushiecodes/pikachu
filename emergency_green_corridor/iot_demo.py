import os
import sys
import traci
import math
import time

# --- CONFIGURATION (Using your confirmed working road) ---
WORKING_EDGE = "-1103506633" 
TLS_BIRLA = "cluster_2791844221_2791863377_3132758999_3132759000_#1more"

DIST_THRESHOLD = 400   # Detection range in meters
DEMO_SPEED = 0.15      # Slow motion for presentation

def get_dist(v_id, j_id):
    try:
        v_pos = traci.vehicle.getPosition(v_id)
        j_pos = traci.junction.getPosition(j_id)
        return math.dist(v_pos, j_pos)
    except: return 9999

def run():
    print(f"--- IoT GREEN CORRIDOR ONLINE ---")
    step = 0
    preemption_active = False

    while step < 1000:
        traci.simulationStep()
        time.sleep(DEMO_SPEED)

        # 1. Spawn Background Traffic (Yellow Cars)
        if step % 15 == 0 and step < 150:
            veh_id = f"car_{step}"
            traci.route.add(f"route_{step}", [WORKING_EDGE])
            traci.vehicle.add(veh_id, f"route_{step}", typeID="car")
            traci.vehicle.setColor(veh_id, (255, 255, 0))

        # 2. Spawn the Ambulance (Red Car) at Step 60
        if step == 60:
            traci.route.add("amb_route", [WORKING_EDGE])
            traci.vehicle.add("ambulance", "amb_route", typeID="emergency")
            traci.vehicle.setVehicleClass("ambulance", "emergency")
            traci.vehicle.setColor("ambulance", (255, 0, 0))
            traci.gui.trackVehicle("View #0", "ambulance") 

        # 3. IoT Detection & V2I Light Control
        veh_ids = traci.vehicle.getIDList()
        if "ambulance" in veh_ids:
            dist = get_dist("ambulance", TLS_BIRLA)
            
            if dist < DIST_THRESHOLD:
                # ACTUATE: Override Signal to Green (Phase 0)
                traci.trafficlight.setPhase(TLS_BIRLA, 0) 
                preemption_active = True
                if step % 5 == 0:
                    print(f"AMBULANCE DETECTED: {int(dist)}m -> TRIGGERING GREEN WAVE")
            elif preemption_active:
                # RESET: Return to Normal Adaptive Cycle
                traci.trafficlight.setProgram(TLS_BIRLA, "0")
                preemption_active = False

        step += 1
    traci.close()

if __name__ == "__main__":
    if 'SUMO_HOME' in os.environ:
        sys.path.append(os.path.join(os.environ['SUMO_HOME'], 'tools'))
    
    with open("iot.rou.xml", "w") as f:
        f.write('''<routes>
            <vType id="car" vClass="passenger" maxSpeed="10"/>
            <vType id="emergency" vClass="emergency" maxSpeed="15" guiShape="emergency"/>
        </routes>''')

    sumoCmd = ["sumo-gui", "-n", "osm.net.xml", "-r", "iot.rou.xml", "--start"]
    traci.start(sumoCmd)
    run()