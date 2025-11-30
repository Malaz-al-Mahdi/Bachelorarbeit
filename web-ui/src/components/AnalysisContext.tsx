// @author Malaz al Mahdi

import React, { createContext, useState, useEffect } from "react";

export interface AnalysisEntry {
  id: string;
  fileName: string;
  result: string;
  createdAt: number;
}

interface AnalysisContextType {
  entries: AnalysisEntry[];
  addEntry: (fileName: string, result: string) => void;
}

export const AnalysisContext = createContext<AnalysisContextType>(null!);

export function AnalysisProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<AnalysisEntry[]>(() => {
    const stored = localStorage.getItem("analysisEntries");
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem("analysisEntries", JSON.stringify(entries));
  }, [entries]);

  const addEntry = (fileName: string, result: string) => {
    setEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        fileName,
        result,
        createdAt: Date.now(),
      },
    ]);
  };

  return (
    <AnalysisContext.Provider value={{ entries, addEntry }}>
      {children}
    </AnalysisContext.Provider>
  );
}

