import os
import sys
import traci
import math
import time
import csv

# --- CONFIGURATION ---
TLS_BIRLA = "cluster_2791844221_2791863377_3132758999_3132759000_#1more"
TLS_TITAN = "cluster_1328325064_2791830291_2791844233_2791844234"

# Increase range to ensure we catch it spawning
DIST_THRESHOLD = 1000   
DEMO_SPEED = 0.15       
LOG_FILE = "emergency_log.csv"

def get_dist(v_pos, j_pos):
    return math.sqrt((v_pos[0]-j_pos[0])**2 + (v_pos[1]-j_pos[1])**2)

def run():
    print(f"--- MONITORING START: Range {DIST_THRESHOLD}m ---")
    
    with open(LOG_FILE, mode='w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(["Step", "Vehicle_ID", "Junction", "Distance", "Status"])

        step = 0
        active_preemption = {TLS_BIRLA: False, TLS_TITAN: False}

        while step < 2000: # Force the sim to run for 2000 steps
            traci.simulationStep()
            time.sleep(DEMO_SPEED)
            
            veh_ids = traci.vehicle.getIDList()
            
            # Print status every 50 steps so you know it's working
            if step % 50 == 0:
                print(f"Step {step} | Total Vehicles: {len(veh_ids)}")
                sys.stdout.flush()

            current_targets = []
            for v_id in veh_ids:
                # Check if it's our ambulance or any emergency vehicle
                if traci.vehicle.getVehicleClass(v_id) == "emergency" or "amb" in v_id:
                    v_pos = traci.vehicle.getPosition(v_id)
                    
                    for j_id in [TLS_BIRLA, TLS_TITAN]:
                        j_pos = traci.junction.getPosition(j_id)
                        dist = get_dist(v_pos, j_pos)
                        
                        if dist < DIST_THRESHOLD:
                            current_targets.append(j_id)
                            writer.writerow([step, v_id, j_id[:10], round(dist, 2), "GREEN_CORRIDOR_ACTIVE"])
                            if step % 5 == 0:
                                print(f"!!! EV {v_id} DETECTED at {int(dist)}m -> FORCING GREEN on {j_id[:10]}")
                                sys.stdout.flush()

            # ACTUATE LIGHTS
            for j_id in [TLS_BIRLA, TLS_TITAN]:
                if j_id in current_targets:
                    traci.trafficlight.setPhase(j_id, 0)
                    active_preemption[j_id] = True
                elif active_preemption[j_id]:
                    traci.trafficlight.setProgram(j_id, "0")
                    active_preemption[j_id] = False
            
            step += 1

    traci.close()
    print(f"--- Simulation Ended. Data saved to {LOG_FILE} ---")

if __name__ == "__main__":
    if 'SUMO_HOME' in os.environ:
        sys.path.append(os.path.join(os.environ['SUMO_HOME'], 'tools'))
    
    # Use --ignore-route-errors to prevent the sim from stopping if the ambulance path breaks
    sumoCmd = ["sumo-gui", "-n", "osm.net.xml", "-r", "routes.rou.xml", 
               "--start", "--ignore-route-errors", "--quit-on-end"]
    traci.start(sumoCmd)
    run()