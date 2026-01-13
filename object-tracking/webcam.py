import cv2

def check_resolution():
    # 0 is usually the default webcam. Change to 1 if you have an external one plugged in.
    source = 0 
    cap = cv2.VideoCapture(source)

    if not cap.isOpened():
        print(f"Error: Could not open webcam at index {source}")
        return

    # 1. Get Default Resolution
    default_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    default_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    print(f"--- DEFAULT SETTINGS ---")
    print(f"Resolution: {default_width}x{default_height}")
    
    # 2. Test Common Resolutions
    # Cameras often support specific 'standard' sizes. We try to force them.
    resolutions_to_test = [
        (1920, 1080), # Full HD
        (1280, 720),  # HD
        (640, 480),   # VGA
        (3840, 2160)  # 4K (Rare for basic webcams)
    ]

    print("\n--- SUPPORTED RESOLUTIONS TEST ---")
    for w, h in resolutions_to_test:
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, w)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, h)
        
        # Read back what the camera actually accepted
        actual_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        actual_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        
        status = "SUCCESS" if actual_w == w and actual_h == h else f"Failed (Got {actual_w}x{actual_h})"
        print(f"Requested {w}x{h} -> {status}")

    cap.release()

if __name__ == "__main__":
    check_resolution()
