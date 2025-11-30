// @author Malaz al Mahdi

import { useLocation, Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import generatePDF from "../components/generatePDF";
import BrainVisualization from "../components/BrainVisualization";

interface Therapy { thrombolysis: boolean; thrombectomy: boolean; }
interface LesionData {
  x: number;
  y: number;
  radius: number;
  confidence: number;
  type: 'ischemic' | 'hemorrhagic' | 'other';
  description: string;
}
interface StateType {
  fileName: string;
  imgURL?: string | null;
  diagnosis: string;
  confidence?: number;
  severity?: string;
  therapy?: Therapy;
  subtype?: string | null;
  probability?: Record<string, number> | null;
  lesions?: LesionData[];
}

const COLORS = ["#4c72b0", "#55a868", "#c44e52", "#8172b3", "#ccb974"];

const LABEL_MAP: Record<string, string> = {
  LAA: "Large-artery atherosclerosis (LAA)",
  CE: "Cardioembolic (CE)",
  SVO: "Small-vessel occlusion (SVO)",
  CR: "Cryptogenic (CR)",
  OE: "Other etiology (OE)",
  "Lobar ICH": "Lobar Intracerebral Hemorrhage",
  "Deep ICH (Basalganglien/Thalamus)": "Deep Intracerebral Hemorrhage",
  "Cerebellar ICH": "Cerebellar Hemorrhage",
  "Brainstem ICH": "Brainstem Hemorrhage",
  "Subarachnoid Hemorrhage (SAH)": "Subarachnoid Hemorrhage (SAH)",
};

const yesNo = (b: boolean) => (
  <span className={`font-semibold ${b ? "text-green-700" : "text-red-600"}`}>
    {b ? "yes" : "no"}
  </span>
);

const renderLabel = (p: any) => {
  const { cx, cy, midAngle, innerRadius, outerRadius, percent } = p;
  const RAD = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.7;
  const x = cx + r * Math.cos(-midAngle * RAD);
  const y = cy + r * Math.sin(-midAngle * RAD);
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={12} fill="#444">
      {(percent * 100).toFixed(1)} %
    </text>
  );
};

export default function Result() {
  const { state } = useLocation();
  const {
    fileName, imgURL, diagnosis,
    confidence, severity, therapy,
    subtype, probability, lesions,
  } = (state || {}) as StateType;

  const isIschemic = diagnosis?.toUpperCase().includes("ISC");
  const isHemorrhagic = diagnosis?.toUpperCase().includes("HEM");

  const pieData = probability
    ? Object.entries(probability)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
    : [];

  const handleLesionClick = (lesion: LesionData) => {
    alert(
      `Lesion Details:\n\nType: ${lesion.type}\nConfidence: ${(lesion.confidence * 100).toFixed(1)}%\nDescription: ${lesion.description}`
    );
  };

  return (
    <div className="px-12 py-8 space-y-12">
      <h1 className="text-4xl font-serif mb-4">Result</h1>

      <div className="flex flex-wrap gap-12">
        <div className="flex flex-col">
          {imgURL ? (
            <BrainVisualization
              imageUrl={imgURL}
              fileName={fileName || "Unknown"}
              lesions={lesions || []}
              diagnosis={diagnosis}
              severity={severity}
              onLesionClick={handleLesionClick}
            />
          ) : (
            <div className="w-72 h-72 border flex items-center justify-center text-gray-400">
              No Image
            </div>
          )}
        </div>

        <div className="flex-1 min-w-[320px] space-y-10">
          <section>
            <h2 className="text-2xl font-serif mb-2">Diagnosis</h2>
            <ul className="list-disc ml-8 text-gray-700 space-y-1">
              <li>
                <b>Automatically detected:</b>{" "}
                <span
                  className={
                    diagnosis?.toUpperCase().startsWith("HEM")
                      ? "text-red-600 font-semibold"
                      : "text-blue-700 font-semibold"
                  }
                >
                  {diagnosis}
                </span>
              </li>

              {subtype && (
                <li>
                  <b>Subtype:</b>{" "}
                  <span
                    className={
                      isHemorrhagic
                        ? "text-red-700 font-semibold"
                        : "text-blue-800 font-semibold"
                    }
                  >
                    {LABEL_MAP[subtype] ?? subtype}
                  </span>
                </li>
              )}

              {confidence !== undefined && (
                <li>Confidence: {(confidence * 100).toFixed(1)} %</li>
              )}
              {severity && <li>Severity: {severity}</li>}
            </ul>
          </section>

          {/* ─────────────── Therapie ─────────────── */}
          <section>
            <h2 className="text-2xl font-serif mb-2">Possible Treatment</h2>

            {/* Ischemic Treatment */}
            {isIschemic && (
              <>
                <div className="ml-8 space-y-2 text-gray-700 leading-relaxed">
                  <p><b>Primary goal:</b> Recanalization and prevention of secondary events.</p>
                  <ul className="list-disc ml-6">
                    <li>IV Thrombolysis within 4.5h if eligible.</li>
                    <li>Thrombectomy for large vessel occlusion (up to 24h).</li>
                    <li>BP control &lt;185/110 mmHg before treatment.</li>
                    <li>Early rehabilitation and risk factor control.</li>
                  </ul>
                </div>

                {subtype && (
                  <div className="ml-8 mt-6 text-gray-700">
                    <h3 className="text-xl font-serif">Subtype-specific Recommendations</h3>
                    {subtype === "LAA" && (
                      <ul className="list-disc ml-6">
                        <li>Dual antiplatelet therapy (Aspirin + Clopidogrel) short-term.</li>
                        <li>Statin therapy; carotid revascularization if indicated.</li>
                      </ul>
                    )}
                    {subtype === "CE" && (
                      <ul className="list-disc ml-6">
                        <li>Oral anticoagulation for atrial fibrillation or thrombus.</li>
                        <li>Avoid dual antiplatelets.</li>
                      </ul>
                    )}
                    {subtype === "SVO" && (
                      <ul className="list-disc ml-6">
                        <li>Single antiplatelet therapy.</li>
                        <li>Strict BP and glucose control.</li>
                      </ul>
                    )}
                    {subtype === "CR" && (
                      <ul className="list-disc ml-6">
                        <li>Empirical antiplatelet therapy and cardiac monitoring.</li>
                      </ul>
                    )}
                    {subtype === "OE" && (
                      <ul className="list-disc ml-6">
                        <li>Treat underlying cause (e.g., vasculitis, dissection).</li>
                      </ul>
                    )}
                  </div>
                )}
              </>
            )}

            {isHemorrhagic && (
              <div className="ml-8 space-y-2 text-gray-700 leading-relaxed">
                <p><b>Primary goal:</b> Prevent hematoma expansion and manage intracranial pressure.</p>
                <ul className="list-disc ml-6">
                  <li>Rapid BP lowering to ~140 mmHg systolic.</li>
                  <li>Reverse anticoagulation (Vitamin K, PCC, Idarucizumab).</li>
                  <li>Consider surgery for cerebellar or lobar ICH.</li>
                  <li>Osmotherapy (Mannitol or hypertonic saline) if ICP ↑.</li>
                </ul>

                {subtype && (
                  <div className="mt-4">
                    <h3 className="text-xl font-serif mb-1">Subtype-specific Notes ({subtype})</h3>
                    {subtype.includes("Lobar") && (
                      <ul className="list-disc ml-6">
                        <li>Often related to cerebral amyloid angiopathy.</li>
                        <li>Avoid anticoagulation; control recurrent bleeding risk.</li>
                      </ul>
                    )}
                    {subtype.includes("Deep") && (
                      <ul className="list-disc ml-6">
                        <li>Typically hypertensive origin.</li>
                        <li>Strict BP control; usually managed conservatively.</li>
                      </ul>
                    )}
                    {subtype.includes("Cerebellar") && (
                      <ul className="list-disc ml-6">
                        <li>Evacuation if compression of brainstem or hydrocephalus.</li>
                        <li>Monitor for balance and coordination recovery.</li>
                      </ul>
                    )}
                    {subtype.includes("Brainstem") && (
                      <ul className="list-disc ml-6">
                        <li>Critical condition; neurosurgical management rarely possible.</li>
                        <li>Focus on supportive intensive care.</li>
                      </ul>
                    )}
                    {subtype.includes("Subarachnoid") && (
                      <ul className="list-disc ml-6">
                        <li>Usually aneurysmal rupture; immediate CTA/MRA recommended.</li>
                        <li>Urgent neurosurgical or endovascular intervention.</li>
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            {!isIschemic && !isHemorrhagic && (
              <p className="ml-8 text-gray-500">No treatment recommendations available.</p>
            )}

            {therapy && (
              <ul className="list-disc ml-8 mt-4 text-gray-700 space-y-1">
                <li>Thrombolysis suitable: {yesNo(therapy.thrombolysis)}</li>
                <li>Thrombectomy recommended: {yesNo(therapy.thrombectomy)}</li>
              </ul>
            )}
          </section>

          {lesions && lesions.length > 0 && (
            <section>
              <h2 className="text-2xl font-serif mb-2">Detected Lesions</h2>
              <div className="ml-8 space-y-2">
                {lesions.map((lesion, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded border-l-4 border-red-400">
                    <div className="flex items-center space-x-2 mb-1">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor:
                            lesion.type === "ischemic" ? "#ff4444" :
                            lesion.type === "hemorrhagic" ? "#ff8800" : "#4444ff",
                        }}
                      />
                      <span className="font-semibold">Lesion {index + 1}</span>
                      <span className="text-sm text-gray-600">
                        ({(lesion.confidence * 100).toFixed(1)}% Confidence)
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{lesion.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <button
            onClick={async () => {
              try {
                await generatePDF({
                  fileName,
                  diagnosis,
                  subtype,
                  confidence,
                  severity,
                  therapy,
                  probability: probability || undefined,
                  imageUrl: imgURL || undefined,
                  lesions: lesions || undefined,
                });
              } catch (error) {
                alert("Error generating PDF. Please try again.");
              }
            }}
            className="ml-8 mt-4 px-4 py-2 bg-blue-900 text-white rounded hover:bg-blue-800"
          >
            Download Medical Report (PDF)
          </button>
        </div>

        {/* ─────────────── Chart ─────────────── */}
        <div className="w-72 flex flex-col items-center">
          {pieData.length ? (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    dataKey="value"
                    label={renderLabel}
                    labelLine={false}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-4 space-y-1 text-sm">
                {pieData.map((d, i) => (
                  <li key={d.name} className="flex items-start gap-2">
                    <span
                      className="w-3 h-3 mt-[6px] rounded-sm shrink-0"
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    <span className="leading-tight">
                      {LABEL_MAP[d.name] ?? d.name}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="w-full h-[260px] border-2 border-gray-400 rounded flex items-center justify-center text-gray-500">
              No probabilities available
            </div>
          )}
        </div>
      </div>

      <Link to="/" className="underline text-blue-600 inline-block mt-10">
        ⬅ Back
      </Link>
    </div>
  );
}

