// @author Malaz al Mahdi

import { useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function ImageUpload() {
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const choose = () => fileRef.current?.click();

  // nifti zu bild konvertieren
  const sliceToDataURL = async (buffer: ArrayBuffer): Promise<string | null> => {
    const nifti = await import("nifti-reader-js");
    if (nifti.isCompressed(buffer)) buffer = nifti.decompress(buffer);
    if (!nifti.isNIFTI(buffer)) return null;

    const h = nifti.readHeader(buffer);
    const buf = nifti.readImage(h, buffer) as ArrayBuffer;

    let img: Float32Array | Int16Array | Uint8Array;
    switch (h.datatypeCode) {
      case nifti.NIFTI1.TYPE_UINT8:
        img = new Uint8Array(buf);
        break;
      case nifti.NIFTI1.TYPE_INT16:
        img = new Int16Array(buf);
        break;
      case nifti.NIFTI1.TYPE_FLOAT32:
        img = new Float32Array(buf);
        break;
      default:
        img = new Float32Array(buf);
        break;
    }

    const [nx, ny, nz] = [h.dims[1], h.dims[2], h.dims[3]];
    // mittleren slice nehmen
    const off = Math.floor(nz / 2) * nx * ny;
    const sl = img.subarray(off, off + nx * ny);

    let vMin = sl[0],
      vMax = sl[0];
    for (let i = 1; i < sl.length; i++) {
      const v = sl[i];
      if (v < vMin) vMin = v;
      if (v > vMax) vMax = v;
    }
    const range = vMax - vMin || 1;

    const canvas = document.createElement("canvas");
    canvas.width = nx;
    canvas.height = ny;
    const ctx = canvas.getContext("2d")!;
    const data = ctx.createImageData(nx, ny);

    for (let i = 0; i < sl.length; i++) {
      const g = ((sl[i] - vMin) / range) * 255;
      data.data.set([g, g, g, 255], i * 4);
    }
    ctx.putImageData(data, 0, 0);
    return canvas.toDataURL("image/png");
  };

  // dicom zu bild
  const dcmToDataURL = async (file: File): Promise<string | null> => {
    const dicomParser = await import("dicom-parser");

    const buffer = await file.arrayBuffer();
    const dataSet = dicomParser.parseDicom(new Uint8Array(buffer));

    const pixelDataElement = dataSet.elements.x7fe00010;
    if (!pixelDataElement) return null;

    const pixelData = new Uint16Array(
      dataSet.byteArray.buffer,
      pixelDataElement.dataOffset,
      pixelDataElement.length / 2
    );

    const cols = dataSet.uint16("x00280011");
    const rows = dataSet.uint16("x00280010");

    let vMin = pixelData[0],
      vMax = pixelData[0];
    for (let i = 1; i < pixelData.length; i++) {
      const v = pixelData[i];
      if (v < vMin) vMin = v;
      if (v > vMax) vMax = v;
    }
    const range = vMax - vMin || 1;

    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d")!;
    const imgData = ctx.createImageData(cols, rows);

    for (let i = 0; i < pixelData.length; i++) {
      const g = ((pixelData[i] - vMin) / range) * 255;
      imgData.data.set([g, g, g, 255], i * 4);
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas.toDataURL("image/png");
  };

  const sendAndNav = async (file: File) => {
    let imgURL: string | null = null;
    const name = file.name.toLowerCase();

    // dateityp checken
    if (name.endsWith(".nii") || name.endsWith(".nii.gz"))
      imgURL = await sliceToDataURL(await file.arrayBuffer());
    else if (name.endsWith(".dcm"))
      imgURL = await dcmToDataURL(file);
    else {
      alert("Nur .nii, .nii.gz oder .dcm erlaubt");
      return;
    }

    let payload: any = { diagnosis: "Server-Fehler" };
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await fetch("http://127.0.0.1:8000/diagnose", {
        method: "POST",
        body: form,
      });
      if (r.ok) payload = await r.json();
    } catch {
      // fehler einfach ignorieren
    }

    navigate("/result", { state: { fileName: file.name, imgURL, ...payload } });
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    sendAndNav(f);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={choose}
        className="bg-[#173153] text-white px-12 py-3 rounded-md shadow"
      >
        Insert File
      </button>
      <input
        type="file"
        accept=".nii,.nii.gz,.dcm"
        ref={fileRef}
        onChange={onChange}
        hidden
      />
      <p className="text-gray-500 text-sm">Accepted formats: .nii, .nii.gz, .dcm</p>
    </div>
  );
}

