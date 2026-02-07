import { useRef, useState } from 'react';
import Button from '@/components/ui/Button';
import { exportFileSchema } from '../domain/schema';
import type { Calculation } from '../domain/types';

interface Props {
  calculation: Calculation;
  onImport: (calculation: Calculation) => void;
}

export default function ExportImportPanel({ calculation, onImport }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  function handleExport() {
    const exportData = {
      schemaVersion: 1,
      toolType: 'realEstateRental' as const,
      payload: calculation,
    };
    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${calculation.name || 'berechnung'}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const raw = JSON.parse(event.target?.result as string);
        const result = exportFileSchema.safeParse(raw);
        if (result.success) {
          onImport(result.data.payload);
          setImportError(null);
        } else {
          const firstError = result.error.issues[0];
          setImportError(`Ungültige Datei: ${firstError?.message || 'Validierungsfehler'}`);
        }
      } catch {
        setImportError('Datei konnte nicht gelesen werden. Bitte eine gültige JSON-Datei wählen.');
      }
    };
    reader.readAsText(file);

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <Button variant="secondary" size="sm" onClick={handleExport}>
        Exportieren
      </Button>
      <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
        Importieren
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileSelect}
        className="hidden"
      />
      {importError && (
        <p className="text-sm text-red-600 w-full">{importError}</p>
      )}
    </div>
  );
}
