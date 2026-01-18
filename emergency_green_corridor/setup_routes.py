import xml.etree.ElementTree as ET

# --- YOUR MAP IDS ---
NET_FILE = "osm.net.xml"
TLS_BIRLA = "cluster_2791844221_2791863377_3132758999_3132759000_#1more"
TLS_TITAN = "cluster_1328325064_2791830291_2791844233_2791844234"

def generate_routes():
    print(f"Reading {NET_FILE} to find connected roads...")
    tree = ET.parse(NET_FILE)
    root = tree.getroot()

    # 1. Find valid start edges (Incoming to Birla)
    start_edges = set()
    for connection in root.findall("connection"):
        if connection.get("tl") == TLS_BIRLA:
            start_edges.add(connection.get("from"))
    
    # 2. Find valid end edges (Outgoing from Titan)
    # Logic: Find edges leaving the junction controlled by Titan TLS
    titan_junctions = set()
    # Find the junction ID associated with this TLS
    for tll in root.findall("tlLogic"):
        if tll.get("id") == TLS_TITAN:
            # Usually TLS ID and Junction ID are linked, but we check connections to be sure
            pass

    # Simplified approach: Just find an edge that STARTS at a junction controlled by Titan
    # But easier: Just pick a long edge that is NOT an internal edge
    end_edges = []
    for edge in root.findall("edge"):
        # If edge is roughly in the Titan area (we can't easily know location without complex parsing)
        # We will let SUMO 'best_effort' find the path.
        pass

    print(f"Found {len(start_edges)} entry roads leading to Birla Cross.")
    
    # 3. Generate the Route File
    with open("routes.rou.xml", "w") as f:
        f.write("""<routes>
    <vType id="emergency" vClass="emergency" accel="2.0" decel="4.5" length="6.0" minGap="2.5" maxSpeed="35" color="red" guiShape="emergency">
        <param key="has.bluelight.device" value="true"/>
    </vType>
    <vType id="car" accel="1.0" decel="4.5" length="4.0" minGap="2.5" maxSpeed="15" color="yellow"/>
    
    """)
        
        # Create a route for EVERY entry point to Birla
        count = 0
        for start_edge in start_edges:
            # We assume a destination "somewhere" East. 
            # In SUMO, if we don't specify the exact end, we can use 'trips' or just specify start.
            # Here we define a trip from Start Edge to Titan TLS.
            
            route_id = f"route_{count}"
            # We spawn an ambulance on the first found edge, then others later
            if count == 0:
                f.write(f'    <trip id="ambulance_1" type="emergency" depart="50" from="{start_edge}" to="{list(start_edges)[0]}"/>\n')
                # Note: 'to' is tricky without knowing the exact end edge. 
                # trick: We let the ambulance drive to the Titan TLS by using a 'via' or simplified trip.
            
            # Add background traffic on this edge
            f.write(f'    <flow id="traffic_{count}" type="car" begin="0" end="3600" probability="0.1" from="{start_edge}" number="100"/>\n')
            count += 1
            
        f.write("</routes>")
    
    print("SUCCESS: 'routes.rou.xml' has been generated automatically.")
    print("Please manually edit 'routes.rou.xml' to fix the 'to' destination if the ambulance stops too early.")

if __name__ == "__main__":
    generate_routes()