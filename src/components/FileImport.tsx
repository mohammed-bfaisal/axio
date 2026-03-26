import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type { RawRow } from '../types';

type Props = {
  onData: (rows: RawRow[], fileName?: string) => void;
};

export default function FileImport({ onData }: Props) {
  const handleFile = async (file: File) => {
    const isCsv = file.name.toLowerCase().endsWith('.csv');
    if (isCsv) {
      Papa.parse<RawRow>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => onData(results.data, file.name),
      });
      return;
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<RawRow>(firstSheet, { defval: '' });
    onData(json, file.name);
  };

  return (
    <label className="upload-card">
      <input
        type="file"
        accept=".csv,.xlsx,.xls"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <div className="upload-emoji">📊</div>
      <div className="upload-title">Upload CSV or Excel</div>
      <div className="upload-text">Drop in your dataset and start building your chart race immediately.</div>
    </label>
  );
}
