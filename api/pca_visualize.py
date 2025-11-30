#!/usr/bin/env python3
# @author Malaz al Mahdi

import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path
import nibabel as nib
from sklearn.decomposition import PCA
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

from pathlib import Path
from path_utils import find_path, PROJECT_ROOT

BASE = Path(__file__).resolve().parent
OUT_DIR = BASE / "pca_plots"
OUT_DIR.mkdir(exist_ok=True)

DATA_DIR = find_path("database/ischämisch/SOOP_combined", "SOOP_combined", "database/ischämisch/SOOP_combined") or PROJECT_ROOT / "SOOP_combined"
META_FILE = DATA_DIR / "participants.tsv"

subjects = [d for d in os.listdir(DATA_DIR) if d.startswith("sub-")]

all_data, subject_ids = [], []
for sub in subjects:
    dwi_path = DATA_DIR / sub / "dwi"
    if not dwi_path.exists():
        continue
    for f in os.listdir(dwi_path):
        if "TRACE" in f and f.endswith(".nii.gz"):
            arr = nib.load(str(dwi_path/f)).get_fdata()
            vec = arr[arr > 0].flatten()[:100000]
            all_data.append(vec)
            subject_ids.append(sub)

min_len = min(len(x) for x in all_data)
X = np.array([x[:min_len] for x in all_data])

pca = PCA(n_components=10, random_state=42)
X_pca = pca.fit_transform(X)

meta = pd.read_csv(META_FILE, sep="\t")
df = pd.DataFrame(X_pca, columns=[f"PC{i+1}" for i in range(X_pca.shape[1])])
df["subject_id"] = subject_ids
df = df.merge(meta[["participant_id", "etiology"]],
              left_on="subject_id", right_on="participant_id", how="inner")

filtered = df[df["etiology"].isin([
    "5: Cryptogenic Stroke",
    "2: Cardioembolism (e.g., atrial fibrillation/flutter, prosthetic heart valve, recent MI)"
])]
X_filtered = filtered.iloc[:, :10].values
y_filtered = LabelEncoder().fit_transform(filtered["etiology"])

plt.hist(X.flatten(), bins=100, color="steelblue", alpha=0.7)
plt.title("Histogramm Rohdaten")
plt.xlabel("Intensität")
plt.ylabel("Häufigkeit")
plt.tight_layout()
plt.savefig(OUT_DIR/"raw_hist.png")
plt.close()

mean_vec = X.mean(axis=0)
plt.plot(mean_vec[:500])
plt.title("Mittelwert Features")
plt.xlabel("Feature-Index")
plt.ylabel("Mittelwert")
plt.tight_layout()
plt.savefig(OUT_DIR/"mean_image.png")
plt.close()

cov = np.cov(X[:200, :500], rowvar=False)
sns.heatmap(cov, cmap="coolwarm", center=0)
plt.title("Kovarianzmatrix")
plt.tight_layout()
plt.savefig(OUT_DIR/"covariance_heatmap.png")
plt.close()

plt.bar(range(1, len(pca.explained_variance_ratio_)+1), pca.explained_variance_ratio_)
plt.xlabel("Komponente")
plt.ylabel("Erklärte Varianz")
plt.title("Scree-Plot")
plt.tight_layout()
plt.savefig(OUT_DIR/"scree.png")
plt.close()

plt.plot(np.cumsum(pca.explained_variance_ratio_), marker="o")
plt.axhline(0.9, color="red", ls="--")
plt.title("Kumulierte Varianz")
plt.xlabel("Komponente")
plt.ylabel("Kumulierte Varianz")
plt.tight_layout()
plt.savefig(OUT_DIR/"scree_cum.png")
plt.close()

for i in range(3):
    plt.plot(pca.components_[i][:500])
    plt.title(f"PCA-Komponente {i+1}")
    plt.xlabel("Feature-Index")
    plt.ylabel("Wert")
    plt.tight_layout()
    plt.savefig(OUT_DIR/f"pc_{i+1}.png")
    plt.close()

sns.scatterplot(x=X_filtered[:,0], y=X_filtered[:,1], hue=filtered["etiology"])
plt.xlabel("PC1")
plt.ylabel("PC2")
plt.title("PCA-Projektion PC1 vs. PC2")
plt.tight_layout()
plt.savefig(OUT_DIR/"pca_scatter.png")
plt.close()

sns.pairplot(filtered, vars=["PC1","PC2","PC3","PC4"], hue="etiology")
plt.savefig(OUT_DIR/"pca_pairplot.png")
plt.close()

X_train, X_test, y_train, y_test = train_test_split(X_filtered[:,:2], y_filtered,
                                                    stratify=y_filtered, random_state=42)
clf = RandomForestClassifier(random_state=42).fit(X_train, y_train)

xx, yy = np.meshgrid(np.linspace(X_filtered[:,0].min(), X_filtered[:,0].max(), 200),
                     np.linspace(X_filtered[:,1].min(), X_filtered[:,1].max(), 200))
Z = clf.predict(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)

plt.contourf(xx, yy, Z, alpha=0.3, cmap="coolwarm")
sns.scatterplot(x=X_filtered[:,0], y=X_filtered[:,1], hue=filtered["etiology"], edgecolor="k")
plt.title("Decision Boundary")
plt.tight_layout()
plt.savefig(OUT_DIR/"decision_boundary.png")
plt.close()

print(f"Plots gespeichert: {OUT_DIR}")

