import os
import sys
import traci
import time

# Picked one valid ID from your list
VALID_EDGE = "-1103506633" 

def run_test():
    print(f"--- ATTEMPTING TO SPAWN VEHICLE ON: {VALID_EDGE} ---")
    step = 0
    vehicle_spawned = False
    
    while step < 200:
        traci.simulationStep()
        
        if step == 10: # Wait a few steps for the engine to warm up
            try:
                # 1. Create a route that is just this single road
                traci.route.add("test_route", [VALID_EDGE])
                
                # 2. Add the car to that route
                traci.vehicle.add("test_car", "test_route", typeID="car")
                traci.vehicle.setColor("test_car", (255, 255, 0)) # Bright Yellow
                vehicle_spawned = True
                print("SUCCESS: Vehicle 'test_car' added to simulation!")
            except Exception as e:
                print(f"ERROR: {e}")

        # Auto-Zoom to the car once it's on the map
        if vehicle_spawned and step > 12:
            try:
                traci.gui.trackVehicle("View #0", "test_car")
                traci.gui.setZoom("View #0", 1000)
            except:
                pass
                
        time.sleep(0.1)
        step += 1
        
    traci.close()
    print("Test finished.")

if __name__ == "__main__":
    if 'SUMO_HOME' in os.environ:
        sys.path.append(os.path.join(os.environ['SUMO_HOME'], 'tools'))
    
    # Create the minimal route file needed to start
    with open("empty.rou.xml", "w") as f:
        f.write('<routes><vType id="car" vClass="passenger"/></routes>')

    # Launch SUMO
    sumoCmd = ["sumo-gui", "-n", "osm.net.xml", "-r", "empty.rou.xml", "--start"]
    traci.start(sumoCmd)
    run_test()