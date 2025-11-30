// @author Malaz al Mahdi

export interface Disease {
  id: string;
  title: string;
  overview: string;
  subtypes: string[];
  symptoms: string[];
  diagnostics: string[];
  therapy: string[];
  sources: string[];
}

export const diseases: Disease[] = [
  {
    id: "ischemic",
    title: "Ischemic Stroke",
    overview:
      "An ischemic stroke occurs when a blood clot or other blockage obstructs a cerebral artery, reducing or stopping blood flow to part of the brain. The affected tissue is deprived of oxygen and nutrients, leading to brain cell damage within minutes.",
    subtypes: [
      "Thrombotic stroke (caused by a clot forming in a brain artery)",
      "Embolic stroke (caused by a clot traveling from another part of the body)",
      "Lacunar infarction (small vessel occlusion in deep brain structures)",
    ],
    symptoms: [
      "Sudden weakness or numbness on one side of the body",
      "Difficulty speaking or understanding speech",
      "Loss of vision or double vision",
      "Dizziness, imbalance, or loss of coordination",
      "Sudden, severe headache",
    ],
    diagnostics: [
      "CT or MRI imaging to confirm ischemia and rule out hemorrhage",
      "CT angiography to identify blocked arteries",
      "Doppler ultrasound of carotid and cerebral vessels",
      "Blood tests (coagulation profile, glucose, cholesterol)",
    ],
    therapy: [
      "Intravenous thrombolysis (alteplase) within 4.5 hours of onset",
      "Mechanical thrombectomy for large vessel occlusions",
      "Antiplatelet or anticoagulant therapy for secondary prevention",
      "Control of blood pressure, glucose, and risk factors",
      "Early physiotherapy and neurorehabilitation",
    ],
    sources: [
      "American Heart Association (AHA): https://www.heart.org/en/health-topics/stroke",
      "Mayo Clinic: https://www.mayoclinic.org/diseases-conditions/stroke",
      "Radiopaedia: https://radiopaedia.org/articles/ischemic-stroke",
    ],
  },
  {
    id: "hemorrhagic",
    title: "Hemorrhagic Stroke",
    overview:
      "A hemorrhagic stroke occurs when a blood vessel ruptures and bleeds into or around the brain. The leaked blood compresses nearby brain tissue, causing cellular injury and increased intracranial pressure.",
    subtypes: [
      "Intracerebral hemorrhage (ICH)",
      "Subarachnoid hemorrhage (SAH)",
    ],
    symptoms: [
      "Sudden, severe headache (‘thunderclap headache’)",
      "Nausea, vomiting, or altered level of consciousness",
      "Weakness, paralysis, or speech difficulties",
      "Seizures",
      "Neck stiffness (especially in subarachnoid hemorrhage)",
    ],
    diagnostics: [
      "Non-contrast CT scan to detect bleeding",
      "MRI in uncertain or chronic cases",
      "CT or MR angiography to identify aneurysms or malformations",
      "Blood pressure and coagulation assessment",
    ],
    therapy: [
      "Immediate blood pressure control and reversal of anticoagulation",
      "Neurosurgical evacuation of large hematomas when indicated",
      "Treatment in a neuro-intensive care or stroke unit",
      "Secondary prevention (e.g., aneurysm clipping or coiling)",
    ],
    sources: [
      "National Institute of Neurological Disorders and Stroke (NINDS): https://www.ninds.nih.gov/",
      "Mayo Clinic: https://www.mayoclinic.org/diseases-conditions/stroke",
      "Radiopaedia: https://radiopaedia.org/articles/intracerebral-hemorrhage",
    ],
  },
];

