// @author Malaz al Mahdi

import { useParams, Link } from "react-router-dom";
import { diseases } from "../data/diseaseData";

export default function DiseaseDetail() {
  const { id } = useParams();
  const disease = diseases.find((d) => d.id === id);

  if (!disease) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-800">
        <p className="text-red-600 mb-4 text-lg">Disease not found.</p>
        <Link to="/diseases" className="text-blue-600 underline">
          ← Back to overview
        </Link>
      </div>
    );
  }

  const Section = ({
    title,
    items,
  }: {
    title: string;
    items: string[];
  }) => (
    <section>
      <h3 className="text-xl font-semibold mt-8 mb-3 text-gray-800">
        {title}
      </h3>
      <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="relative min-h-screen w-screen flex flex-col items-center bg-gray-50 overflow-y-auto text-gray-800">
      <h1 className="mt-12 text-5xl font-serif font-semibold text-gray-700 drop-shadow-sm">
        {disease.title}
      </h1>

      <div className="w-full max-w-3xl px-6 pb-16">
        <p className="mt-8 text-gray-800 leading-relaxed">{disease.overview}</p>

        <Section title="Common subtypes" items={disease.subtypes} />
        <Section title="Typical symptoms" items={disease.symptoms} />
        <Section title="Diagnostics" items={disease.diagnostics} />
        <Section title="Treatment options" items={disease.therapy} />
        {disease.sources && disease.sources.length > 0 && (
          <section className="mt-10 pb-10">
            <h3 className="text-xl font-semibold mb-3 text-gray-800">Sources</h3>
            <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
              {disease.sources.map((source) => {
                // name vor : url danach
                const [label, url] = source.split(": ");
                return (
                  <li key={url}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline break-words"
                    >
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        )}


        <div className="mt-10 text-center">
          <Link
            to="/diseases"
            className="inline-block text-blue-600 font-medium hover:underline"
          >
            ← Back to overview
          </Link>
        </div>
      </div>
    </div>
  );
}

