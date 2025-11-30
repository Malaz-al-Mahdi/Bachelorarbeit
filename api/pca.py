#!/usr/bin/env python3
# @author Malaz al Mahdi (mit Hilfe von ChatGPT/AI)

import os
import nibabel as nib
import numpy as np
import pandas as pd
from sklearn.decomposition import PCA
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.preprocessing import LabelEncoder
import joblib, pickle
import cv2
import pydicom  # für dicom unterstützung
import glob
from pathlib import Path
from path_utils import find_path

CACHE_X = "X_raw.npy"
CACHE_y = "y_raw.npy"
MEAN_IMAGE_DIR = "mean_images"

os.makedirs(MEAN_IMAGE_DIR, exist_ok=True)

soop_path = find_path("database/ischämisch/SOOP_combined", "SOOP_combined", "database/ischämisch/SOOP_combined")
phe_path = find_path("database/Hämorrhagie/PHE-SICH-CT-IDS", "PHE-SICH-CT-IDS", "database/Hämorrhagie/PHE-SICH-CT-IDS")
cq500_path = find_path("database/Hämorrhagie/CQ500", "CQ500", "database/Hämorrhagie/CQ500")

paths = {}
if soop_path:
    paths["Ischämisch"] = str(soop_path)
if phe_path:
    paths["Hämorrhagie_PHE"] = str(phe_path)
if cq500_path:
    paths["Hämorrhagie_CQ500"] = str(cq500_path)


def load_volume_as_mean_image(path):
    try:
        if path.endswith((".nii", ".nii.gz", ".dcm")):
            if path.endswith(".dcm"):
                ds = pydicom.dcmread(path)
                data = ds.pixel_array.astype(np.float32)
            else:
                img = nib.load(path)
                data = img.get_fdata()

            if data.size == 0:
                print(f"Leere Datei übersprungen: {path}")
                return None

            if data.ndim == 4:
                data = np.mean(data, axis=-1)

            if data.ndim == 3:
                mid_idx = data.shape[2] // 2
                mid_slice = data[:, :, mid_idx]
            elif data.ndim == 2:
                mid_slice = data
            else:
                print(f"Unerwartete Dimension {data.ndim} in {path}")
                return None

            mid_slice = np.nan_to_num(mid_slice)

            if np.all(mid_slice == 0):
                print(f"Nur Nullwerte in {path}, übersprungen.")
                return None

            mid_slice = (mid_slice - np.min(mid_slice)) / (np.ptp(mid_slice) + 1e-8)
            mid_slice = (mid_slice * 255).astype(np.uint8)

            img_resized = cv2.resize(mid_slice, (128, 128))
            return img_resized.astype(np.float32)

        else:
            img = cv2.imread(path, cv2.IMREAD_GRAYSCALE)
            if img is None:
                print(f"Nicht lesbar oder leer: {path}")
                return None
            img_resized = cv2.resize(img, (128, 128))
            return img_resized.astype(np.float32)

    except Exception as e:
        print(f"Fehler beim Laden {path}: {e}")
        return None
all_data, labels = [], []

if not paths:
    raise RuntimeError("Keine Datensätze gefunden! Bitte Pfade prüfen.")

for label, base_dir in paths.items():
    if not base_dir or not os.path.exists(base_dir):
        print(f"Ordner fehlt: {base_dir}")
        continue

    image_files = glob.glob(os.path.join(base_dir, "**", "*"), recursive=True)
    image_files = [f for f in image_files if f.lower().endswith((".dcm", ".nii", ".nii.gz", ".png", ".jpg", ".jpeg"))]

    print(f"{label}: {len(image_files)} Dateien gefunden")

    if len(image_files) == 0:
        print(f"Keine passenden Dateien in {base_dir}")
        continue

    patient_dict = {}
    for f in image_files:
        parts = f.split(os.sep)
        pid = next((p for p in parts if p.startswith("CQ500-CT-")), os.path.basename(f))
        patient_dict.setdefault(pid, []).append(f)

    print(f"{label}: {len(patient_dict)} Patienten erkannt")
    for pid, files in patient_dict.items():
        imgs = []
        for f in files:
            img = load_volume_as_mean_image(f)
            if img is not None:
                imgs.append(img)
        if len(imgs) == 0:
            continue
        mean_img = np.mean(imgs, axis=0)
        all_data.append(mean_img.flatten())
        labels.append(label)

if len(all_data) == 0:
    raise RuntimeError("Keine Daten geladen!")

min_len = min(len(x) for x in all_data)
X = np.array([x[:min_len] for x in all_data])
print(f"Matrix X erstellt: {X.shape}")
pca = PCA(n_components=10, random_state=42)
X_pca = pca.fit_transform(X)


df_pca = pd.DataFrame(X_pca, columns=[f"PC{i+1}" for i in range(10)])
df_pca["label"] = labels

encoder = LabelEncoder()
y = encoder.fit_transform(df_pca["label"])
classes = encoder.classes_
print(f"Klassen: {classes}")

X_train, X_test, y_train, y_test = train_test_split(
    X_pca, y, stratify=y, test_size=0.2, random_state=42
)

clf = RandomForestClassifier(n_estimators=400, random_state=42)
clf.fit(X_train, y_train)
y_pred = clf.predict(X_test)

print("\nKlassifikationsreport:")
print(classification_report(y_test, y_pred, target_names=classes))

sns.set(style="whitegrid")
plt.figure(figsize=(8, 6))
sns.scatterplot(
    x=X_pca[:, 0],
    y=X_pca[:, 1],
    hue=df_pca["label"],
    palette="tab10",
    alpha=0.7,
)
plt.xlabel("PC1")
plt.ylabel("PC2")
title_text = "PCA-Projektion:\n" + " vs. ".join(classes)
plt.title(title_text, fontsize=9, pad=8)
plt.tight_layout()
plt.savefig("pca_plot.png")
print("Plot gespeichert: pca_plot.png")
joblib.dump(clf, "model.pkl")
joblib.dump(encoder, "label_encoder.pkl")

joblib.dump(pca, "pca.pkl")
np.save("X_all.npy", X_pca)
np.save("y_all.npy", y)
np.save("X_raw.npy", X)

exp = pca.explained_variance_ratio_
cum = np.cumsum(exp)
pd.DataFrame({
    "component": np.arange(1, len(exp) + 1),
    "explained_variance": exp,
    "cumulative_variance": cum
}).to_csv("pca_variance.csv", index=False)

print("Modelle gespeichert")

print("\nVergleich verschiedene PCA-Komponenten...")

component_list = [10, 20, 50]
results = []

for n in component_list:
    print(f"\nTeste PCA mit {n} Komponenten...")
    pca_temp = PCA(n_components=n, random_state=42)
    X_pca_temp = pca_temp.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_pca_temp, y, stratify=y, test_size=0.2, random_state=42
    )
    clf_temp = RandomForestClassifier(n_estimators=400, random_state=42)
    clf_temp.fit(X_train, y_train)
    acc = clf_temp.score(X_test, y_test)
    var = np.sum(pca_temp.explained_variance_ratio_)
    print(f"   n={n}: Acc={acc:.4f}, Var={var:.4f}")

    results.append((n, acc, var))

df_results = pd.DataFrame(results, columns=["n_pca", "accuracy", "explained_variance"])
df_results.to_csv("pca_results.csv", index=False)
print("Ergebnisse gespeichert: pca_results.csv")

plt.figure(figsize=(6, 4), dpi=130)
plt.plot(df_results["n_pca"], df_results["accuracy"], marker="o", color="tab:red", label="Accuracy")
plt.plot(df_results["n_pca"], df_results["explained_variance"], marker="s", color="tab:blue", label="Erklärte Varianz")
plt.xlabel("Anzahl PCA-Komponenten")
plt.ylabel("Wert")
plt.title("PCA-Komponenten vs. Genauigkeit & Varianz")
plt.grid(True, linestyle="--", alpha=0.6)
plt.legend()
plt.tight_layout()
plt.savefig("pca_comparison.png")
plt.close()
print("Plot gespeichert: pca_comparison.png")
