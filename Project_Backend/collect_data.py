import cv2
import numpy as np
import os
import mediapipe as mp

gesture_name = input("Enter gesture name: ")

save_path = f"dataset/{gesture_name}"
os.makedirs(save_path, exist_ok=True)

mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.7
)

cap = cv2.VideoCapture(0)
count = 0

def extract_landmarks(frame):
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = hands.process(frame_rgb)

    if results.multi_hand_landmarks:
        hand_landmarks = results.multi_hand_landmarks[0]
        landmarks = []

        for lm in hand_landmarks.landmark:
            landmarks.append([lm.x, lm.y, lm.z])

        landmarks = np.array(landmarks)

        wrist = landmarks[0]
        landmarks = landmarks - wrist

        max_value = np.max(np.abs(landmarks))
        if max_value != 0:
            landmarks = landmarks / max_value

        return landmarks.flatten()

    return None


while True:
    ret, frame = cap.read()
    if not ret:
        break

    cv2.putText(frame, f"Samples: {count}", (10, 40),
                cv2.FONT_HERSHEY_SIMPLEX, 1, (0,255,0), 2)

    cv2.imshow("Collecting", frame)

    key = cv2.waitKey(1)

    if key == ord('c'):
        landmarks = extract_landmarks(frame)
        if landmarks is not None:
            np.save(f"{save_path}/{count}.npy", landmarks)
            count += 1
            print(f"Saved sample {count}")

    elif key == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
