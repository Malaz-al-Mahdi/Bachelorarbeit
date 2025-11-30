#!/usr/bin/env python3
# @author Malaz al Mahdi

import numpy as np
import nibabel as nib
import matplotlib.pyplot as plt
from pathlib import Path
from sklearn.decomposition import PCA
import random
from skimage.transform import resize

from pathlib import Path
from path_utils import find_path, PROJECT_ROOT

SOOP_DIR = find_path("database/ischämisch/SOOP_combined", "SOOP_combined", "database/ischämisch/SOOP_combined") or PROJECT_ROOT / "SOOP_combined"
PHE_SET_DIR = find_path("database/Hämorrhagie/PHE-SICH-CT-IDS/SubdatasetA_NIFIT/NIFIT/set", "PHE-SICH-CT-IDS/SubdatasetA_NIFIT/NIFIT/set") or PROJECT_ROOT / "PHE-SICH-CT-IDS" / "SubdatasetA_NIFIT" / "NIFIT" / "set"
OUT_DIR = Path("./plots")
OUT_DIR.mkdir(exist_ok=True)

if not SOOP_DIR.exists():
    raise RuntimeError(f"SOOP_DIR nicht gefunden: {SOOP_DIR}")

TARGET_SHAPE = (64, 64, 32)

def to_canonical_data(path):
    nii = nib.load(str(path))
    nii = nib.as_closest_canonical(nii)
    data = np.asanyarray(nii.dataobj).astype(np.float32)
    data = np.squeeze(data)
    if data.ndim == 4:
        data = np.mean(data, axis=-1)
    if data.ndim != 3:
        raise ValueError(f"Unerwartete Dimension {data.shape} in {path}")
    data = np.nan_to_num(data, nan=0.0, posinf=0.0, neginf=0.0)
    return data

def load_and_resize(path, target_shape=TARGET_SHAPE):
    vol = to_canonical_data(path)
    vol_r = resize(
        vol, target_shape, order=1, mode="constant",
        cval=0.0, anti_aliasing=True, preserve_range=True
    ).astype(np.float32)
    return vol_r

def robust_scale_for_display(vol, lower=1.0, upper=99.0):
    v = vol.astype(np.float32)
    mask = v > np.percentile(v, 0.1)
    if not np.any(mask):
        p1, p99 = np.min(v), np.max(v)
    else:
        p1, p99 = np.percentile(v[mask], [lower, upper])
    if p99 <= p1:
        p1, p99 = np.min(v), np.max(v)
    v = np.clip(v, p1, p99)
    v = (v - p1) / (p99 - p1 + 1e-8)
    return v

def show_grid(volumes, labels, save_path, title, z=None, cmap="gray", symmetric=False):
    n = len(volumes)
    rows = 2
    cols = (n + 1) // 2
    fig, axes = plt.subplots(rows, cols, figsize=(4*cols, 4*rows))
    axes = np.atleast_2d(axes)
    if z is None:
        z = volumes[0].shape[2] // 2
    if symmetric:
        vmax = np.max([np.percentile(np.abs(v[:, :, z]), 99) for v in volumes]) + 1e-8
        vmin = -vmax
    else:
        vmin = 0.0
        vmax = 1.0
    k = 0
    for r in range(rows):
        for c in range(cols):
            ax = axes[r, c]
            ax.axis("off")
            if k >= n:
                continue
            img = volumes[k][:, :, z]
            if symmetric:
                ax.imshow(img, cmap=cmap, vmin=vmin, vmax=vmax)
            else:
                ax.imshow(img, cmap=cmap)
            ax.set_title(labels[k])
            k += 1
    plt.suptitle(title, fontsize=14)
    plt.tight_layout()
    plt.savefig(save_path, dpi=150)
    plt.close(fig)

images, labels, paths = [], [], []

# isc
for sub in SOOP_DIR.iterdir():
    if not sub.is_dir() or not sub.name.startswith("sub-"):
        continue
    dwi = sub / "dwi"
    if not dwi.exists():
        continue
    for f in dwi.glob("*TRACE*.nii.gz"):
        images.append(load_and_resize(f))
        labels.append("ISC")
        paths.append(f)

# hem
for f in PHE_SET_DIR.glob("*.nii.gz"):
    images.append(load_and_resize(f))
    labels.append("HEM")
    paths.append(f)

images = np.array(images)  # (N, X, Y, Z)
labels = np.array(labels)
n_samples, nx, ny, nz = images.shape
print(f"Geladen: {n_samples} Volumes, Shape {images.shape}")

images_disp = np.stack([robust_scale_for_display(v) for v in images], axis=0)


hem_indices = list(np.where(labels == "HEM")[0])

if len(hem_indices) == 0:
    print("Keine HEM-Bilder gefunden.")
else:
    n_show = min(12, len(hem_indices))
    chosen = random.sample(hem_indices, n_show)

    fig, axes = plt.subplots(3, 4, figsize=(12, 9))
    axes = axes.ravel()
    for i, idx in enumerate(chosen):
        vol = images_disp[idx]
        ax = axes[i]
        ax.imshow(vol[:, :, nz // 2], cmap="gray")
        ax.set_title(f"HEM #{idx}")
        ax.axis("off")
    for j in range(n_show, len(axes)):
        axes[j].axis("off")

    plt.suptitle("12 zufällige HEM-Bilder", fontsize=14)
    plt.tight_layout()
    plt.savefig(OUT_DIR / "hem_preview_12.png", dpi=150)
    plt.close()
    print(f"12 HEM-Bilder gespeichert")

mean_all = np.mean(images_disp, axis=0)
mean_isc = np.mean(images_disp[labels=="ISC"], axis=0) if np.any(labels=="ISC") else None
mean_hem = np.mean(images_disp[labels=="HEM"], axis=0) if np.any(labels=="HEM") else None

plt.imshow(mean_all[:, :, nz//2], cmap="gray"); plt.axis("off")
plt.title("Durchschnittsbild")
plt.tight_layout(); plt.savefig(OUT_DIR/"pca_mean_ALL.png", dpi=150); plt.close()

if mean_isc is not None:
    plt.imshow(mean_isc[:, :, nz//2], cmap="gray"); plt.axis("off")
    plt.title("Durchschnitt ISC")
    plt.tight_layout(); plt.savefig(OUT_DIR/"pca_mean_ISC.png", dpi=150); plt.close()
if mean_hem is not None:
    plt.imshow(mean_hem[:, :, nz//2], cmap="gray"); plt.axis("off")
    plt.title("Durchschnitt HEM")
    plt.tight_layout(); plt.savefig(OUT_DIR/"pca_mean_HEM.png", dpi=150); plt.close()

nib.save(nib.Nifti1Image(mean_all, affine=np.eye(4)), OUT_DIR/"mean_brain_ALL.nii.gz")
if mean_isc is not None:
    nib.save(nib.Nifti1Image(mean_isc, affine=np.eye(4)), OUT_DIR/"mean_brain_ISC.nii.gz")
if mean_hem is not None:
    nib.save(nib.Nifti1Image(mean_hem, affine=np.eye(4)), OUT_DIR/"mean_brain_HEM.nii.gz")

rng = random.Random(42)
idx_isc_all = list(np.where(labels == "ISC")[0])
idx_hem_all = list(np.where(labels == "HEM")[0])

n_isc = min(5, len(idx_isc_all))
idxs_isc = rng.sample(idx_isc_all, n_isc)

if len(idx_hem_all) > 0:
    hem_slices_mean = []
    for i in idx_hem_all:
        vol = images_disp[i]
        mid_slice = vol[:, :, nz // 2]
        hem_slices_mean.append(np.mean(mid_slice))
    hem_slices_mean = np.array(hem_slices_mean)
    median_intensity = np.median(hem_slices_mean)
    best_idx = idx_hem_all[np.argmin(np.abs(hem_slices_mean - median_intensity))]
else:
    best_idx = None

if len(idx_hem_all) > 3:
    preview_idx = rng.sample(idx_hem_all, 3)
else:
    preview_idx = idx_hem_all
if preview_idx:
    preview_vols = [images_disp[i] for i in preview_idx]
    preview_labels = [f"HEM Kandidat #{i}" for i in preview_idx]
    show_grid(
        preview_vols,
        preview_labels,
        OUT_DIR / "hem_candidates.png",
        "HEM-Kandidaten",
        z=nz // 2,
        cmap="gray",
    )

idxs = idxs_isc.copy()
if best_idx is not None:
    idxs.append(best_idx)
rng.shuffle(idxs)

ex_vols = [images_disp[i] for i in idxs]
ex_labs = [f"{labels[i]}  (#{i})" for i in idxs]
show_grid(
    ex_vols,
    ex_labs,
    OUT_DIR / "pca_examples_original.png",
    "Beispielbilder",
    z=nz // 2,
    cmap="gray",
    symmetric=False,
)

if best_idx is not None:
    best_vol = images_disp[best_idx]
    plt.imshow(best_vol[:, :, nz // 2], cmap="gray")
    plt.axis("off")
    plt.title(f"HEM #{best_idx}")
    plt.tight_layout()
    plt.savefig(OUT_DIR / "best_HEM_example.png", dpi=150)
    plt.close()
