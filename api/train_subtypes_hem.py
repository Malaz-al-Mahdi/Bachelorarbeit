#!/usr/bin/env python3
# @author Malaz al Mahdi (mit Hilfe von ChatGPT/AI)

import numpy as np, pandas as pd, nibabel as nib, joblib, warnings, matplotlib.pyplot as plt, seaborn as sns
from pathlib import Path
from sklearn.decomposition import PCA
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix
from imblearn.over_sampling import RandomOverSampler

warnings.filterwarnings("ignore", category=FutureWarning)

from pathlib import Path
from path_utils import find_path, PROJECT_ROOT

BASE = Path(__file__).resolve().parent
OUT_DIR   = BASE / "plots"
OUT_DIR.mkdir(exist_ok=True)

CQ500_DIR = find_path("database/Hämorrhagie/CQ500/entpacken_all", "database/Hämorrhagie/CQ500", "CQ500/entpacken_all") or PROJECT_ROOT / "database" / "Hämorrhagie" / "CQ500" / "entpacken_all"
PHE_FILE  = find_path("database/Hämorrhagie/e8f06e33-0465-4e47-b725-db81b0c4e7c2.xlsx", "e8f06e33-0465-4e47-b725-db81b0c4e7c2.xlsx") or PROJECT_ROOT / "database" / "Hämorrhagie" / "e8f06e33-0465-4e47-b725-db81b0c4e7c2.xlsx"

MAX_LEN = 100_000
N_PCA   = 20
N_TREES = 400

def nii_to_vec(p: Path):
    try:
        img = nib.load(str(p)).get_fdata()
        vec = img[img > 0].flatten()
        if len(vec) < MAX_LEN:
            vec = np.pad(vec, (0, MAX_LEN - len(vec)))
        return vec[:MAX_LEN]
    except Exception as e:
        print(f"Fehler bei {p.name}: {e}")
        return None

label_map = {
    "lobar":        "Lobar ICH",
    "deep":         "Deep ICH (Basalganglien/Thalamus)",
    "cerebellar":   "Cerebellar ICH",
    "brainstem":    "Brainstem ICH",
    "sah":          "Subarachnoid Hemorrhage (SAH)"
}

cq_meta = pd.read_csv(BASE / "cq500_patient_labels.csv")
vecs, labels = [], []

for _, row in cq_meta.iterrows():
    patient_id = str(row["patient_id"])
    subtype    = str(row["subtype"]).lower().strip()
    lbl        = label_map.get(subtype)
    if lbl is None: 
        continue
    
    patient_dir = next(CQ500_DIR.glob(f"**/*{patient_id}*"), None)
    if not patient_dir: 
        continue

    for nii_file in Path(patient_dir).rglob("*.nii.gz"):
        v = nii_to_vec(nii_file)
        if v is not None:
            vecs.append(v)
            labels.append(lbl)

phe_meta = pd.read_excel(PHE_FILE)
for _, row in phe_meta.iterrows():
    subtype = str(row["Subtype"]).lower().strip()
    lbl = label_map.get(subtype)
    if lbl is None:
        continue
    nii_path = Path(row["FilePath"])
    if nii_path.exists():
        v = nii_to_vec(nii_path)
        if v is not None:
            vecs.append(v)
            labels.append(lbl)

print("Samples pro Subtyp:", pd.Series(labels).value_counts().to_dict())

min_len = min(map(len, vecs))
X = np.array([v[:min_len] for v in vecs])
enc = LabelEncoder().fit(labels)
y = enc.transform(labels)

pca = PCA(n_components=N_PCA, random_state=42)
X_pca = pca.fit_transform(X)
X_bal, y_bal = RandomOverSampler(random_state=42).fit_resample(X_pca, y)
print("Nach Oversampling:", pd.Series(y_bal).value_counts().to_dict())
X_tr, X_te, y_tr, y_te = train_test_split(X_bal, y_bal, stratify=y_bal, random_state=42)
clf = RandomForestClassifier(n_estimators=N_TREES, class_weight="balanced", random_state=42)
clf.fit(X_tr, y_tr)

y_pred = clf.predict(X_te)
print(classification_report(y_te, y_pred, target_names=enc.classes_))

joblib.dump(pca, BASE / "pca_hem.pkl")
joblib.dump(clf, BASE / "model_hem.pkl")
joblib.dump(enc, BASE / "label_encoder_hem.pkl")
print("Modelle gespeichert")
plt.figure(figsize=(8, 6))
sns.scatterplot(x=X_pca[:, 0], y=X_pca[:, 1], hue=labels, palette="tab10", s=25)
plt.title("PCA Scatter")
plt.xlabel("PCA 1")
plt.ylabel("PCA 2")
plt.legend(bbox_to_anchor=(1.05, 1), loc="upper left")
plt.tight_layout()
plt.savefig(OUT_DIR / "hemorrhage_pca_scatter.png", dpi=300)
plt.close()

cm = confusion_matrix(y_te, y_pred)
plt.figure(figsize=(6, 5))
sns.heatmap(cm, annot=True, fmt="d", cmap="Blues",
            xticklabels=enc.classes_, yticklabels=enc.classes_)
plt.title("Confusion Matrix")
plt.tight_layout()
plt.savefig(OUT_DIR / "hemorrhage_confusion_matrix.png", dpi=300)
plt.close()

print(f"Plots gespeichert: {OUT_DIR}")

