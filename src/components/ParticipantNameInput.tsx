'use client';

import React, { useRef, useState } from 'react';
import { cleanParticipantNames, parseParticipantFile } from './ParticipantImport';

export type ParticipantMode = 'number' | 'name';

interface ParticipantNameInputProps {
  participantMode: ParticipantMode;
  onChangeParticipantMode: (mode: ParticipantMode) => void;
  availableNames: string[];
  onChangeAvailableNames: (names: string[]) => void;
}

export function ParticipantNameInput({
  participantMode,
  onChangeParticipantMode,
  availableNames,
  onChangeAvailableNames,
}: ParticipantNameInputProps) {
  const [manualInput, setManualInput] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isNameMode = participantMode === 'name';

  // Helper: tambah nama baru & otomatis lock mode ke 'name'
  const addNamesAndLockMode = (incoming: string[]) => {
    const merged = cleanParticipantNames([...availableNames, ...incoming]);
    onChangeAvailableNames(merged);
    if (merged.length > 0 || incoming.length > 0) {
      onChangeParticipantMode('name');
    }
  };

  // Ganti daftar penuh dari file (tetap lock mode ke 'name')
  const replaceNamesFromFile = (imported: string[]) => {
    onChangeAvailableNames(imported);
    onChangeParticipantMode('name');
  };

  const handleManualAdd = () => {
    const trimmed = manualInput.trim();
    if (!trimmed) return;

    setErrorMsg(null);
    addNamesAndLockMode([trimmed]);
    setManualInput('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setIsImporting(true);

    try {
      const parsed = await parseParticipantFile(file);
      if (parsed.length === 0) {
        setErrorMsg('Tidak ada nama peserta yang terbaca di file.');
        return;
      }
      replaceNamesFromFile(parsed);
    } catch {
      setErrorMsg('Gagal membaca file. Pastikan format Excel/CSV valid.');
    } finally {
      setIsImporting(false);
      // Reset input file agar file yang sama bisa dipilih ulang jika perlu
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveSingleName = (nameToRemove: string) => {
    const next = availableNames.filter((item) => item !== nameToRemove);
    onChangeAvailableNames(next);
    // Sengaja TIDAK mengubah participantMode kembali ke 'number'
  };

  const handleClearAllNames = () => {
    onChangeAvailableNames([]);
    // Sengaja TIDAK mengubah participantMode kembali ke 'number'
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-700/70 bg-slate-900/80 p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">Peserta Nama (Opsional)</h3>
          <p className="text-xs text-slate-400">
            Jika diisi, mode nomor undian otomatis nonaktif dan kartu menampilkan nama peserta.
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isNameMode
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'bg-slate-800 text-slate-300 border border-slate-700'
          }`}
        >
          Mode: {isNameMode ? 'Nama Peserta (Aktif)' : 'Nomor Undian'}
        </span>
      </div>

      {/* Upload File Excel / CSV */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          className="hidden"
          id="participant-name-file"
        />
        <label
          htmlFor="participant-name-file"
          className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          {isImporting ? 'Mengimpor...' : 'Import File Nama (.xlsx/.csv)'}
        </label>

        {availableNames.length > 0 && (
          <button
            type="button"
            onClick={handleClearAllNames}
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
          >
            Hapus Semua Nama
          </button>
        )}
      </div>

      {/* Input Nama Manual */}
      <div className="flex gap-2">
        <input
          type="text"
          value={manualInput}
          onChange={(e) => setManualInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleManualAdd();
            }
          }}
          placeholder="Ketik nama peserta lalu tekan Enter..."
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleManualAdd}
          className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Tambah
        </button>
      </div>

      {errorMsg && (
        <p className="text-xs font-medium text-rose-400">{errorMsg}</p>
      )}

      {/* Daftar Nama Tersedia */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Daftar Nama Siap Diundi</span>
          <span className="font-semibold text-slate-200">
            {availableNames.length} peserta
          </span>
        </div>

        {availableNames.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 py-4 text-center text-xs text-slate-500">
            Belum ada nama peserta. {isNameMode ? 'Mode tetap di Nama Peserta (daftar kosong).' : 'Menggunakan mode nomor undian.'}
          </div>
        ) : (
          <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            {availableNames.map((name) => (
              <span
                key={name}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200"
              >
                <span className="max-w-[180px] truncate">{name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSingleName(name)}
                  aria-label={`Hapus ${name}`}
                  className="text-slate-400 hover:text-rose-400"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}