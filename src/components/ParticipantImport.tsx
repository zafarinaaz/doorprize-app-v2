import * as XLSX from 'xlsx';

export function cleanParticipantNames(rawItems: unknown[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of rawItems) {
    const cleaned = String(item ?? '').trim();
    if (!cleaned) continue;

    // Hindari nama ganda yang persis sama
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
  }

  return result;
}

export async function parseParticipantFile(file: File): Promise<string[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];

  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  if (rows.length === 0) return [];

  // Cek apakah ada header kolom nama, kalau tidak pakai kolom pertama
  const firstRowKeys = Object.keys(rows[0]);
  const nameKey =
    firstRowKeys.find((key) =>
      ['nama', 'name', 'peserta', 'participant'].includes(
        key.trim().toLowerCase()
      )
    ) ?? firstRowKeys[0];

  const rawValues = rows.map((row) => row[nameKey]);
  return cleanParticipantNames(rawValues);
}