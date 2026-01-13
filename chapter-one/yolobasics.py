from ultralytics import YOLO
import cv2

# model weights (nano, medium large)
# yolov8n --> nano model
model = YOLO('YoloWeights/yolov8n.pt')
results = model("chapter-one/Images/2.jpg")

def StaticImg(results):
    res = results[0]
    bb_result = res.plot()
    return cv2.imshow("YOLO Detection", bb_result)

StaticImg(results)
# to stop the image  0 -> unless the user inputs something, don't do anything
cv2.waitKey(0)
cv2.destroyAllWindows()
