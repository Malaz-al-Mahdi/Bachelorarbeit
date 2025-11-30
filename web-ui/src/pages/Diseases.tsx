// @author Malaz al Mahdi

import { Link } from "react-router-dom";
import { diseases } from "../data/diseaseData";

const firstSentence = (txt: string) => txt.split(".")[0] + ".";

export default function Diseases() {
  return (
    <div className="relative min-h-screen w-screen flex flex-col items-center bg-gray-50 text-gray-800">
      <h1 className="mt-16 text-6xl font-serif font-semibold text-gray-700 drop-shadow-sm">
        NeuroScan
      </h1>

      <div className="flex-1 w-full flex items-start justify-center pt-12 pb-20">
        <div className="w-full max-w-2xl space-y-8 px-6">
          <h2 className="text-3xl font-semibold text-center text-gray-700">
            Disease Categories
          </h2>

          <div className="grid grid-cols-1 gap-6">
            {diseases.map((d) => (
              <Link
                key={d.id}
                to={`/diseases/${d.id}`}
                className="block border border-gray-200 rounded-2xl bg-white p-6 shadow-sm hover:shadow-md hover:border-gray-400 transition-all duration-200"
              >
                <p className="text-xl font-semibold text-gray-800 mb-2">
                  {d.title}
                </p>
                <p className="text-sm text-gray-600">
                  {firstSentence(d.overview)}
                </p>
              </Link>
            ))}
          </div>

          <div className="text-center pt-8">
            <Link
              to="/"
              className="inline-block text-blue-600 font-medium hover:underline"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

