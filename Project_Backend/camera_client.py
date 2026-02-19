import cv2
import requests

url = "http://127.0.0.1:8000/predict"

cap = cv2.VideoCapture(0)

while True:
    ret, frame = cap.read()
    if not ret:
        break

    _, img_encoded = cv2.imencode(".jpg", frame)

    try:
        response = requests.post(
            url,
            files={"file": ("frame.jpg", img_encoded.tobytes(), "image/jpeg")}
        )
        print(response.json())
    except Exception as e:
        print("Error:", e)

    cv2.imshow("Camera", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
