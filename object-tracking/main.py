import cv2
import numpy as np
from ultralytics import YOLO
import supervision as sv
import time
import json
from collections import deque

# --- CONFIGURATION (720p) ---
VIDEO_SOURCE = 2 # Webcam
MODEL_NAME = "YoloWeights/best.pt"

# Emergency: Ambulance(0), Ambulance_108(1), Ambulance_SOL(2), Fire(7,8), Police(9)
EMERGENCY_CLASSES = [0, 1, 2, 7, 8, 9] 

# Traffic: Auto(3), Bike(4), Bus(5), Car(6), Tempo(10), Truck(11)
TRAFFIC_CLASSES = [3, 4, 5, 6, 10, 11]

# --- SCALED COORDINATES FOR 1280x720 ---
OUTGOING_LINE_START = sv.Point(200, 650)
OUTGOING_LINE_END = sv.Point(1100, 650)

INCOMING_ZONE_POLYGON = np.array([
    [450, 350],   # Top-Left
    [850, 350],   # Top-Right
    [1000, 600],  # Bottom-Right
    [300, 600]    # Bottom-Left
])

# --- SIREN DETECTOR LOGIC ---
class SirenDetector:
    def __init__(self, history_length=15, threshold=15):
        self.history = {} 
        self.max_len = history_length
        self.threshold = threshold

    def update(self, frame, detections):
        active_ids = []
        if detections.tracker_id is None:
            self.history.clear()
            return []

        # Filter: Only look at objects that are EMERGENCY VEHICLES
        relevant_indices = [
            i for i, class_id in enumerate(detections.class_id) 
            if class_id in EMERGENCY_CLASSES
        ]
        
        current_ids = set()
        for i in relevant_indices:
            tid = detections.tracker_id[i]
            current_ids.add(tid)
            
            # 1. Get Box
            x1, y1, x2, y2 = detections.xyxy[i].astype(int)
            h_img, w_img, _ = frame.shape
            x1, y1 = max(0, x1), max(0, y1)
            x2, y2 = min(w_img, x2), min(h_img, y2)
            
            # 2. Crop Top 30% (Lights)
            veh_h = y2 - y1
            if veh_h < 10 or (x2-x1) < 10: continue

            light_crop = frame[y1 : y1 + int(veh_h * 0.3), x1 : x2]
            if light_crop.size == 0: continue

            # 3. Avg Brightness
            gray = cv2.cvtColor(light_crop, cv2.COLOR_BGR2GRAY)
            avg_val = np.mean(gray)

            if tid not in self.history: 
                self.history[tid] = deque(maxlen=self.max_len)
            self.history[tid].append(avg_val)

            # 4. Check Variance
            if len(self.history[tid]) > 5: 
                if np.std(self.history[tid]) > self.threshold:
                    active_ids.append(tid)

        for tid in list(self.history.keys()):
            if tid not in current_ids:
                del self.history[tid]
        return active_ids

# --- DATA EXPORT ---
def send_data_to_json(incoming_count, avg_wait_time, outgoing_count, ambulance_alert):
    data = {
        "incoming_lane_occupancy": incoming_count,
        "average_wait_time": round(avg_wait_time, 2),
        "outgoing_vehicle_count": outgoing_count,
        "AMBULANCE_ALERT": ambulance_alert 
    }
    try:
        with open("traffic_data.json", "w") as f:
            json.dump(data, f)
    except Exception as e:
        print(f"Error writing JSON: {e}")

# --- MAIN EXECUTION ---
def main():
    # 1. Setup Camera (FORCE 1280x720)
    cap = cv2.VideoCapture(VIDEO_SOURCE)
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
    
    # Verify it actually worked
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    print(f"Camera running at: {width}x{height}")

    model = YOLO(MODEL_NAME)
    
    # 2. Setup Trackers
    # Ensure 'bytetrack_custom.yaml' is in your folder!
    tracker = sv.ByteTrack(lost_track_buffer=120) 
    
    siren_detector = SirenDetector(threshold=20)

    # 3. Zone Setup
    zone_polygon = sv.PolygonZone(polygon=INCOMING_ZONE_POLYGON)
    zone_annotator = sv.PolygonZoneAnnotator(zone=zone_polygon, color=sv.Color.RED, thickness=2)
    
    line_zone = sv.LineZone(start=OUTGOING_LINE_START, end=OUTGOING_LINE_END)
    line_annotator = sv.LineZoneAnnotator(thickness=2, text_thickness=1, text_scale=0.5)
    
    box_annotator = sv.BoxAnnotator()
    label_annotator = sv.LabelAnnotator()

    entry_times = {} 
    frame_count = 0

    print("System Started. Press 'q' to quit.")

    while True:
        ret, frame = cap.read()
        if not ret: break
        frame_count += 1
        
        # --- TRACKING ---
        results = model.track(frame, persist=True, tracker="object-tracking/bytetrack_custom.yaml", verbose=False)[0]
        detections = sv.Detections.from_ultralytics(results)
        
        # Filter Classes
        all_relevant_classes = TRAFFIC_CLASSES + EMERGENCY_CLASSES
        detections = detections[np.isin(detections.class_id, all_relevant_classes)]
        detections = tracker.update_with_detections(detections)

        # --- LOGIC ---
        active_siren_ids = siren_detector.update(frame, detections)
        ambulance_alert_status = len(active_siren_ids) > 0

        line_zone.trigger(detections=detections)
        is_in_zone = zone_polygon.trigger(detections=detections)
        
        current_time = time.time()
        incoming_cars_count = 0
        total_wait = 0
        labels = []

        for i, tracker_id in enumerate(detections.tracker_id):
            class_id = detections.class_id[i]
            label = f"#{tracker_id}"

            if class_id in EMERGENCY_CLASSES:
                if tracker_id in active_siren_ids:
                    label = "!!! SIREN !!!"
                else:
                    label = "Emergency"
            
            if is_in_zone[i]:
                incoming_cars_count += 1
                if tracker_id not in entry_times:
                    entry_times[tracker_id] = current_time
                duration = current_time - entry_times[tracker_id]
                total_wait += duration
                label += f" {int(duration)}s"
            else:
                if tracker_id in entry_times:
                    del entry_times[tracker_id]

            labels.append(label)

        avg_wait = total_wait / incoming_cars_count if incoming_cars_count > 0 else 0

        if frame_count % 10 == 0:
            send_data_to_json(incoming_cars_count, avg_wait, line_zone.out_count, ambulance_alert_status)

        # --- DRAW ---
        annotated_frame = frame.copy()
        annotated_frame = box_annotator.annotate(annotated_frame, detections=detections)
        annotated_frame = label_annotator.annotate(annotated_frame, detections=detections, labels=labels)
        line_annotator.annotate(frame=annotated_frame, line_counter=line_zone)
        zone_annotator.annotate(scene=annotated_frame)
        
        if ambulance_alert_status:
            cv2.putText(annotated_frame, "SIREN DETECTED", (50, 100), cv2.FONT_HERSHEY_SIMPLEX, 2, (0, 0, 255), 3)

        cv2.putText(annotated_frame, f"Wait: {avg_wait:.1f}s", (20, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        cv2.putText(annotated_frame, f"Zone: {incoming_cars_count}", (20, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

        cv2.imshow("Smart Traffic Control (720p)", annotated_frame)
        if cv2.waitKey(1) & 0xFF == ord('q'): break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
