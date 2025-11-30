// @author Malaz al Mahdi (mit Hilfe von ChatGPT/AI)

import jsPDF from "jspdf";

interface Therapy { thrombolysis: boolean; thrombectomy: boolean; }

interface LesionData {
  x: number;
  y: number;
  radius: number;
  confidence: number;
  type: "ischemic" | "hemorrhagic" | "other";
  description: string;
}

export interface PDFData {
  fileName: string;
  diagnosis: string;
  confidence?: number;
  severity?: string;
  therapy?: Therapy;
  subtype?: string | null;
  probability?: Record<string, number>;
  imageUrl?: string;
  lesions?: LesionData[];
}

const SUBTYPE_LABEL_MAP: Record<string, string> = {
  LAA: "Large-Artery Atherosclerosis (LAA)",
  CE: "Cardioembolic (CE)",
  SVO: "Small-Vessel Occlusion (SVO)",
  CR: "Cryptogenic (CR)",
  OE: "Other Etiology (OE)",
  "Lobar ICH": "Lobar Intracerebral Hemorrhage",
  "Deep ICH (Basalganglien/Thalamus)": "Deep Intracerebral Hemorrhage",
  "Cerebellar ICH": "Cerebellar Hemorrhage",
  "Brainstem ICH": "Brainstem Hemorrhage",
  "Subarachnoid Hemorrhage (SAH)": "Subarachnoid Hemorrhage (SAH)",
};

const MEDICAL_EXPLANATIONS: Record<string, string> = {
  LAA: "Atherosclerotic narrowing or occlusion of a major brain artery. Treated with antiplatelet agents and statins; carotid intervention if indicated.",
  CE: "Cardioembolic stroke, usually due to atrial fibrillation. Oral anticoagulation (NOAC or Warfarin) is recommended.",
  SVO: "Small-vessel occlusion (lacunar infarction). Controlled blood pressure and single antiplatelet therapy are standard.",
  CR: "Cryptogenic stroke (ESUS). Requires extended cardiac monitoring to rule out atrial fibrillation.",
  OE: "Stroke due to other causes such as vasculitis, dissection, or coagulopathies. Treatment depends on underlying disease.",
  "Lobar ICH": "Bleeding within the cerebral lobes, often associated with cerebral amyloid angiopathy. Usually non-hypertensive.",
  "Deep ICH (Basalganglien/Thalamus)": "Bleeding in basal ganglia or thalamus, typically hypertensive in origin. Common and severe subtype.",
  "Cerebellar ICH": "Bleeding in the cerebellum. May cause acute ataxia or compression of the brainstem; often requires surgical evacuation.",
  "Brainstem ICH": "Bleeding in pons or midbrain. Critical prognosis, often associated with loss of consciousness.",
  "Subarachnoid Hemorrhage (SAH)": "Bleeding into the subarachnoid space, most often due to aneurysm rupture. Requires urgent neurosurgical assessment.",
};

const REFERENCES = [
  "AHA/ASA Guidelines for Early Management of Acute Ischemic Stroke (2019).",
  "European Stroke Organisation Guidelines for Ischaemic Stroke (2021).",
  "AHA/ASA Guidelines for Management of Spontaneous Intracerebral Hemorrhage (2022).",
  "ESO Guidelines on Intracerebral Haemorrhage (2023).",
  "TOAST Classification: Stroke 1993;24:35–41.",
];

export default async function generatePDF({
  fileName, diagnosis, confidence, severity, therapy, subtype, probability, imageUrl, lesions,
}: PDFData) {

  const doc = new jsPDF();
  const today = new Date().toLocaleDateString("de-DE");
  const time = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  let y = 25;

  const addText = (text: string, x: number, fontSize: number = 11, bold = false) => {
    if (y > 275) { doc.addPage(); y = 25; }
    doc.setFont("Helvetica", bold ? "bold" : "normal");
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, 170);
    doc.text(lines, x, y);
    y += lines.length * (fontSize * 0.45) + 3;
  };

  const section = (title: string, color: [number, number, number] = [0, 0, 0]) => {
    y += 8;
    doc.setDrawColor(...color);
    doc.setLineWidth(0.6);
    doc.line(15, y, 195, y);
    y += 6;
    doc.setTextColor(...color);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.text(title, 20, y);
    y += 6;
    doc.setTextColor(0, 0, 0);
  };

  const isIschemic = diagnosis.toUpperCase().includes("ISC");
  const isHemorrhagic = diagnosis.toUpperCase().includes("HEM");
  const headerColor = isIschemic ? [40, 90, 190] : isHemorrhagic ? [200, 0, 0] : [80, 80, 80];

  doc.setFillColor(...headerColor);
  doc.rect(0, 0, 210, 20, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(16);
  doc.text("STROKE DIAGNOSTIC REPORT", 20, 13);
  doc.setTextColor(0, 0, 0);

  section("Patient Information", headerColor);
  addText(`Date of Examination: ${today} at ${time}`, 20);
  addText(`Image File: ${fileName}`, 20);
  addText(`Report from NeuroScan Diagnostic System`, 20);

  section("Imaging Overview", headerColor);
      addText("MRI (DWI) or CT scan analyzed by the diagnostic system.", 20);

  if (imageUrl) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.crossOrigin = "anonymous";
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error("Image load failed"));
        i.src = imageUrl;
      });
      const maxW = 120, maxH = 100;
      let iw = img.width, ih = img.height;
      if (iw > maxW) { ih *= maxW / iw; iw = maxW; }
      if (ih > maxH) { iw *= maxH / ih; ih = maxH; }
      doc.addImage(img, "JPEG", 20, y, iw, ih);
      if (lesions) {
        lesions.forEach((l) => {
          const cx = 20 + (l.x / 100) * iw;
          const cy = y + (l.y / 100) * ih;
          doc.setDrawColor(l.type === "ischemic" ? 40 : 200, l.type === "ischemic" ? 90 : 0, l.type === "ischemic" ? 190 : 0);
          doc.setLineWidth(1.2);
          doc.circle(cx, cy, Math.max(6, l.radius * 0.4), "D");
        });
      }
      y += ih + 10;
      addText("Fig. 1: Analyzed scan with lesion markers.", 20, 9);
    } catch {
      addText("Image could not be loaded.", 20);
    }
  }

  doc.addPage(); y = 25;
  section("Findings", headerColor);

  if (isIschemic) addText("Acute ischemic stroke detected. DWI hyperintensities indicate restricted diffusion.", 20);
  if (isHemorrhagic) addText("Intracerebral hemorrhage detected. Hyperdense regions indicate acute bleeding.", 20);

  if (confidence !== undefined) addText(`Confidence: ${(confidence * 100).toFixed(1)}%`, 20, 11, true);
  if (severity) addText(`Severity: ${severity.toUpperCase()}`, 20, 11, true);

  if (subtype) {
    const subtypeName = SUBTYPE_LABEL_MAP[subtype] || subtype;
    addText(`Subtype: ${subtypeName}`, 20, 12, true);
    if (MEDICAL_EXPLANATIONS[subtype]) addText(MEDICAL_EXPLANATIONS[subtype], 20);
  }

  section("Therapy Recommendations", headerColor);

  if (isIschemic) {
    addText("Acute Management:", 20, 12, true);
    addText("• IV Thrombolysis within 4.5 hours if eligible.", 25);
    addText("• Endovascular thrombectomy up to 24h for LVO.", 25);
    addText("• Antiplatelet or anticoagulation depending on subtype.", 25);
    addText("• Maintain BP <185/110 mmHg during treatment.", 25);

    if (subtype === "CE") addText("Subtype CE → Long-term oral anticoagulation indicated.", 25);
    if (subtype === "LAA") addText("Subtype LAA → Dual antiplatelet therapy and statins recommended.", 25);
    if (subtype === "SVO") addText("Subtype SVO → Single antiplatelet therapy and BP control advised.", 25);
  }

  if (isHemorrhagic) {
    addText("Acute Management:", 20, 12, true);
    addText("• Lower BP rapidly to target <140 mmHg systolic.", 25);
    addText("• Reverse anticoagulation (Vitamin K, PCC, Idarucizumab).", 25);
    addText("• Consider surgical evacuation if mass effect present.", 25);
    addText("• Manage intracranial pressure and prevent rebleeding.", 25);

    if (subtype?.includes("Cerebellar")) addText("Cerebellar ICH → Surgical evacuation often indicated.", 25);
    if (subtype?.includes("Lobar")) addText("Lobar ICH → Evaluate for amyloid angiopathy; avoid anticoagulation.", 25);
    if (subtype?.includes("Deep")) addText("Deep ICH → Strict BP control; usually managed conservatively.", 25);
    if (subtype?.includes("SAH")) addText("SAH → Immediate neurosurgical consultation for aneurysm repair.", 25);
  }

  section("Follow-up & Secondary Prevention", headerColor);
  addText("• Early rehabilitation: physiotherapy, speech, occupational therapy.", 25);
  addText("• Long-term risk control: BP <140/90 mmHg, LDL <70 mg/dL, HbA1c <7%.", 25);
  addText("• Secondary prevention per subtype and etiology.", 25);
  addText("• Neurological reassessment within 24–48 hours.", 25);

  section("References", headerColor);
  REFERENCES.forEach((r) => addText(r, 20, 9));

  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text("This report is for research purposes only. Clinical validation required.", 20, 285);

  const safeName = fileName?.replace(/[^a-zA-Z0-9.-]/g, "_") || "report";
  doc.save(`Stroke_Report_${safeName}_${today.replace(/\./g, "-")}.pdf`);
}

