"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Users,
  CheckCircle2,
  MinusCircle,
  Gift,
  Search,
  RotateCcw,
  Pencil,
  Trash2,
  Check,
  Download,
  X,
  UserPlus,
  FileSpreadsheet,
} from "lucide-react";
import { Participant, Prize } from "@/types/doorprize";
import { NamedParticipant, ParticipantMode } from "@/app/page";
import { parsePrizesFromFile } from "@/utils/fileParser";
import { parseParticipantFile } from "@/components/ParticipantImport";
import {
  getImportedPrizeFile,
  ImportedPrizeFileInfo,
  loadImportedPrizeFiles,
  saveImportedPrizeFile,
} from "@/utils/storage";

interface PrepDashboardProps {
  participants: Participant[];
  prizes: Prize[];
  onGenerateParticipants: (count: number) => void;
  onToggleTakeOut: (num: number) => void;
  onAddPrize: (name: string, qty: number, isGrandPrize?: boolean) => void;
  onImportPrizes: (
    items: { name: string; quantity: number; isGrandPrize: boolean }[]
  ) => void;
  onToggleGrandPrize: (prizeId: string) => void;
  onUpdatePrize: (prizeId: string, name: string, totalQty: number) => void;
  onDeletePrize: (prizeId: string) => void;
  // Props mode nama peserta
  participantMode?: ParticipantMode;
  onChangeParticipantMode?: (mode: ParticipantMode) => void;
  nameParticipants?: NamedParticipant[];
  onAddNameParticipants?: (names: string[]) => void;
  onImportNameParticipants?: (names: string[]) => void;
  onToggleNameTakeOut?: (id: string) => void;
  onRemoveNameParticipant?: (id: string) => void;
  onClearNameParticipants?: () => void;
}

export default function PrepDashboard({
  participants,
  prizes,
  onGenerateParticipants,
  onToggleTakeOut,
  onAddPrize,
  onImportPrizes,
  onToggleGrandPrize,
  onUpdatePrize,
  onDeletePrize,
  participantMode = "number",
  onChangeParticipantMode,
  nameParticipants = [],
  onAddNameParticipants,
  onImportNameParticipants,
  onToggleNameTakeOut,
  onRemoveNameParticipant,
  onClearNameParticipants,
}: PrepDashboardProps) {
  const isNameMode = participantMode === "name";

  const [countInput, setCountInput] = useState<string>(
    String(participants.length || 77)
  );
  const [searchNum, setSearchNum] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "taken_out"
  >("all");
  const [nameStatusFilter, setNameStatusFilter] = useState<
    "all" | "active" | "taken_out"
  >("all");
  const [searchPrize, setSearchPrize] = useState<string>("");
  const [prizeName, setPrizeName] = useState<string>("");
  const [prizeQty, setPrizeQty] = useState<string>("1");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState<string>("");
  const [editQty, setEditQty] = useState<string>("1");
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [uploadedFiles, setUploadedFiles] = useState<ImportedPrizeFileInfo[]>([]);

  // State khusus input & import nama peserta
  const [manualNameInput, setManualNameInput] = useState<string>("");
  const [nameUploadStatus, setNameUploadStatus] = useState<string>("");
  const [isImportingNames, setIsImportingNames] = useState<boolean>(false);
  const [searchName, setSearchName] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nameFileInputRef = useRef<HTMLInputElement | null>(null);

  

  useEffect(() => {
    let active = true;
    loadImportedPrizeFiles()
      .then((files) => {
        if (active) setUploadedFiles(files);
      })
      .catch((err: unknown) => {
        if (active) {
          setUploadStatus(
            err instanceof Error
              ? `File tersimpan tidak dapat dimuat: ${err.message}`
              : "File tersimpan tidak dapat dimuat."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const activeNameCount = nameParticipants.filter(
    (p) => p.status === "active"
  ).length;
  const takenOutNameItems = nameParticipants.filter(
    (p) => p.status === "taken_out"
  );

  const activeCount = isNameMode
    ? activeNameCount
    : participants.filter((p) => p.status === "active").length;
  const takenOutNumbers = participants
    .filter((p) => p.status === "taken_out")
    .map((p) => p.number);
  const totalRegisteredCount = isNameMode
    ? nameParticipants.length
    : participants.length;
  const totalTakeOutCount = isNameMode
    ? takenOutNameItems.length
    : takenOutNumbers.length;
  const totalPrizeUnits = prizes.reduce((acc, p) => acc + p.totalQty, 0);

  const handleGenerate = () => {
    if (isNameMode) return;
    const parsed = Number(countInput);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    onGenerateParticipants(parsed);
  };

  const handleAddManualName = () => {
    const trimmed = manualNameInput.trim();
    if (!trimmed) return;
    onAddNameParticipants?.([trimmed]);
    onChangeParticipantMode?.("name");
    setManualNameInput("");
    setNameUploadStatus("");
  };

  const handleNameFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImportingNames(true);
    setNameUploadStatus("Memproses file nama peserta...");
    try {
      const parsedNames = await parseParticipantFile(file);
      if (parsedNames.length === 0) {
        setNameUploadStatus("Tidak ada nama peserta yang valid di file.");
        return;
      }
      onImportNameParticipants?.(parsedNames);
      onChangeParticipantMode?.("name");
      setNameUploadStatus(
        `Berhasil mengimpor ${parsedNames.length} nama peserta. Mode nomor undian nonaktif.`
      );
    } catch (err) {
      setNameUploadStatus(
        err instanceof Error ? err.message : "Gagal membaca file nama peserta."
      );
    } finally {
      setIsImportingNames(false);
      e.target.value = "";
    }
  };

  const handleAddPrizeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = prizeName.trim();
    const qty = Math.max(1, Number(prizeQty) || 1);
    if (!trimmed) return;
    onAddPrize(trimmed, qty, false);
    setPrizeName("");
    setPrizeQty("1");
  };

  const startEdit = (prize: Prize) => {
    setEditingId(prize.id);
    setEditName(prize.name);
    setEditQty(String(prize.totalQty));
  };

  const saveEdit = (prizeId: string) => {
    const trimmed = editName.trim();
    const qty = Math.max(1, Number(editQty) || 1);
    if (!trimmed) return;
    onUpdatePrize(prizeId, trimmed, qty);
    setEditingId(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus("Memproses file...");
    try {
      const imported = await parsePrizesFromFile(file);
      if (imported.length === 0) {
        setUploadStatus("Tidak ada data hadiah valid ditemukan di file.");
      } else {
        const savedFile = await saveImportedPrizeFile(file);
        onImportPrizes(imported);
        setUploadedFiles((prev) => [savedFile, ...prev]);
        setUploadStatus(
          `Berhasil mengimpor ${imported.length} item. File asli tersimpan di browser.`
        );
      }
    } catch (err) {
      setUploadStatus(
        err instanceof Error ? err.message : "Gagal membaca file."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleDownloadImportedFile = async (id: string) => {
    try {
      const file = await getImportedPrizeFile(id);
      if (!file) {
        throw new Error("File tidak ditemukan di penyimpanan browser.");
      }

      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setUploadStatus(
        err instanceof Error ? err.message : "Gagal mengunduh file tersimpan."
      );
    }
  };

  const formatFileSize = (size: number) =>
    size < 1024
      ? `${size} B`
      : size < 1024 * 1024
        ? `${(size / 1024).toFixed(1)} KB`
        : `${(size / (1024 * 1024)).toFixed(1)} MB`;

  const filteredParticipants = participants.filter((p) => {
    const matchSearch =
      searchNum.trim() === ""
        ? true
        : String(p.number).padStart(2, "0").includes(searchNum.trim()) ||
          String(p.number).includes(searchNum.trim());
    const matchFilter =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
        ? p.status === "active"
        : p.status === "taken_out";
    return matchSearch && matchFilter;
  });

  const filteredPrizes = prizes.filter((p) =>
    searchPrize.trim() === ""
      ? true
      : p.name.toLowerCase().includes(searchPrize.trim().toLowerCase())
  );

  const grandPrizeItems = filteredPrizes.filter((p) => p.isGrandPrize);
  const regularPrizeItems = filteredPrizes.filter((p) => !p.isGrandPrize);

  const formatNum = (n: number) => String(n).padStart(2, "0");

  const filteredNameParticipants = nameParticipants.filter((item) => {
    const q = searchName.trim().toLowerCase();
    const matchSearch = q === "" ? true : item.name.toLowerCase().includes(q);
    const matchFilter =
      nameStatusFilter === "all"
        ? true
        : nameStatusFilter === "active"
        ? item.status === "active"
        : item.status === "taken_out";
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-extrabold tracking-tight text-[#465E6B] sm:text-2xl">
        PERSIAPAN ACARA
      </h1>

      {/* 4 Kartu Ringkasan */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 self-stretch rounded-[20px] border-3 border-solid border-[#465E6B] bg-[linear-gradient(180deg,#ebe523_0%,#475569_98%)] px-3 py-5 text-center text-white sm:px-5 sm:py-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-slate-50/75 text-[#465e6b] shadow-[inset_0px_6px_2px_0px_rgba(0,0,0,0.25)] sm:size-20">
            <Users className="size-7 sm:size-11" strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-sm font-bold sm:text-3xl sm:leading-8 xl:text-4xl">
              Peserta Terdaftar
            </p>
            <p className="text-xl font-extrabold leading-normal sm:text-6xl">
              {totalRegisteredCount}
            </p>
          </div>
        </div>

        <div className="flex min-h-40 flex-col items-center justify-center gap-3 self-stretch rounded-[20px] border-3 border-solid border-[#465E6B] bg-[linear-gradient(180deg,#ebe523_0%,#475569_98%)] px-3 py-5 text-center text-white sm:px-5 sm:py-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-slate-50/75 text-[#465e6b] shadow-[inset_0px_6px_2px_0px_rgba(0,0,0,0.25)] sm:size-20">
            <CheckCircle2 className="size-7 sm:size-11" strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-sm font-bold sm:text-3xl sm:leading-8 xl:text-4xl">
              Peserta Aktif
            </p>
            <p className="text-xl font-extrabold leading-tight sm:text-4xl lg:text-6xl lg:leading-16">
              {activeCount}
            </p>
          </div>
        </div>

        <div className="flex min-h-40 flex-col items-center justify-center gap-3 self-stretch rounded-[20px] border-3 border-solid border-[#465E6B] bg-[linear-gradient(180deg,#ebe523_0%,#475569_98%)] px-3 py-5 text-center text-white sm:px-5 sm:py-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-slate-50/75 text-[#465e6b] shadow-[inset_0px_6px_2px_0px_rgba(0,0,0,0.25)] sm:size-20">
            <MinusCircle className="size-7 sm:size-11" strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-sm font-bold sm:text-3xl sm:leading-8 xl:text-4xl">
              Take Out
            </p>
            <p className="text-xl font-extrabold leading-tight sm:text-4xl lg:text-6xl lg:leading-16">
              {totalTakeOutCount}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-[20px] border-3 border-solid border-[#465E6B] bg-[linear-gradient(180deg,#ebe523_0%,#475569_98%)] text-center text-white sm:px-5 sm:py-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-slate-50/75 text-[#465e6b] shadow-[inset_0px_6px_2px_0px_rgba(0,0,0,0.25)] sm:size-20">
            <Gift className="size-7 sm:size-11" strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-sm font-bold sm:text-3xl sm:leading-8 xl:text-4xl">
              Total Hadiah
            </p>
            <div className="flex sm:gap-4">
              <p className="text-xl font-extrabold leading-tight sm:text-4xl lg:text-6xl lg:leading-16">
                {totalPrizeUnits}{" "}
                <span className="font-light text-3xl">unit</span>
              </p>
              <p className="text-xl font-extrabold leading-tight sm:text-4xl lg:text-6xl lg:leading-16">
                {prizes.length} <span className="font-light text-3xl">jenis</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2 Kolom Utama */}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {/* Kolom Kiri: Nomor Peserta & Nama Peserta */}
        <section className="flex flex-col space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-6">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Nomor peserta
                </h2>
                <p className="text-xs text-slate-500">
                  {isNameMode
                    ? "Mode nomor undian nonaktif karena menggunakan daftar nama peserta."
                    : "Atur siapa saja yang ikut dalam undian."}
                </p>
              </div>
              <span
                className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                  isNameMode
                    ? "bg-slate-100 text-slate-400"
                    : "bg-[#eef0ff] text-[#168fd1]"
                }`}
              >
                {isNameMode ? "Nonaktif" : `${participants.length} nomor`}
              </span>
            </div>

            <div className={isNameMode ? "opacity-50" : ""}>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Jumlah peserta
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={9999}
                  disabled={isNameMode}
                  value={countInput}
                  onChange={(e) => setCountInput(e.target.value)}
                  className="w-28 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#23a5eb] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 sm:w-40"
                />
                <button
                  type="button"
                  disabled={isNameMode}
                  onClick={handleGenerate}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 self-stretch rounded-[44px] bg-[#465e6b] px-4 text-sm font-semibold leading-4 text-white transition hover:bg-[#354c58] disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Generate Nomor
                </button>
              </div>
            </div>

            {/* Search & Filter Nomor */}
            <div
              className={`flex flex-wrap items-center gap-2 ${
                isNameMode ? "pointer-events-none opacity-50" : ""
              }`}
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-2 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  disabled={isNameMode}
                  value={searchNum}
                  onChange={(e) => setSearchNum(e.target.value)}
                  placeholder="Cari nomor..."
                  className="w-full rounded-xl border border-slate-200 py-1.5 pr-3 pl-9 text-xs text-slate-800 focus:border-[#23a5eb] focus:outline-none"
                />
              </div>
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "active", label: "Aktif" },
                    { id: "taken_out", label: "Take out" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    disabled={isNameMode}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-lg px-2.5 py-1.5 font-medium transition ${
                      statusFilter === tab.id
                        ? "bg-[#eef0ff] font-semibold text-[#168fd1]"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Klik nomor untuk mengubah status ke take out.
            </p>

            {/* Grid Kartu Nomor */}
            <div
              className={`grid max-h-72 grid-cols-6 gap-2 overflow-y-auto pr-1 lg:grid-cols-11 ${
                isNameMode ? "opacity-50" : ""
              }`}
            >
              {filteredParticipants.map((p) => {
                const isTakenOut = p.status === "taken_out";
                const isWinner =
                  p.status === "won_grand" || p.status === "won_regular";

                return (
                  <button
                    key={p.number}
                    type="button"
                    disabled={isWinner || isNameMode}
                    onClick={() => onToggleTakeOut(p.number)}
                    title={
                      isNameMode
                        ? "Mode nama peserta aktif"
                        : isWinner
                        ? "Sudah menjadi pemenang"
                        : isTakenOut
                        ? "Klik untuk memulihkan"
                        : "Klik untuk take out"
                    }
                    className={`flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                      isWinner
                        ? "cursor-not-allowed border-emerald-200 bg-emerald-50 text-emerald-700"
                        : isTakenOut
                        ? "border-rose-200 bg-rose-50/80 text-rose-400 line-through"
                        : "border-slate-200/90 bg-slate-50/70 text-slate-700 hover:border-[#23a5eb] hover:bg-[#eaf7ff] disabled:cursor-not-allowed"
                    }`}
                  >
                    {formatNum(p.number)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Box Take Out Nomor Bawah */}
          <div
            className={`rounded-xl bg-[#465e6b] p-3.5 text-[#ebe523] ${
              isNameMode ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">
                Take out{" "}
                <span className="font-normal text-white">
                  {takenOutNumbers.length} nomor
                </span>
              </span>
              <span className="text-[11px] text-[#ebe523]">
                Tidak masuk dalam undian
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {takenOutNumbers.length === 0 ? (
                <span className="text-xs text-[#ebe523]">
                  Belum ada nomor yang di-take out.
                </span>
              ) : (
                takenOutNumbers.map((num) => (
                  <span
                    key={num}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    {formatNum(num)}
                    <button
                      type="button"
                      disabled={isNameMode}
                      onClick={() => onToggleTakeOut(num)}
                      title="Pulihkan nomor"
                      className="text-white/70 hover:text-white disabled:cursor-not-allowed"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
            <p className="mt-2 text-[11px] text-[#ebe523]">
              Peserta hadir kembali? Klik ikon pulihkan di samping nomor.
            </p>
          </div>

          {/* BLOK BARU: PESERTA NAMA (IMPORT FILE & INPUT MANUAL) */}
          <div className="flex flex-col gap-3 rounded-3xl border-3 border-solid border-[#465E6B] bg-white p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Nama Peserta
                </h3>
                
                <p className="text-sm text-slate-600">
                  Import file seperti hadiah atau tambah nama manual. Jika diisi,
                  nomor undian otomatis nonaktif.
                </p>
              </div>
              <span
                className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-bold ${
                  isNameMode
                    ? "bg-[#ebe523] text-[#465e6b]"
                    : "bg-[#eef0ff] text-[#465e6b]"
                }`}
              >
                {isNameMode ? "Mode nama aktif" : `${nameParticipants.length} nama`}
              </span>
            </div>

            {/* Upload File Nama Peserta */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-2 border-dashed border-[#94a8b2] bg-slate-50/70 p-2.5">
            <div className="flex flex-col">
              <h5 className=" text-slate-800 font-bold">Punya daftar nama?</h5>
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-[#465e6b]" />
                <span className="text-[14px] font-medium text-slate-600">
                  Import file nama (.xlsx / .csv)
                </span>
              </div>
            </div>

              <div className="flex items-center gap-2">
                <input
                  ref={nameFileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleNameFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isImportingNames}
                  onClick={() => nameFileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1 rounded-full bg-[#465e6b] h-[40px] px-[16px] text-sm font-semibold text-white transition hover:bg-[#354c58] disabled:opacity-60"
                >
                  {isImportingNames ? "Mengimpor..." : "Upload File Nama"}
                </button>

                {nameParticipants.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onClearNameParticipants?.()}
                    className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-100"
                  >
                    Hapus Semua
                  </button>
                )}
              </div>
            </div>

            {nameUploadStatus && (
              <p className="text-[11px] font-medium text-[#168fd1]">
                {nameUploadStatus}
              </p>
            )}

            {/* Input Manual Nama Peserta */}
            <div className="flex flex-col gap-1">
              <p className="text-sm font-bold text-slate-800">Tambah Manual</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualNameInput}
                onChange={(e) => setManualNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddManualName();
                  }
                }}
                placeholder="Ketik nama peserta lalu tekan Enter..."
                className="flex-1 rounded-xl border border-slate-600 h-[40px] px-[16px] text-sm text-slate-950 focus:border-[#23a5eb] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddManualName}
                className="inline-flex items-center gap-1 rounded-full border border-[#465e6b] px-3.5 py-1.5 text-xs font-semibold text-[#465e6b] transition hover:bg-[#465e6b] hover:text-white"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Tambah
              </button>
            </div>
            </div>

            {/* Search & Filter Status Nama Peserta */}
            <div className="flex flex-wrap items-center gap-2 mt-4.5 ">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="Cari nama peserta..."
                  className="w-full rounded-xl border border-slate-600 h-[40px] pl-[36px] text-sm text-slate-800 focus:border-[#23a5eb] focus:outline-none"
                />
              </div>

              <div className="flex rounded-xl border border-slate-600 bg-slate-50 p-0.5 text-sm">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "active", label: "Aktif" },
                    { id: "taken_out", label: "Take out" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setNameStatusFilter(tab.id)}
                    className={`rounded-lg px-2.5 py-1.5 font-medium transition ${
                      nameStatusFilter === tab.id
                        ? "bg-[#eef5ff] font-semibold text-[#168fd1]"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {nameParticipants.length > 0 ? (
              filteredNameParticipants.length > 0 ? (
                <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2.5">
                  {filteredNameParticipants.map((item) => {
                    const isTakenOut = item.status === "taken_out";
                    const isWinner =
                      item.status === "won_regular" || item.status === "won_grand";

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-400/80 bg-white px-2.5 py-1.5 text-md"
                      >
                        <button
                          type="button"
                          disabled={isWinner}
                          onClick={() => onToggleNameTakeOut?.(item.id)}
                          className={`flex-1 truncate text-left font-medium ${
                            isWinner
                              ? "cursor-not-allowed text-emerald-800"
                              : isTakenOut
                              ? "text-[#ea232f] line-through"
                              : "text-slate-700 hover:text-[#168fd1]"
                          }`}
                          title={
                            isWinner
                              ? "Sudah menjadi pemenang"
                              : "Klik untuk toggle take out"
                          }
                        >
                          {item.name}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Tidak ada nama peserta yang sesuai dengan filter atau pencarian.
                </p>
              )
            ) : (
              <p className="text-[11px] text-slate-400">
                {isNameMode
                  ? "Daftar nama kosong — mode tetap di Nama Peserta (tidak otomatis balik ke nomor undian)."
                  : "Belum ada nama peserta. Impor file atau tambah manual untuk mengaktifkan mode nama."}
              </p>
            )}
          </div>
        </section>

        {/* Kolom Kanan: Daftar Hadiah (Grand Prize Terpisah di Atas) */}
        <section className="flex flex-col space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-6">
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[#465E6B]">
                  Daftar hadiah
                </h2>
              </div>
              <span className="rounded-md bg-[#eef0ff] px-2 py-1 text-[1rem] font-semibold text-[#465e6b]">
                {prizes.length} jenis hadiah
              </span>
            </div>

            <div className="self-stretch rounded-3xl border-3 border-solid border-[#465E6B] bg-white p-3 inline-flex flex-col items-start justify-start gap-4">
              {/* Banner Upload Excel/PDF */}
              <div className="w-full space-y-2 rounded-xl border border-dashed border-[#94a8b2] bg-slate-50/70 p-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-md font-semibold text-slate-800">
                      Punya daftar hadiah?
                    </p>
                    <p className="text-sm text-slate-600">
                      Impor sekaligus dari Excel (.xlsx/.csv) atau PDF.
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-[40px] inline-flex w-full items-center justify-center gap-[8px] whitespace-nowrap rounded-full bg-[#465e6b] px-[16px] text-md font-semibold leading-4 text-white transition hover:bg-[#354c58] sm:w-auto"
                  >
                    Upload Excel / PDF
                  </button>
                </div>
                {uploadStatus && (
                  <p className="text-[11px] font-medium text-[#168fd1]">
                    {uploadStatus}
                  </p>
                )}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-1.5 border-t border-slate-200 pt-2">
                    <p className="text-sm font-semibold text-slate-800">
                      File asli tersimpan di browser
                    </p>
                    {uploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between gap-3 rounded-lg bg-white px-2.5 py-2"
                      >
                        <p
                          className="min-w-0 truncate text-sm text-slate-800"
                          title={file.name}
                        >
                          {file.name} · {formatFileSize(file.size)}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleDownloadImportedFile(file.id)}
                          aria-label={`Unduh ${file.name}`}
                          title="Unduh file asli"
                          className="shrink-0 rounded-md p-1.5 text-[#168fd1] hover:bg-[#eef0ff]"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form Tambah Manual */}
              <form
                onSubmit={handleAddPrizeSubmit}
                className="grid grid-cols-1 gap-2 sm:grid-cols-12"
              >
                <div className="sm:col-span-7">
                  <label className="mb-1 block text-md font-bold text-slate-800">
                    Nama hadiah
                  </label>
                  <input
                    type="text"
                    value={prizeName}
                    onChange={(e) => setPrizeName(e.target.value)}
                    placeholder="Contoh: Smart TV 43 inci"
                    className="w-full rounded-xl border border-[#465e6b] h-[40px] px-[16px] text-sm text-slate-800 focus:border-[#23a5eb] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-md font-bold text-slate-800">
                    Jumlah
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={prizeQty}
                    onChange={(e) => setPrizeQty(e.target.value)}
                    className="w-full rounded-xl border border-[#465e6b] h-[40px] px-[16px] text-sm font-semibold text-slate-800 focus:border-[#23a5eb] focus:outline-none"
                  />
                </div>
                <div className="flex items-end sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full rounded-full border border-[#465e6b] h-[40px] px-[16px] text-sm font-semibold text-[#465e6b] transition hover:bg-[#465e6b] hover:text-white"
                  >
                    + Tambah
                  </button>
                </div>
              </form>
            </div>

            {/* Search Hadiah */}
            <div className="relative">
              <Search className="pointer-events-none absolute  top-3 left-4 h-4 w-4 text-slate-800" />
              <input
                type="text"
                value={searchPrize}
                onChange={(e) => setSearchPrize(e.target.value)}
                placeholder="Cari nama hadiah..."
                className="w-full h-[40px] rounded-full border border-solid border-3 border-slate-400 bg-white py-2.5 pr-4 pl-10 text-md text-slate-800 shadow-2xs focus:border-slate-800 focus:outline-none"
              />
            </div>

            {/* 1. BLOK TERPISAH: GRAND PRIZE */}
            <div className="space-y-3">
              <div className="rounded-[20px] border border-[#ebe523] bg-[#ebe523] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="text-md font-extrabold text-[#465e6b]">
                      Grand Prize
                    </h3>
                  </div>
                  <span className="rounded-md bg-[#f7f4b4] px-2 py-0.5 text-[14px] font-bold text-[#465e6b]">
                    {grandPrizeItems.length} item ·{" "}
                    {grandPrizeItems.reduce((s, x) => s + x.totalQty, 0)} unit
                  </span>
                </div>

                {grandPrizeItems.length === 0 ? (
                  <p className="rounded-lg bg-[#f5f19a] px-3 py-3 text-center text-[14px] text-[#657783]">
                    Belum ada hadiah yang ditandai Grand Prize. Centang kotak{" "}
                    <strong>GP</strong> pada hadiah di bawah untuk memindahkannya
                    ke sini.
                  </p>
                ) : (
                  <div className="overflow-hidden rounded-lg border border-[#d6d7b2] bg-white">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#e4e6d3] bg-[#f8fafc] text-md font-bold tracking-wider text-[#465e6b] uppercase">
                        <tr>
                          <th className="w-11 px-3 py-2">GP</th>
                          <th className="px-3 py-2">HADIAH GRAND PRIZE</th>
                          <th className="px-3 py-2 text-center">AWAL / SISA</th>
                          <th className="px-3 py-2 text-right">AKSI</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ebe9c0]">
                        {grandPrizeItems.map((prize) => {
                          const isEditing = editingId === prize.id;
                          return (
                            <tr key={prize.id} className="hover:bg-[#fffde6]">
                              <td className="px-3 py-2.5">
                                <input
                                  type="checkbox"
                                  checked={prize.isGrandPrize}
                                  onChange={() => onToggleGrandPrize(prize.id)}
                                  className="h-4 w-4 cursor-pointer rounded border-amber-300 accent-[#d4c900]"
                                />
                              </td>
                              <td className="px-3 py-2.5 font-semibold text-slate-900">
                                {isEditing ? (
                                  <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
                                  />
                                ) : (
                                  prize.name
                                )}
                              </td>
                              <td className="px-3 py-2.5 text-center font-medium text-slate-600">
                                {isEditing ? (
                                  <input
                                    type="number"
                                    min={1}
                                    value={editQty}
                                    onChange={(e) => setEditQty(e.target.value)}
                                    className="w-16 rounded border border-slate-300 px-2 py-1 text-center text-sm"
                                  />
                                ) : (
                                  <>
                                    {prize.totalQty} /{" "}
                                    <span className="font-bold text-slate-900">
                                      {prize.remainingQty}
                                    </span>
                                  </>
                                )}
                              </td>
                              <td className="px-3 py-2.5 text-right">
                                {isEditing ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => saveEdit(prize.id)}
                                      title="Simpan"
                                      className="text-emerald-600 hover:text-emerald-800"
                                    >
                                      <Check className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingId(null)}
                                      title="Batal"
                                      className="text-slate-600 hover:text-slate-700"
                                    >
                                      <X className="h-6 w-6" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-2 text-slate-600">
                                    <button
                                      type="button"
                                      onClick={() => startEdit(prize)}
                                      title="Edit hadiah"
                                      className="hover:text-[#EBE523]"
                                    >
                                      <Pencil className="h-4.5 w-4.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onDeletePrize(prize.id)}
                                      title="Hapus hadiah"
                                      className="hover:text-rose-600"
                                    >
                                      <Trash2 className="h-4.5 w-4.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* 2. BLOK HADIAH BIASA */}
              <div className="overflow-hidden rounded-[20px] bg-[#465e6b] p-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-extrabold text-white">
                    Doorprize Biasa
                  </h3>
                  <span className="rounded-md bg-[#ffff] px-2 py-0.5 text-sm font-semibold text-[#465e6b]">
                    {regularPrizeItems.length} item ·{" "}
                    {regularPrizeItems.reduce((s, x) => s + x.totalQty, 0)} unit
                  </span>
                </div>

                <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-slate-200/80">
                  <table className="w-full text-left text-sm bg-white">
                    <thead className="border-b border-[#e4e6d3] bg-[#f8fafc] text-md font-bold tracking-wider text-[#465e6b] uppercase">
                      <tr>
                        <th className="w-11 px-3.5 py-2.5">GP</th>
                        <th className="px-3.5 py-2.5">NAMA HADIAH</th>
                        <th className="px-3.5 py-2.5 text-center">AWAL / SISA</th>
                        <th className="px-3.5 py-2.5 text-right">AKSI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebe9c0]">
                      {regularPrizeItems.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-3.5 py-5 text-center text-[#657783]"
                          >
                            {prizes.length === 0
                              ? "Belum ada hadiah. Tambah manual atau upload Excel/PDF."
                              : "Tidak ada hadiah biasa pada filter ini."}
                          </td>
                        </tr>
                      ) : (
                        regularPrizeItems.map((prize) => {
                          const isEditing = editingId === prize.id;
                          return (
                            <tr key={prize.id} className="hover:bg-slate-100">
                              <td className="px-3.5 py-2.5">
                                <input
                                  type="checkbox"
                                  checked={prize.isGrandPrize}
                                  onChange={() => onToggleGrandPrize(prize.id)}
                                  title="Jadikan Grand Prize"
                                  className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#23a5eb]"
                                />
                              </td>
                              <td className="px-3.5 py-2.5 font-semibold text-slate-800">
                                {isEditing ? (
                                  <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  prize.name
                                )}
                              </td>
                              <td className="px-3.5 py-2.5 text-center font-medium text-slate-500">
                                {isEditing ? (
                                  <input
                                    type="number"
                                    min={1}
                                    value={editQty}
                                    onChange={(e) => setEditQty(e.target.value)}
                                    className="w-16 rounded border border-slate-300 px-2 py-1 text-center text-xs"
                                  />
                                ) : (
                                  <>
                                    {prize.totalQty} /{" "}
                                    <span className="font-bold text-slate-800">
                                      {prize.remainingQty}
                                    </span>
                                  </>
                                )}
                              </td>
                              <td className="px-3.5 py-2.5 text-right">
                                {isEditing ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => saveEdit(prize.id)}
                                      title="Simpan"
                                      className="text-emerald-600 hover:text-emerald-800"
                                    >
                                      <Check className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingId(null)}
                                      title="Batal"
                                      className="text-slate-400 hover:text-slate-700"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-2 text-slate-600">
                                    <button
                                      type="button"
                                      onClick={() => startEdit(prize)}
                                      title="Edit hadiah"
                                      className="hover:text-slate-700"
                                    >
                                      <Pencil className="h-4.5 w-4.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onDeletePrize(prize.id)}
                                      title="Hapus hadiah"
                                      className="hover:text-rose-600"
                                    >
                                      <Trash2 className="h-4.5 w-4.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}