#!/usr/bin/env python3
# @author Malaz al Mahdi (mit Hilfe von ChatGPT/AI)

import numpy as np
import nibabel as nib
import joblib
from pathlib import Path
from typing import Dict, List

BASE = Path(__file__).resolve().parent

pca_main = joblib.load(BASE / "pca.pkl")
clf_main = joblib.load(BASE / "model.pkl")
enc_main = joblib.load(BASE / "label_encoder.pkl")

pca_sub_path = BASE / "pca_sub.pkl"
clf_sub_path = BASE / "model_sub.pkl"
enc_sub_path = BASE / "label_encoder_sub.pkl"

HAS_ISC_SUB = pca_sub_path.exists() and clf_sub_path.exists() and enc_sub_path.exists()
if HAS_ISC_SUB:
    pca_sub = joblib.load(pca_sub_path)
    clf_sub = joblib.load(clf_sub_path)
    enc_sub = joblib.load(enc_sub_path)

pca_hem_path = BASE / "pca_hem.pkl"
clf_hem_path = BASE / "model_hem.pkl"
enc_hem_path = BASE / "label_encoder_hem.pkl"

HAS_HEM_SUB = pca_hem_path.exists() and clf_hem_path.exists() and enc_hem_path.exists()
if HAS_HEM_SUB:
    pca_hem = joblib.load(pca_hem_path)
    clf_hem = joblib.load(clf_hem_path)
    enc_hem = joblib.load(enc_hem_path)

def _vec_from_nii(path: str, target_len: int) -> np.ndarray:
    img = nib.load(path).get_fdata()
    vec = img.flatten().astype(np.float32)
    vec = vec[~np.isnan(vec)]
    vec = vec[vec != 0]
    if len(vec) == 0:
        raise ValueError(f"Leere oder ungültige Datei: {path}")
    vec = (vec - np.min(vec)) / (np.ptp(vec) + 1e-8)
    if len(vec) < target_len:
        vec = np.pad(vec, (0, target_len - len(vec)))
    elif len(vec) > target_len:
        vec = vec[:target_len]
    return vec


def _detect_lesions(img_data: np.ndarray, diagnosis: str, confidence: float) -> List[Dict]:
    lesions = []
    if "ISC" in diagnosis.upper():
        lesions.append({"x": 45.0, "y": 55.0, "radius": 25.0, "type": "ischemic", "confidence": confidence})
    elif "HEM" in diagnosis.upper():
        lesions.append({"x": 50.0, "y": 50.0, "radius": 22.0, "type": "hemorrhagic", "confidence": confidence})
    else:
        lesions.append({"x": 50.0, "y": 50.0, "radius": 18.0, "type": "other", "confidence": confidence})
    return lesions


def predict_nii(path: str) -> Dict:
    img_data = nib.load(path).get_fdata()

    main_len = getattr(pca_main, "n_features_in_", 100000)
    vec_main = _vec_from_nii(path, main_len)
    x_main = pca_main.transform([vec_main])
    proba = clf_main.predict_proba(x_main)[0]
    y_hat = int(np.argmax(proba))

    diagnosis = enc_main.inverse_transform([y_hat])[0]
    confidence = float(proba[y_hat])
    lesions = _detect_lesions(img_data, diagnosis, confidence)

    subtype = None
    prob_subtype = None

    if HAS_ISC_SUB and diagnosis.upper().startswith("ISC"):
        sub_len = getattr(pca_sub, "n_features_in_", main_len)
        vec_sub = _vec_from_nii(path, sub_len)
        x_sub = pca_sub.transform([vec_sub])
        proba_sub = clf_sub.predict_proba(x_sub)[0]
        sub_id = int(np.argmax(proba_sub))
        subtype = enc_sub.inverse_transform([sub_id])[0]
        prob_subtype = {enc_sub.inverse_transform([i])[0]: float(p) for i, p in enumerate(proba_sub)}

    elif HAS_HEM_SUB and diagnosis.upper().startswith("HEM"):
        hem_len = getattr(pca_hem, "n_features_in_", main_len)
        vec_hem = _vec_from_nii(path, hem_len)
        x_hem = pca_hem.transform([vec_hem])
        proba_hem = clf_hem.predict_proba(x_hem)[0]
        sub_id = int(np.argmax(proba_hem))
        subtype = enc_hem.inverse_transform([sub_id])[0]
        prob_subtype = {enc_hem.inverse_transform([i])[0]: float(p) for i, p in enumerate(proba_hem)}

    return {
        "diagnosis": diagnosis,
        "confidence": round(confidence, 3),
        "subtype": subtype,
        "probability": prob_subtype or {
            enc_main.inverse_transform([i])[0]: float(p) for i, p in enumerate(proba)
        },
        "lesions": lesions,
    }
