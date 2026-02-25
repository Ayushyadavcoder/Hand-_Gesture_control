<<<<<<< HEAD
# Hand Gesture Control System

Control your computer with hand gestures using a webcam, MediaPipe, and a trained KNN model.

## Project Structure

```
├── Project_Backend/      # FastAPI server + ML model
└── Project_Frontend/     # React + Vite frontend
```

---

## Quick Start

### 1. Backend

```bash
cd Project_Backend

# Install dependencies
pip install fastapi uvicorn opencv-python mediapipe scikit-learn numpy pyautogui joblib

# Run the server
uvicorn main:app --reload
```

Server runs at `http://localhost:8000`

### 2. Frontend

```bash
cd Project_Frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Gesture → Action Mapping

| Gesture | Action |
|---|---|
| ☝️ 1 Finger | Left Click |
| ✌️ 2 Fingers (Peace) | Move Cursor |
| 🤟 3 Fingers | Right Click |
| 👍 Thumbs Up | Volume Up |
| 👎 Thumbs Down | Volume Down |
| 🖐️ Open Palm | Pause |
| ✊ Close Fist | Play |
| 🤚 Vertical Palm | Alt + Tab |

You can remap gestures in the **Gesture Library** tab of the frontend.

---

## Training a New Gesture

```bash
cd Project_Backend

# Step 1: Collect samples (press C to capture, Q to quit)
python collect_data.py

# Step 2: Retrain the model
python train_model.py

# Step 3: Restart the server
uvicorn main:app --reload
```

Then go to the **Gesture Library** tab to map your new gesture to an action.
=======
# Hand_Gesture_Web_UI
A web dashboard where you can control various functions using hand gestures,
>>>>>>> 35525960b38fd6dd6e2351b5561e1735d6506450
