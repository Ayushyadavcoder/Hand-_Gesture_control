import os
import numpy as np
from sklearn.neighbors import KNeighborsClassifier
import joblib

dataset_path = "dataset"

X = []
y = []
label_map = {}
label_counter = 0

for gesture_name in os.listdir(dataset_path):
    gesture_folder = os.path.join(dataset_path, gesture_name)

    if os.path.isdir(gesture_folder):
        label_map[label_counter] = gesture_name

        for file in os.listdir(gesture_folder):
            if file.endswith(".npy"):
                data = np.load(os.path.join(gesture_folder, file))
                X.append(data)
                y.append(label_counter)

        label_counter += 1

X = np.array(X)
y = np.array(y)

print("Training KNN...")

model = KNeighborsClassifier(n_neighbors=5)
model.fit(X, y)

joblib.dump(model, "knn_model.pkl")
joblib.dump(label_map, "label_map.pkl")

print("Training complete!")
