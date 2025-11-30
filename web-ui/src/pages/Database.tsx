// @author Malaz al Mahdi

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { groupBySubject } from "../utils/groupBySubject";
import type { DatasetEntry, SubjectGroup } from "../utils/groupBySubject";
import { ChevronDown, ChevronRight, Eye, Download } from "lucide-react";

const diseaseButtons = [
  { id: "all", label: "All stroke datasets" },
  { id: "ischemic", label: "Ischemic Stroke" },
  { id: "hemorrhagic", label: "Hemorrhagic Stroke (ICH)" },
  { id: "mean", label: "Mean Images" },
];

export default function Database() {
  const [groups, setGroups] = useState<SubjectGroup[]>([]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  /* fetch once on mount */
  useEffect(() => {
    fetch("http://127.0.0.1:8000/datasets")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: DatasetEntry[]) => {
        const grouped = groupBySubject(data);

        // cq500 manuell hinzufügen falls backend nichts findet
        const hasCQ500 = grouped.some((g) =>
          g.subject.toLowerCase().includes("cq500")
        );
        if (!hasCQ500) {
          grouped.push({
            subject: "Hämorrhagie",
            modality: "CQ500",
            files: [
              {
                file_name: "Hämorrhagie/CQ500 (CT Dataset - non-NIfTI)",
                size_kb: 0,
                modified: Date.now(),
              },
            ],
          });
        }

        setGroups(grouped);
      })
      .catch(() => setError("Could not load dataset list"))
      .finally(() => setLoading(false));
  }, []);

  const toggle = (key: string) =>
    setOpen((o) => ({ ...o, [key]: !o[key] }));

  const filterGroups = () => {
    if (filter === "all") return groups;
    if (filter === "ischemic")
      return groups.filter((g) =>
        ["isch", "ischemic"].some((k) =>
          g.subject.toLowerCase().includes(k)
        )
      );
    if (filter === "hemorrhagic")
      return groups.filter((g) => {
        const subj = g.subject.toLowerCase();
        return (
          subj.includes("cq500") ||
          subj.includes("phe") ||
          subj.includes("hämorrhag") ||
          subj.includes("haemorrhag") ||
          subj.includes("hemorrhag") ||
          subj.includes("ich")
        );
      });

    if (filter === "mean")
      return groups.filter((g) =>
        g.subject.toLowerCase().includes("mean")
      );
    return [];
  };

  return (
    <div className="relative h-screen w-screen flex flex-col items-center bg-gray-50">
      <h1 className="mt-16 text-6xl font-serif font-semibold text-gray-700">
        NeuroScan
      </h1>

    <div className="mt-6">
      <a
        href="/"
        className="inline-block px-6 py-2 bg-[#173153] text-white font-medium rounded-xl hover:bg-[#1a3d5f] transition-colors shadow-md"
      >
        ← Back to Home
      </a>
    </div>


      <div className="flex-1 w-full flex flex-col items-center pt-10 overflow-y-auto">
        {/* ----------- category buttons ------------ */}
        <div className="mb-6 flex gap-3 flex-wrap justify-center">
          {diseaseButtons.map((b) => (
            <button
              key={b.id}
              onClick={() => setFilter(b.id)}
              className={`px-4 py-2 rounded-xl border text-lg font-medium
                ${
                  filter === b.id
                    ? "bg-gray-200 border-gray-700"
                    : "border-gray-400 hover:bg-gray-100"
                }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="w-full max-w-2xl space-y-4">
          <h2 className="text-2xl font-semibold mb-2">
            Available Datasets
          </h2>

          {loading && <p className="text-gray-500">loading …</p>}
          {error && <p className="text-red-600">{error}</p>}
          {!loading && !error && filterGroups().length === 0 && (
            <p className="text-gray-500">No files found.</p>
          )}

          {(() => {
            const filtered = filterGroups();

            if (filter === "mean" || filter === "all") {
              const meanFiles = filtered.filter((g) =>
                g.subject.toLowerCase().includes("mean")
              );
              const others = filtered.filter(
                (g) => !g.subject.toLowerCase().includes("mean")
              );

              const key = "mean_images";
              const isOpen = open[key];

              return (
                <>
                  {others.map((g) => {
                    const groupKey = `${g.subject}/${g.modality}`;
                    const groupOpen = open[groupKey];
                    return (
                      <div key={groupKey} className="border rounded-xl bg-white shadow-sm">
                        <button
                          onClick={() => toggle(groupKey)}
                          className="w-full flex items-center justify-between px-4 py-3 text-left"
                        >
                          <span className="font-medium text-gray-700">
                            {g.subject} ▸ {g.modality}
                          </span>
                          {groupOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>
                        {groupOpen && (
                          <ul className="px-6 pb-4 space-y-2">
                            {g.files.map((f) => {
                              const rawUrl = `http://127.0.0.1:8000/files/${encodeURIComponent(
                                f.file_name
                              )}`;
                              const viewUrl = `/viewer.html?file=${encodeURIComponent(rawUrl)}`;
                              return (
                                <li key={f.file_name} className="flex items-center justify-between text-sm">
                                  <span className="text-gray-800">
                                    {f.file_name.split("/").pop()}
                                    <span className="ml-2 text-gray-500">
                                      ({f.size_kb} kB)
                                    </span>
                                  </span>
                                  <span className="flex gap-3">
                                    <a
                                      href={viewUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title="View"
                                      className="text-gray-500 hover:text-gray-700"
                                    >
                                      <Eye size={16} />
                                    </a>
                                    <a
                                      href={rawUrl}
                                      download
                                      title="Download"
                                      className="text-gray-500 hover:text-gray-700"
                                    >
                                      <Download size={16} />
                                    </a>
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    );
                  })}

                  {meanFiles.length > 0 && (
                    <div className="border rounded-xl bg-white shadow-sm">
                      <button
                        onClick={() => toggle(key)}
                        className="w-full flex items-center justify-between px-4 py-3 text-left"
                      >
                        <span className="font-medium text-gray-700">
                          Mean Images ▸ Aggregated PCA Results
                        </span>
                        {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      </button>
                      {isOpen && (
                        <ul className="px-6 pb-4 space-y-2">
                          {meanFiles.flatMap((g) =>
                            g.files.map((f) => {
                              const rawUrl = `http://127.0.0.1:8000/files/${encodeURIComponent(
                                f.file_name
                              )}`;
                              const viewUrl = `/viewer.html?file=${encodeURIComponent(rawUrl)}`;
                              return (
                                <li key={f.file_name} className="flex items-center justify-between text-sm">
                                  <span className="text-gray-800">
                                    {f.file_name.split("/").pop()}
                                    <span className="ml-2 text-gray-500">
                                      ({f.size_kb} kB)
                                    </span>
                                  </span>
                                  <span className="flex gap-3">
                                    <a
                                      href={viewUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title="View"
                                      className="text-gray-500 hover:text-gray-700"
                                    >
                                      <Eye size={16} />
                                    </a>
                                    <a
                                      href={rawUrl}
                                      download
                                      title="Download"
                                      className="text-gray-500 hover:text-gray-700"
                                    >
                                      <Download size={16} />
                                    </a>
                                  </span>
                                </li>
                              );
                            })
                          )}
                        </ul>
                      )}
                    </div>
                  )}
                </>
              );
            }

            return filtered.map((g) => {
              const key = `${g.subject}/${g.modality}`;
              const isOpen = open[key];
              return (
                <div key={key} className="border rounded-xl bg-white shadow-sm">
                  <button
                    onClick={() => toggle(key)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left"
                  >
                    <span className="font-medium text-gray-700">
                      {g.subject} ▸ {g.modality}
                    </span>
                    {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </button>
                  {isOpen && (
                    <ul className="px-6 pb-4 space-y-2">
                      {g.files.map((f) => {
                        const rawUrl = `http://127.0.0.1:8000/files/${encodeURIComponent(
                          f.file_name
                        )}`;
                        const viewUrl = `/viewer.html?file=${encodeURIComponent(rawUrl)}`;
                        return (
                          <li key={f.file_name} className="flex items-center justify-between text-sm">
                            <span className="text-gray-800">
                              {f.file_name.split("/").pop()}
                              <span className="ml-2 text-gray-500">({f.size_kb} kB)</span>
                            </span>
                            <span className="flex gap-3">
                              <a
                                href={viewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="View"
                                className="text-gray-500 hover:text-gray-700"
                              >
                                <Eye size={16} />
                              </a>
                              <a
                                href={rawUrl}
                                download
                                title="Download"
                                className="text-gray-500 hover:text-gray-700"
                              >
                                <Download size={16} />
                              </a>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            });
          })()}

          <div className="max-w-2xl mt-12 pb-10 text-sm text-gray-600">
            <h3 className="text-lg font-semibold mb-2 text-gray-700">
              Dataset Sources
            </h3>
            <ul className="list-disc list-inside space-y-1">
              {filter === "ischemic" && (
                <li>
                  <a
                    href="https://openneuro.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    OpenNeuro – Ischemic Stroke MRI Collections
                  </a>
                </li>
              )}
              {filter === "hemorrhagic" && (
                <>
                  <li>
                    <a
                      href="https://www.qure.ai/datasets/cq500"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      CQ500 Dataset – Hemorrhagic Stroke CT Scans (Qure.ai)
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://radiopaedia.org/articles/intracerebral-hemorrhage"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      Radiopaedia – Intracerebral Hemorrhage Reference
                    </a>
                  </li>
                </>
              )}
              {filter === "mean" && (
                <li>
                  <span className="text-gray-600">
                    Mean PCA Images (NeuroScan internal data)
                  </span>
                </li>
              )}
              {filter === "all" && (
                <>
                  <li>
                    <a
                      href="https://openneuro.org/"
                      target="_blank"
                      className="text-blue-600 hover:underline"
                    >
                      OpenNeuro – Ischemic MRI
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.qure.ai/datasets/cq500"
                      target="_blank"
                      className="text-blue-600 hover:underline"
                    >
                      CQ500 – Hemorrhagic CT
                    </a>
                  </li>
                </>
              )}
            </ul>
            <p className="text-gray-500 text-xs mt-3">
              These datasets are provided for research and educational purposes only.
            </p>
          </div>
        </div>
      </div>


    </div>
  );
}

