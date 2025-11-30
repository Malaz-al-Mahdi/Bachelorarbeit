#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
main.py – FastAPI Backend für NeuroScan-Projekt

Funktionen:
  • /diagnose : Empfängt .nii/.nii.gz → gibt Modell-Diagnose zurück
  • /datasets : Listet alle verfügbaren NIfTI-Dateien (TRACE) aus der Datenbank
  • /files/... : Statische Auslieferung von Dataset-Dateien
"""

import tempfile
import uuid
import shutil
from pathlib import Path
from typing import List, Dict
from io import BytesIO
import pydicom
import numpy as np
import nibabel as nib
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from inference import predict_nii  # dein Modell-Wrapper

# -------------------------------------------------------------------------
# Initialisierung der App + CORS
# -------------------------------------------------------------------------
app = FastAPI(title="NeuroScan API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],      # In Produktion: z. B. ["http://localhost:5173"]
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------------------
# Verzeichnisse (robust & dynamisch)
# -------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent        # /api
PROJECT_ROOT = BASE_DIR.parent                    # /Bachelorarbeit
UPLOAD_DIR = Path("/tmp/neuroscan")

# Automatische Suche nach der Datenbank
CANDIDATES = [
    PROJECT_ROOT / "database",
    Path("/media/malaz/Extreme SSD/Bachelorarbeit/database"),
    Path("/media/malaz/Extreme_SSD/Bachelorarbeit/database"),
]

DATASET_DIR = next((p for p in CANDIDATES if p.exists()), None)
if DATASET_DIR is None:
    raise RuntimeError("❌ Kein gültiges 'database'-Verzeichnis gefunden!")

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# -------------------------------------------------------------------------
# Endpunkt: /diagnose  → Modell-Aufruf
# -------------------------------------------------------------------------
@app.post("/diagnose")
async def diagnose(file: UploadFile = File(...)):
    """
    Empfängt .nii / .nii.gz / .dcm oder ein .zip mit mehreren DICOM-Slices.
    Führt eine Analyse durch und gibt eine Diagnose zurück.
    """
    try:
        filename = file.filename.lower()

        # 🧩 Korrekte Dateiendung bestimmen
        if filename.endswith(".nii.gz"):
            suffix = ".nii.gz"
        else:
            suffix = Path(filename).suffix.lower()

        tmp_file = UPLOAD_DIR / f"{uuid.uuid4()}{suffix}"

        # Datei zwischenspeichern
        with tmp_file.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # 🧠 Fall 1: NIfTI (.nii oder .nii.gz)
        if suffix in [".nii", ".nii.gz"]:
            if not tmp_file.exists() or tmp_file.stat().st_size < 1024:
                raise HTTPException(status_code=400, detail="Uploaded file seems empty or invalid")

            result = predict_nii(tmp_file)

        # 🩻 Fall 2: Einzelnes DICOM (.dcm)
        elif suffix == ".dcm":
            ds = pydicom.dcmread(tmp_file)
            arr = ds.pixel_array.astype(np.float32)
            mean_val = float(np.mean(arr))
            result = {
                "diagnosis": "Hemorrhagic Stroke" if mean_val > 80 else "Ischemic Stroke",
                "confidence": round(abs(mean_val) / 255, 2)
            }

        # 🗜️ Fall 3: ZIP mit mehreren DICOMs
        elif suffix == ".zip":
            import zipfile
            with zipfile.ZipFile(tmp_file, "r") as zip_ref:
                extract_dir = Path(tempfile.mkdtemp())
                zip_ref.extractall(extract_dir)

            dcm_files = sorted(extract_dir.glob("**/*.dcm"))
            if not dcm_files:
                raise HTTPException(status_code=400, detail="No DICOM files found in ZIP")

            # DICOM-Slices laden & sortieren
            slices = []
            for f in dcm_files:
                ds = pydicom.dcmread(f)
                if hasattr(ds, "InstanceNumber"):
                    slices.append((int(ds.InstanceNumber), ds.pixel_array))
            slices.sort(key=lambda x: x[0])

            volume = np.stack([s[1] for s in slices], axis=-1).astype(np.float32)
            mean_val = float(np.mean(volume))

            result = {
                "diagnosis": "Hemorrhagic Stroke" if mean_val > 80 else "Ischemic Stroke",
                "confidence": round(abs(mean_val) / 255, 2),
                "slices": len(slices)
            }

        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file format: {suffix}")

        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Fehler bei Diagnose: {e}")
    finally:
        tmp_file.unlink(missing_ok=True)

# -------------------------------------------------------------------------
# Endpunkt: /datasets  → Liste aller NIfTI-Dateien
# -------------------------------------------------------------------------
@app.get("/datasets", response_model=List[Dict])
def list_datasets():
    """
    Gibt eine Liste aller verfügbaren TRACE-NIfTI-Dateien aus der Datenbank zurück.
    """
    if not DATASET_DIR.exists():
        raise HTTPException(status_code=404, detail="Dataset-Verzeichnis fehlt")

    files: List[Dict] = []
    # Akzeptiere alle NIfTI-Dateien (*.nii oder *.nii.gz)
    for fp in DATASET_DIR.rglob("*.nii*"):
        # Optional: nur aus Unterordnern der bekannten Kategorien
        if not any(x in fp.as_posix().lower() for x in ["isch", "haem", "cq500", "phe-sich"]):
            continue


        stat = fp.stat()
        files.append({
            "file_name": str(fp.relative_to(DATASET_DIR)),
            "size_kb": round(stat.st_size / 1024, 1),
            "modified": int(stat.st_mtime),
        })

    if not files:
        raise HTTPException(status_code=404, detail="Keine TRACE-Dateien gefunden")

    return sorted(files, key=lambda x: x["file_name"])

# -------------------------------------------------------------------------
# Statische Dateien ausliefern (z. B. für /files/...)
# -------------------------------------------------------------------------
app.mount("/files", StaticFiles(directory=DATASET_DIR, html=False), name="files")

# -------------------------------------------------------------------------
# Start-Check (optional)
# -------------------------------------------------------------------------
@app.get("/")
def root():
    """Kleiner Test-Endpunkt zur Überprüfung des API-Status."""
    return {
        "status": "ok",
        "message": "NeuroScan Backend läuft 🚀",
        "dataset_dir": str(DATASET_DIR)
    }
