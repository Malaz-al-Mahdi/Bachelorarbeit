#!/usr/bin/env python3
# @author Malaz al Mahdi (mit Hilfe von ChatGPT/AI)

import gc
import numpy as np
import nibabel as nib
from pathlib import Path
from sklearn.decomposition import IncrementalPCA
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score
import joblib
import warnings

warnings.filterwarnings("ignore", category=FutureWarning)

from pathlib import Path
from path_utils import find_path

BASE = Path(__file__).resolve().parent

soop = find_path("database/ischämisch/SOOP_combined", "SOOP_combined", "database/ischämisch/SOOP_combined")
phe = find_path("database/Hämorrhagie/PHE-SICH-CT-IDS/SubdatasetA_NIFIT/NIFIT/set", "database/Hämorrhagie/PHE-SICH-CT-IDS", "PHE-SICH-CT-IDS/SubdatasetA_NIFIT/NIFIT/set")
cq500 = find_path("database/Hämorrhagie/CQ500/entpacken_all", "database/Hämorrhagie/CQ500", "CQ500/entpacken_all")

DATASETS = {}
if soop:
    DATASETS["ISC"] = soop
if phe:
    DATASETS["HEM_PHE"] = phe
if cq500:
    DATASETS["HEM_CQ"] = cq500

MAX_LEN = 40_000
N_PCA   = 20
N_TREES = 200
BATCH_SIZE = 25

def nii_to_vec(path: Path, max_len: int = MAX_LEN):
    try:
        img = nib.load(str(path), mmap=True).get_fdata()
        vec = img.flatten().astype(np.float32)
        vec = vec[~np.isnan(vec)]
        vec = vec[vec != 0]
        if len(vec) == 0:
            return None
        vec = (vec - np.min(vec)) / (np.ptp(vec) + 1e-8)
        if len(vec) < max_len:
            vec = np.pad(vec, (0, max_len - len(vec)))
        return vec[:max_len]
    except Exception as e:
        print(f"Fehler bei {path.name}: {e}")
        return None

def yield_batches(batch_size=BATCH_SIZE):
    if not DATASETS:
        raise RuntimeError("Keine Datensätze gefunden! Bitte Pfade prüfen.")
    X_batch, y_batch = [], []
    for label, folder in DATASETS.items():
        if not folder or not folder.exists():
            print(f"Warnung: {label} Ordner nicht gefunden: {folder}")
            continue
        nii_files = list(folder.rglob("*.nii*"))
        if "CQ500" in str(folder):
            nii_files = [
                f for f in nii_files
                if any(k in f.name.lower() for k in ["plain", "thin plain", "plain thin"])
                and not any(e in f.name.lower() for e in ["post", "bone", "soft", "4cc", "contrast", "55"])
            ]
        print(f"{label}: {len(nii_files)} Dateien")

        for f in nii_files:
            vec = nii_to_vec(f)
            if vec is None:
                continue
            X_batch.append(vec)
            y_batch.append("HEM" if "HEM" in label else "ISC")
            if len(X_batch) >= batch_size:
                yield np.vstack(X_batch), y_batch
                X_batch, y_batch = [], []

    # letzte charge falls noch was übrig
    if X_batch:
        yield np.vstack(X_batch), y_batch

print("\nStarte PCA Training...")
pca = IncrementalPCA(n_components=N_PCA, batch_size=BATCH_SIZE)
encoder = LabelEncoder()

labels_all = []
for X_b, y_b in yield_batches():
    pca.partial_fit(X_b)
    labels_all.extend(y_b)
    del X_b, y_b
    gc.collect()
print("PCA angepasst.")

X_all, y_all = [], []
for X_b, y_b in yield_batches():
    X_all.append(pca.transform(X_b))
    y_all.extend(y_b)
    del X_b, y_b
    gc.collect()

X_all = np.vstack(X_all)
y_all = encoder.fit_transform(y_all)
print(f"Alle Daten transformiert: {X_all.shape}")

X_train, X_test, y_train, y_test = train_test_split(
    X_all, y_all, stratify=y_all, test_size=0.2, random_state=42
)
del X_all; gc.collect()

clf = RandomForestClassifier(n_estimators=N_TREES, class_weight="balanced", random_state=42)
clf.fit(X_train, y_train)

y_pred = clf.predict(X_test)
acc = accuracy_score(y_test, y_pred)
print(f"\nAccuracy: {acc:.4f}")
print(classification_report(y_test, y_pred, target_names=encoder.classes_))

joblib.dump(pca, BASE / "pca.pkl")
joblib.dump(clf, BASE / "model.pkl")
joblib.dump(encoder, BASE / "label_encoder.pkl")
print("\nModelle gespeichert")
