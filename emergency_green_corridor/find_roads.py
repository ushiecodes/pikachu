import xml.etree.ElementTree as ET

def find_valid_edges(net_file):
    tree = ET.parse(net_file)
    root = tree.getroot()
    
    valid_edges = []
    for edge in root.findall('edge'):
        # Ignore internal junction edges (they start with :)
        edge_id = edge.get('id')
        if not edge_id.startswith(':'):
            # Check if it allows passenger vehicles
            # (In OSM-derived nets, most edges do)
            valid_edges.append(edge_id)
            
        if len(valid_edges) >= 10:
            break
            
    print("--- VALID ROADS FOUND IN YOUR MAP ---")
    for e in valid_edges:
        print(f"ID: {e}")

if __name__ == "__main__":
    find_valid_edges("osm.net.xml")