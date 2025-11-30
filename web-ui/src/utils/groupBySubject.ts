// @author Malaz al Mahdi

export interface DatasetEntry {
  file_name: string;
  size_kb: number;
  modified: number;
}

export interface SubjectGroup {
  subject: string;
  modality: string;
  files: DatasetEntry[];
}

export function groupBySubject(data: DatasetEntry[]): SubjectGroup[] {
  const map = new Map<string, SubjectGroup>();

  data.forEach((d) => {
    const [subject, modality] = d.file_name.split("/", 3) as [string, string];
    const key = `${subject}/${modality}`;

    if (!map.has(key)) {
      map.set(key, { subject, modality, files: [] });
    }
    map.get(key)!.files.push(d);
  });

  return Array.from(map.values()).sort((a, b) =>
    a.subject.localeCompare(b.subject) ||
    a.modality.localeCompare(b.modality)
  );
}

