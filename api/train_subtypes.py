#!/usr/bin/env python3
"""
train_subtypes.py  – lernt 5-Klassen-Modell für ischämische Subtypen
Erzeugt:
 • pca_sub.pkl
 • model_sub.pkl
 • label_encoder_sub.pkl         (['CE','CR','LAA','OE','SVO'])
"""
import numpy as np, pandas as pd, nibabel as nib, joblib, warnings
from pathlib import Path
from sklearn.decomposition import PCA
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from imblearn.over_sampling import RandomOverSampler

warnings.filterwarnings("ignore", category=FutureWarning)

# --- Pfade -------------------------------------------------
BASE   = Path(__file__).resolve().parent
SOOP   = Path("/home/malaz/Bachelorarbeit/SOOP_combined")
META   = SOOP / "participants.tsv"

# --- Hyper-Parameter --------------------------------------
MAX_LEN = 100_000
N_PCA   = 50                  # mehr Komponenten – feiner für Untertypen
N_TREES = 400

def nii_to_vec(p:Path):
    v = nib.load(str(p)).get_fdata()
    vec = v[v>0].flatten()
    if len(vec) < MAX_LEN:
        vec = np.pad(vec, (0, MAX_LEN-len(vec)))
    return vec[:MAX_LEN]

# --- Daten sammeln ----------------------------------------
label_map = {
    "1: Large-artery atherosclerosis (e.g., carotid or basilar artery stenosis)":                    "LAA",
    "2: Cardioembolism (e.g., atrial fibrillation/flutter, prosthetic heart valve, recent MI)":     "CE",
    "3: Small-vessel occlusion (e.g., subcortical or brain-stem lacunar infarction <1.5 cm)":       "SVO",
    "4: Cryptogenic stroke":                                                                        "CR",
    "5: Stroke of other determined etiology":                                                       "OE",
}

meta = pd.read_csv(META, sep="\t").dropna(subset=["etiology"])

vecs, labels = [], []
for sub in SOOP.iterdir():
    if not sub.is_dir() or not sub.name.startswith("sub-"):
        continue
    eti = meta.loc[meta["participant_id"]==sub.name, "etiology"]
    if eti.empty:  continue
    lbl = label_map.get(eti.values[0])
    if lbl is None: continue                   # andere Klassen ignorieren
    for f in (sub/"dwi").glob("*TRACE*.nii.gz"):
        vecs.append(nii_to_vec(f))
        labels.append(lbl)

print("Samples pro Untertyp:", pd.Series(labels).value_counts().to_dict())

# --- Feature-Matrix ---------------------------------------
min_len = min(map(len, vecs))
X_img   = np.array([v[:min_len] for v in vecs])

pca = PCA(n_components=N_PCA, random_state=42)
X   = pca.fit_transform(X_img)

enc = LabelEncoder().fit(labels)              # ['CE','CR','LAA','OE','SVO']
y   = enc.transform(labels)

# --- Balancieren (Oversampling) ---------------------------
X_bal, y_bal = RandomOverSampler(random_state=42).fit_resample(X, y)
print("Nach Oversampling:", pd.Series(y_bal).value_counts().to_dict())

# --- Modell ----------------------------------------------
X_tr, X_te, y_tr, y_te = train_test_split(X_bal, y_bal, stratify=y_bal, random_state=42)

clf = RandomForestClassifier(n_estimators=N_TREES, class_weight="balanced", random_state=42)
clf.fit(X_tr, y_tr)

print(classification_report(y_te, clf.predict(X_te), target_names=enc.classes_))

# --- Speichern -------------------------------------------
joblib.dump(pca, BASE/"pca_sub.pkl")
joblib.dump(clf, BASE/"model_sub.pkl")
joblib.dump(enc, BASE/"label_encoder_sub.pkl")
print("✅ Subtyp-Modelle gespeichert")
