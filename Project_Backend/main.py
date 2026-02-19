from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import cv2
import joblib
import mediapipe as mp
import pyautogui
from collections import deque
import time
import json



app = FastAPI()
execution_enabled = True
pyautogui.FAILSAFE = False


with open("gesture_actions.json", "r") as f:
    gesture_actions = json.load(f)

class MappingUpdate(BaseModel):
    gesture: str
    action: str

@app.post("/update-mapping")
def update_mapping(data: MappingUpdate):
    gesture_actions[data.gesture] = data.action
    with open("gesture_actions.json", "w") as f:
        json.dump(gesture_actions, f, indent=4)
    return {"message": "Mapping updated"}

@app.post("/toggle-execution")
def toggle_execution():
    global execution_enabled
    execution_enabled = not execution_enabled
    return {"execution_enabled": execution_enabled}

# ---------------- CORS ----------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



model = joblib.load("knn_model.pkl")
label_map = joblib.load("label_map.pkl")

gesture_buffer = deque(maxlen=5)
last_action_time = 0
cooldown = 0.8
confidence_threshold = 0.6



mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.7
)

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

        return landmarks.flatten(), results

    return None, None



def perform_action(gesture, mp_results):

    action = gesture_actions.get(gesture)
    if not action:
        return

    screen_width, screen_height = pyautogui.size()

    if action == "move":
        if mp_results.multi_hand_landmarks:
            lm = mp_results.multi_hand_landmarks[0].landmark[8]
            x = int(lm.x * screen_width)
            y = int(lm.y * screen_height)
            pyautogui.moveTo(x, y)

    elif action == "left_click":
        pyautogui.click()

    elif action == "right_click":
        pyautogui.rightClick()

    elif action == "volume_up":
        pyautogui.press("volumeup")

    elif action == "volume_down":
        pyautogui.press("volumedown")

    elif action == "pause":
        pyautogui.press("space")

    elif action == "play":
        pyautogui.press("space")

    elif action == "alt_tab":
        pyautogui.hotkey("alt", "tab")



@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    global last_action_time

    contents = await file.read()
    np_arr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    if frame is None:
        return {"gesture": None}

    landmarks, mp_results = extract_landmarks(frame)

    if landmarks is None:
        return {"gesture": None}

    input_data = np.array(landmarks).reshape(1, -1)

    probabilities = model.predict_proba(input_data)[0]
    max_conf = np.max(probabilities)
    prediction = np.argmax(probabilities)

    if max_conf < confidence_threshold:
        return {"gesture": None}

    gesture_name = label_map.get(prediction, "Unknown")

  
    gesture_buffer.append(gesture_name)

    if len(gesture_buffer) < 5:
        return {"gesture": None}

    stable_gesture = max(set(gesture_buffer), key=gesture_buffer.count)

 
    current_time = time.time()

    if execution_enabled and current_time - last_action_time > cooldown:
        perform_action(stable_gesture, mp_results)
        last_action_time = current_time

    return {
        "gesture": stable_gesture,
        "confidence": float(max_conf)
    }




"""


right click - 3 finger up   , left click -  1 finger  up , 
move - 2 finger up / peace sign, move tab (alt+tab)- vertical palm / karate chop hold , 
volume up - thumbs up  , volume down - thumbs down 
pause - open fist / palm , play - close fist , 


"""