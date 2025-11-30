#!/usr/bin/env python3
# @author Malaz al Mahdi (mit Hilfe von ChatGPT/AI)

import os
import random
from pathlib import Path
import numpy as np
import pandas as pd
import nibabel as nib
import joblib
import matplotlib.pyplot as plt
from sklearn.metrics import confusion_matrix, roc_curve, auc, classification_report


BASE        = Path(__file__).resolve().parent
MODEL_DIR   = BASE
OUT_DIR     = BASE / "plots"
OUT_DIR.mkdir(exist_ok=True)


results_file = BASE / "pca_results.csv"
if results_file.exists():
    perf = pd.read_csv(results_file)
else:
    perf = None

pca = joblib.load(MODEL_DIR / "pca.pkl")
clf = joblib.load(MODEL_DIR / "model.pkl")
enc = joblib.load(MODEL_DIR / "label_encoder.pkl")
classes = list(enc.classes_)
print("Geladene Klassen:", classes)


print("Lade PCA-Daten...")

X_pca = np.load(MODEL_DIR / "X_all.npy")
y_all = np.load(MODEL_DIR / "y_all.npy")

y_true = enc.inverse_transform(y_all)
print(f"Klassen: {np.unique(y_true)}")
print(f"Shape: {X_pca.shape}")

y_pred_int = clf.predict(X_pca)
y_pred = enc.inverse_transform(y_pred_int)

report = classification_report(y_true, y_pred, target_names=classes, digits=3)
print("\nKlassifikationsreport:")
print(report)
(Path(OUT_DIR) / "summary.txt").write_text(report, encoding="utf-8")

print("Erzeuge Konfusionsmatrix...")
cm = confusion_matrix(y_true, y_pred, labels=classes)

fig, ax = plt.subplots(figsize=(5.5, 4.8), dpi=130)
im = ax.imshow(cm, cmap="Blues")
for (i, j), v in np.ndenumerate(cm):
    ax.text(j, i, str(v), ha="center", va="center", color="black", fontsize=10)
ax.set_xticks(range(len(classes)))
ax.set_yticks(range(len(classes)))
ax.set_xticklabels(classes, fontsize=8, rotation=35, ha="right")
ax.set_yticklabels(classes, fontsize=8)
ax.set_xlabel("Vorhersage", fontsize=9)
ax.set_ylabel("Wahrheit", fontsize=9)
ax.set_title(f"PCA-Projektion: {' vs. '.join(classes)}", fontsize=10, pad=8)

cbar = fig.colorbar(im, ax=ax)
cbar.ax.tick_params(labelsize=8)

plt.tight_layout(pad=1.2)
plt.savefig(OUT_DIR / "confusion_matrix.png", dpi=160)
plt.close(fig)

print("Erzeuge PCA-Scatterplot...")

unique_labels = np.unique(y_true)
palette = plt.colormaps.get_cmap("tab10").resampled(len(unique_labels))
color_map = {label: palette(i) for i, label in enumerate(unique_labels)}

fig, ax = plt.subplots(figsize=(7, 6), dpi=130)
for lab in unique_labels:
    mask = (y_true == lab)
    ax.scatter(
        X_pca[mask, 0], X_pca[mask, 1],
        s=18, alpha=0.7, c=[color_map[lab]],
        label=f"{lab} (n={mask.sum()})"
    )

ax.set_xlabel("PC1")
ax.set_ylabel("PC2")
ax.set_title("PCA-Projektion: Ischämisch vs. Hämorrhagie", fontsize=13)
ax.legend()
fig.tight_layout()
fig.savefig(OUT_DIR / "pca_scatter.png")
plt.close(fig)

print("Erzeuge Scree-Plot...")

if hasattr(pca, "explained_variance_ratio_"):
    exp_var = pca.explained_variance_ratio_

    fig, ax = plt.subplots(figsize=(7, 4.5), dpi=140)
    ax.bar(range(1, len(exp_var) + 1), exp_var, color="tab:blue", alpha=0.8)
    ax.set_xlabel("PCA-Komponente")
    ax.set_ylabel("Erklärte Varianz (Anteil)")
    ax.set_title("Scree-Plot", fontsize=12)
    ax.grid(True, linestyle="--", alpha=0.4)
    plt.tight_layout()
    plt.savefig(OUT_DIR / "scree.png", dpi=160)
    plt.close(fig)
    print("Scree-Plot gespeichert: scree.png")
else:
    print("Kein explained_variance_ratio_ gefunden - übersprungen")


print("Erzeuge Multi-Scree-Plot...")

component_list = [1, 2, 3, 4, 5 ,6, 7, 8, 9, 10, 15, 20, 25, 30 ]
explained_values = []

X_raw_path = MODEL_DIR / "X_raw.npy"
if not X_raw_path.exists():
    print(f"Originaldaten nicht gefunden (übersprungen)")
else:
    X_raw = np.load(X_raw_path)
    print(f"X_raw geladen: {X_raw.shape}")

    for n in component_list:
        if n > min(X_raw.shape):
            print(f"Überspringe n={n}, nur {X_raw.shape[1]} Features")
            continue

        from sklearn.decomposition import PCA
        pca_temp = PCA(n_components=n, random_state=42)
        pca_temp.fit(X_raw)

        cum_var = np.sum(pca_temp.explained_variance_ratio_)
        explained_values.append((n, cum_var))
        print(f"n={n}: Var={cum_var:.3f}")

    if explained_values:
        ns, cum_vars = map(np.array, zip(*explained_values))

        def compress_x(x):
            return np.where(x <= 10, x, 10 + (x - 10) * 0.4)

        x_mapped = compress_x(ns)

        fig, ax = plt.subplots(figsize=(8, 4.6), dpi=150)
        ax.plot(x_mapped, cum_vars, marker='o', lw=2, color='tab:blue')
        ax.axhline(0.9, color='r', ls='--', label='90%-Marke')

        ax.set_xlabel("Anzahl der PCA-Komponenten")
        ax.set_ylabel("Kumulierte erklärte Varianz")
        ax.set_title("Kumulative Varianz")
        ax.grid(True, ls='--', alpha=0.4)
        ax.set_ylim(0, 1.05)

        xticks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30]
        ax.set_xticks(compress_x(np.array(xticks)))
        ax.set_xticklabels(xticks)

        for i, (xx, yy) in enumerate(zip(x_mapped, cum_vars)):
            dy = 0.018 if i % 2 == 0 else 0.03
            ax.text(xx, yy + dy, f"{yy:.2f}", ha="center", va="bottom", fontsize=8)

        ax.legend()
        fig.tight_layout(pad=1.2)
        fig.savefig(OUT_DIR / "scree_multi.png")
        plt.close(fig)
        print("Scree-Plot gespeichert: scree_multi.png")


print("Erzeuge PCA-Demo-Bilder...")

X_raw_path = MODEL_DIR / "X_raw.npy"
y_all_path = MODEL_DIR / "y_all.npy"

if not X_raw_path.exists() or not y_all_path.exists():
    print("Keine Rohdaten gefunden - übersprungen")
else:
    X_raw = np.load(X_raw_path)
    y_all = np.load(y_all_path)
    labels = enc.inverse_transform(y_all)
    print(f"X_raw geladen: {X_raw.shape}")

    side = int(np.sqrt(X_raw.shape[1]))
    def vec_to_img(vec):
        return vec[:side*side].reshape((side, side))

    n_samples = 6
    idxs = np.random.choice(range(len(X_raw)), n_samples, replace=False)
    sample_vecs = X_raw[idxs]

    fig, axes = plt.subplots(2, n_samples // 2, figsize=(12, 5))
    axes = axes.flatten()

    for i, ax in enumerate(axes):
        if i < len(sample_vecs):
            img = vec_to_img(sample_vecs[i])
            ax.imshow(img, cmap="gray")
            ax.axis("off")

            if i < len(idxs):
                label_name = labels[idxs[i]] if idxs[i] < len(labels) else "?"
                ax.set_title(f"{label_name} (#{idxs[i]})", fontsize=9)
        else:
            ax.axis("off")

    plt.suptitle("Trainingsbilder", fontsize=13)
    plt.tight_layout(rect=[0, 0, 1, 0.95])
    plt.savefig(OUT_DIR / "pca_examples_original.png", dpi=150)
    plt.close()

    mean_vec = X_raw.mean(axis=0)
    plt.imshow(vec_to_img(mean_vec), cmap="gray")
    plt.title("Durchschnittsbild", fontsize=12)
    plt.axis("off")
    plt.tight_layout()
    plt.savefig(OUT_DIR / "pca_mean.png", dpi=150)
    plt.close()

    sample_norm = sample_vecs - mean_vec

    fig, axes = plt.subplots(2, n_samples // 2, figsize=(12, 5))
    axes = axes.flatten()

    for i, ax in enumerate(axes):
        if i < len(sample_norm):
            img = vec_to_img(sample_norm[i])
            ax.imshow(img, cmap="gray")
            ax.axis("off")

            if i < len(idxs):
                label_name = labels[idxs[i]] if idxs[i] < len(labels) else "?"
                ax.set_title(f"{label_name} (#{idxs[i]})", fontsize=9)
        else:
            ax.axis("off")

    plt.suptitle("Normalisierte Trainingsbilder", fontsize=13)
    plt.tight_layout(rect=[0, 0, 1, 0.95])
    plt.savefig(OUT_DIR / "pca_examples_normalized.png", dpi=150)
    plt.close()


    n_eigen = 6
    fig, axes = plt.subplots(2, n_eigen // 2, figsize=(12, 5))
    for i, ax in enumerate(axes.flat):
        if i < len(pca.components_):
            ax.imshow(vec_to_img(pca.components_[i]), cmap="seismic")
            ax.set_title(f"PC{i+1}", fontsize=10)
            ax.axis("off")
    plt.suptitle("Eigenbrains", fontsize=13)
    plt.tight_layout(rect=[0, 0, 1, 0.95])
    plt.savefig(OUT_DIR / "pca_eigenbrains.png", dpi=150)
    plt.close()

    print("PCA-Demo gespeichert")
print("Erzeuge Beispielbilder...")

if not X_raw_path.exists() or not y_all_path.exists():
    print("Keine Rohdaten gefunden - übersprungen")
else:
    X_raw = np.load(X_raw_path)
    y_all = np.load(y_all_path)
    labels = enc.inverse_transform(y_all)

    side = int(np.sqrt(X_raw.shape[1]))
    def vec_to_img(vec):
        return vec[:side*side].reshape((side, side))

    def normalize(img, label=None):
        img = img.astype(np.float32)

        if label in ["PHE", "CQ500", "Hämorrhagie_PHE", "Hämorrhagie_CQ500"]:
            level, width = 40.0, 80.0
            lower, upper = level - width / 2, level + width / 2
            img = np.clip(img, lower, upper)
            img = (img - lower) / (upper - lower)
        else:
            img -= img.min()
            img /= (img.max() + 1e-8)

        img = np.clip(img, 0, 1)
        return (img * 255).astype(np.uint8)

    selected_idxs = []
    selected_labels = []

    phe_idx = np.where(labels == "Hämorrhagie_PHE")[0]
    if len(phe_idx):
        phe_choice = np.random.choice(phe_idx)
        selected_idxs.append(phe_choice)
        selected_labels.append("PHE")

    cq_idx = np.where(labels == "Hämorrhagie_CQ500")[0]
    if len(cq_idx):
        cq_choice = np.random.choice(cq_idx)
        selected_idxs.append(cq_choice)
        selected_labels.append("CQ500")

    isc_idx = np.where(labels == "Ischämisch")[0]
    if len(isc_idx) >= 4:
        chosen_isc = np.random.choice(isc_idx, 4, replace=False)
        selected_idxs.extend(chosen_isc)
        selected_labels.extend(["SOOP"] * 4)

    if not selected_idxs:
        print("Keine Beispielbilder gefunden")
    else:
        imgs = [normalize(vec_to_img(X_raw[i]), selected_labels[i]) for i in range(len(selected_idxs))]
        n = len(imgs)
        fig, axes = plt.subplots(2, 3, figsize=(10, 6))
        axes = axes.flatten()

        for i, ax in enumerate(axes):
            if i < n:
                ax.imshow(imgs[i], cmap="gray")
                ax.axis("off")
                ax.set_title(f"{selected_labels[i]} (#{selected_idxs[i]})", fontsize=9)
            else:
                ax.axis("off")

        plt.suptitle("Beispielbilder", fontsize=12)
        plt.tight_layout(rect=[0, 0, 1, 0.95])
        out_path = OUT_DIR / "pca_examples_combined.png"
        plt.savefig(out_path, dpi=160)
        plt.close(fig)
        print("Beispielbilder gespeichert")