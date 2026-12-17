"use client";

import React, { useState } from "react";
import {
  Download,
  Users,
  CheckCircle2,
  MinusCircle,
  Gift,
  Diamond,
  Search,
  ChevronDown,
} from "lucide-react";
import { Participant, Prize, WinnerRecord } from "@/types/doorprize";
import { NamedParticipant, ParticipantMode } from "@/app/page";

interface RecapReportProps {
  participants: Participant[];
  prizes: Prize[];
  winners: WinnerRecord[];
  participantMode?: ParticipantMode;
  nameParticipants?: NamedParticipant[];
}

type WinnerWithName = WinnerRecord & { participantName?: string };

export default function RecapReport({
  participants,
  prizes,
  winners,
  participantMode = "number",
  nameParticipants = [],
}: RecapReportProps) {
  const isNameMode = participantMode === "name";

  const [query, setQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | "gp" | "regular">(
    "all"
  );
  const [exportNotice, setExportNotice] = useState<string>("");

  const getWinnerDisplayLabel = (w: WinnerWithName): string => {
    if (w.participantName) return w.participantName;
    if (isNameMode) {
      const matched = nameParticipants.find(
        (np) => String(np.id) === String(w.participantNumber)
      );
      if (matched) return matched.name;
    }
    return String(w.participantNumber).padStart(3, "0");
  };

  const takenOutItems: string[] = isNameMode
    ? nameParticipants
        .filter((p) => p.status === "taken_out")
        .map((p) => p.name)
    : participants
        .filter((p) => p.status === "taken_out")
        .map((p) => String(p.number).padStart(3, "0"));

  const totalRegisteredCount = isNameMode
    ? nameParticipants.length
    : participants.length;

  const totalPrizeUnits = prizes.reduce((acc, p) => acc + p.totalQty, 0);
  const remainingPrizeUnits = prizes.reduce((acc, p) => acc + p.remainingQty, 0);
  const distributedUnits = totalPrizeUnits - remainingPrizeUnits;

  const filterWinner = (w: WinnerWithName) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const label = getWinnerDisplayLabel(w).toLowerCase();
    return (
      label.includes(q) ||
      String(w.participantNumber).padStart(3, "0").includes(q) ||
      String(w.participantNumber).includes(q) ||
      w.prizeName.toLowerCase().includes(q)
    );
  };

  const grandWinners = winners
    .map((w) => w as WinnerWithName)
    .filter((w) => w.isGrandPrize && filterWinner(w));

  const regularWinners = winners
    .map((w) => w as WinnerWithName)
    .filter((w) => !w.isGrandPrize && filterWinner(w));

  const handleExportPdf = () => {
    setExportNotice("");
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
      setExportNotice(
        "Popup diblokir browser. Izinkan popup terlebih dahulu untuk mengunduh PDF."
      );
      return;
    }

    const escapeHtml = (value: string) =>
      value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");

    const allGrandRows = winners
      .map((w) => w as WinnerWithName)
      .filter((w) => w.isGrandPrize)
      .map(
        (w, i) => `
          <tr>
            <td>${String(i + 1).padStart(2, "0")}</td>
            <td><strong>${escapeHtml(getWinnerDisplayLabel(w))}</strong></td>
            <td>${escapeHtml(w.prizeName)}</td>
            <td>${escapeHtml(w.wonAt)}</td>
          </tr>`
      )
      .join("");

    const allRegularRows = winners
      .map((w) => w as WinnerWithName)
      .filter((w) => !w.isGrandPrize)
      .map(
        (w, i) => `
          <tr>
            <td>${String(i + 1).padStart(2, "0")}</td>
            <td><strong>${escapeHtml(getWinnerDisplayLabel(w))}</strong></td>
            <td>${escapeHtml(w.prizeName)}</td>
            <td>${escapeHtml(w.wonAt)}</td>
          </tr>`
      )
      .join("");

    const prizeRows = prizes
      .map(
        (p) => `
          <tr>
            <td>${escapeHtml(p.name)}</td>
            <td>${p.isGrandPrize ? "Grand Prize" : "Biasa"}</td>
            <td>${p.remainingQty} / ${p.totalQty}</td>
          </tr>`
      )
      .join("");

    const takeOutText =
      takenOutItems.length === 0
        ? "Tidak ada peserta take out."
        : takenOutItems.map((item) => escapeHtml(item)).join(", ");

    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Laporan Rekap Doorprize</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 32px; font-size: 12px; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    .sub { color: #64748b; margin: 0 0 20px; font-size: 11px; }
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 22px; }
    .card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; }
    .card-label { font-size: 10px; color: #64748b; text-transform: uppercase; }
    .card-val { font-size: 16px; font-weight: bold; margin-top: 4px; }
    h2 { font-size: 14px; margin: 20px 0 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
    th, td { border: 1px solid #e2e8f0; padding: 7px 9px; text-align: left; }
    th { background: #f8fafc; font-size: 10px; text-transform: uppercase; color: #475569; }
    .takeout-box { border: 1px solid #fecdd3; background: #fff1f2; border-radius: 8px; padding: 10px; color: #881337; }
    @media print { body { margin: 16px; } }
  </style>
</head>
<body>
  <h1>Laporan Rekap Hasil Undian Doorprize</h1>
  <p class="sub">Mode Peserta: ${isNameMode ? "Nama Peserta" : "Nomor Undian"} · Dicetak pada ${new Date().toLocaleString("id-ID")}</p>

  <div class="summary">
    <div class="card">
      <div class="card-label">Peserta Terdaftar</div>
      <div class="card-val">${totalRegisteredCount} ${isNameMode ? "nama" : "nomor"}</div>
    </div>
    <div class="card">
      <div class="card-label">Total Pemenang</div>
      <div class="card-val">${winners.length} hadiah</div>
    </div>
    <div class="card">
      <div class="card-label">Take Out</div>
      <div class="card-val">${takenOutItems.length} ${isNameMode ? "nama" : "nomor"}</div>
    </div>
    <div class="card">
      <div class="card-label">Sisa Hadiah</div>
      <div class="card-val">${remainingPrizeUnits} / ${totalPrizeUnits} unit</div>
    </div>
  </div>

  <h2>Pemenang Grand Prize (${winners.filter((w) => w.isGrandPrize).length})</h2>
  <table>
    <thead>
      <tr>
        <th style="width:48px">No.</th>
        <th>${isNameMode ? "Nama Peserta" : "Nomor Undian"}</th>
        <th>Nama Hadiah</th>
        <th style="width:70px">Waktu</th>
      </tr>
    </thead>
    <tbody>
      ${allGrandRows || `<tr><td colspan="4">Belum ada pemenang Grand Prize.</td></tr>`}
    </tbody>
  </table>

  <h2>Pemenang Doorprize Biasa (${winners.filter((w) => !w.isGrandPrize).length})</h2>
  <table>
    <thead>
      <tr>
        <th style="width:48px">No.</th>
        <th>${isNameMode ? "Nama Peserta" : "Nomor Undian"}</th>
        <th>Nama Hadiah</th>
        <th style="width:70px">Waktu</th>
      </tr>
    </thead>
    <tbody>
      ${allRegularRows || `<tr><td colspan="4">Belum ada pemenang doorprize biasa.</td></tr>`}
    </tbody>
  </table>

  <h2>Peserta Take Out (${takenOutItems.length})</h2>
  <div class="takeout-box">${takeOutText}</div>

  <h2>Rekap Sisa Hadiah</h2>
  <table>
    <thead>
      <tr>
        <th>Nama Hadiah</th>
        <th>Kategori</th>
        <th>Sisa / Awal</th>
      </tr>
    </thead>
    <tbody>
      ${prizeRows || `<tr><td colspan="3">Belum ada data hadiah.</td></tr>`}
    </tbody>
  </table>

  <script>
    window.onload = function () {
      window.print();
    };
  </script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    setExportNotice("Jendela cetak/PDF telah dibuka.");
  };

  return (
    <div className="space-y-6">
      {/* Header & Tombol Unduh PDF */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xl font-extrabold tracking-tight text-[#465E6B] sm:text-2xl">
            MONITORING & LAPORAN
          </p>
        </div>

        <div className="text-right">
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-[8px] rounded-full bg-[#23A5EB] px-[24px] h-[56px] text-md font-semibold text-white shadow-sm transition hover:bg-[#238dc7]"
          >
            <Download className="h-4 w-4" />
            Unduh Laporan PDF
          </button>
          {exportNotice && (
            <p className="mt-1 text-[11px] font-medium text-[#5B4EE6]">
              {exportNotice}
            </p>
          )}
        </div>
      </div>

      {/* 4 Kartu Ringkasan (Style disamakan dengan PrepDashboard) */}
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
              Pemenang
            </p>
            <p className="text-xl font-extrabold leading-tight sm:text-4xl lg:text-6xl lg:leading-16">
              {winners.length}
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
              {takenOutItems.length}
            </p>
          </div>
        </div>

        <div className="flex min-h-40 flex-col items-center justify-center gap-3 self-stretch rounded-[20px] border-3 border-solid border-[#465E6B] bg-[linear-gradient(180deg,#ebe523_0%,#475569_98%)] px-3 py-5 text-center text-white sm:px-5 sm:py-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-slate-50/75 text-[#465e6b] shadow-[inset_0px_6px_2px_0px_rgba(0,0,0,0.25)] sm:size-20">
            <Gift className="size-7 sm:size-11" strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-sm font-bold sm:text-3xl sm:leading-8 xl:text-4xl">
              Sisa Hadiah
            </p>
            <div className="flex flex-wrap items-baseline justify-center gap-2 sm:gap-4">
              <p className="text-xl font-extrabold leading-tight sm:text-4xl lg:text-6xl lg:leading-16">
                {remainingPrizeUnits}{" "}
                <span className="text-sm font-light sm:text-3xl">unit</span>
              </p>
              <p className="text-xl font-extrabold leading-tight sm:text-4xl lg:text-6xl lg:leading-16">
                {totalPrizeUnits}{" "}
                <span className="text-sm font-light sm:text-3xl">awal</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[260px] flex-1">
          <Search className="pointer-events-none absolute top-5 left-4 h-4 w-4 text-slate-800" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isNameMode
                ? "Cari nama peserta atau nama hadiah di seluruh rekap..."
                : "Cari nomor peserta atau nama hadiah di seluruh rekap..."
            }
            className="w-full h-[56px] rounded-full border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-lg text-slate-900 shadow-2xs focus:border-[#23A5EB] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as "all" | "gp" | "regular")
          }
          className="rounded-full border border-slate-200 bg-white w-xl h-[56px] px-[24px] text-md font-semibold text-slate-900 shadow-2xs appearance-none"
        >
          <option value="all">Semua kategori</option>
          <option value="gp">Grand Prize</option>
          <option value="regular">Doorprize biasa</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-10 h-6 w-6 text-slate-700" />
        
      </div>

      {/* Konten 2 Kolom (Kiri 8, Kanan 4) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Kiri: Daftar Pemenang */}
        <div className="space-y-4 lg:col-span-8">
          <section className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Daftar Pemenang
                </h2>
                <p className="text-xs text-slate-400">
                  Pemenang terkunci dan tidak diundi kembali.
                </p>
              </div>
              <span className="rounded-lg bg-[#EEF0FF] px-2.5 py-1 text-[14px] font-bold text-[#465E6B]">
                {winners.length} pemenang
              </span>
            </div>

            {/* Sub-bagian Grand Prize */}
            {(categoryFilter === "all" || categoryFilter === "gp") && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[1.5rem] font-extrabold text-amber-600">
                    Grand Prize
                  </h3>
                  <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[14px] font-semibold text-amber-700">
                    {grandWinners.length} pemenang
                  </span>
                </div>

                {grandWinners.length === 0 ? (
                  <div className="flex items-center gap-3 rounded-xl border border-amber-200/70 bg-amber-50/40 p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100/80 text-amber-600">
                      <Diamond className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">
                        Belum ada Grand Prize yang diundi pada sesi ini.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-amber-200">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[16px] font-bold tracking-wider text-slate-600 uppercase">
                        <tr>
                          <th className="w-12 px-4 py-2.5">NO.</th>
                          <th className="px-4 py-2.5">
                            {isNameMode ? "NAMA PESERTA" : "NOMOR UNDIAN"}
                          </th>
                          <th className="px-4 py-2.5">NAMA HADIAH</th>
                          <th className="px-4 py-2.5 text-right">KATEGORI</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-amber-100">
                        {grandWinners.map((w, idx) => (
                          <tr key={w.id} className="bg-amber-50/20">
                            <td className="w-12 px-4 py-3 text-slate-400">
                              {String(idx + 1).padStart(2, "0")}
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-block max-w-[180px] truncate rounded-md bg-amber-100 px-2.5 py-1 font-extrabold text-amber-900">
                                {getWinnerDisplayLabel(w)}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-800 text-md">
                              {w.prizeName}
                            </td>
                            <td className="px-4 py-3 text-right border">
                              <span className="rounded bg-amber-100 px-2 py-0.5 text-[14px] font-semibold text-amber-800">
                                Grand Prize
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Sub-bagian Doorprize Biasa */}
            {(categoryFilter === "all" || categoryFilter === "regular") && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[1.5rem] font-extrabold text-slate-600">
                    Doorprize Biasa
                  </h3>
                  <span className="rounded-md bg-[#EEF0FF] px-2 py-0.5 text-[14px] font-semibold text-[#23A5EB]">
                    {regularWinners.length} pemenang
                  </span>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200/80">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[16px] font-bold tracking-wider text-slate-600 uppercase">
                      <tr>
                        <th className="w-12 px-4 py-2.5">NO.</th>
                        <th className="px-4 py-2.5">
                          {isNameMode ? "NAMA PESERTA" : "NOMOR UNDIAN"}
                        </th>
                        <th className="px-4 py-2.5">NAMA HADIAH</th>
                        <th className="px-4 py-2.5 text-right">KATEGORI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {regularWinners.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-6 text-center text-slate-400"
                          >
                            Belum ada pemenang doorprize biasa.
                          </td>
                        </tr>
                      ) : (
                        regularWinners.map((w, idx) => (
                          <tr key={w.id} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3 text-sm text-slate-600">
                              {String(idx + 1).padStart(2, "0")}
                            </td>
                            <td className="px-4 py-2">
                              <span className="inline-block max-w-[180px] truncate rounded-md bg-[#EEF0FF] px-2.5 py-1 text-[1rem] font-extrabold text-[#23A5EB]">
                                {getWinnerDisplayLabel(w)}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-[1rem] font-semibold text-slate-800">
                              {w.prizeName}
                            </td>
                            <td className="px-4 py-2 text-right">
                              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[1rem] font-medium text-slate-600">
                                Biasa
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
              <span>Menampilkan seluruh {winners.length} pemenang</span>
              <span>Urutan: waktu kemenangan ↑</span>
            </div>
          </section>

        </div>

        {/* Kanan: Take Out & Sisa Hadiah */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Take Out */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-md font-bold text-slate-900">
                  {isNameMode ? "Nama take out" : "Nomor take out"}
                </h3>
                <p className="text-sm text-slate-600">
                  Peserta tidak hadir dan tidak diikutkan undian.
                </p>
              </div>
              <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-sm font-bold text-rose-600">
                {takenOutItems.length} {isNameMode ? "nama" : "nomor"}
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {takenOutItems.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Tidak ada peserta take out.
                </p>
              ) : (
                takenOutItems.map((item) => (
                  <span
                    key={item}
                    className="max-w-[180px] truncate rounded-lg border border-rose-200 bg-rose-50/80 px-2.5 py-1 text-sm font-bold text-rose-500 line-through"
                  >
                    {item}
                  </span>
                ))
              )}
            </div>

            <p className="mt-3 text-sm text-slate-600">
              Pemulihan peserta tersedia di halaman Persiapan.
            </p>
          </div>

          {/* Sisa Hadiah */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-md font-bold text-slate-900">Sisa hadiah</h3>
                <p className="text-sm text-slate-600">
                  {prizes.filter((p) => p.remainingQty > 0).length} jenis hadiah
                  masih tersedia untuk diundi.
                </p>
              </div>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-700">
                {remainingPrizeUnits} unit
              </span>
            </div>

            <table className="mt-4 w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-[14px] font-extrabold tracking-wider text-[#465E6B] uppercase">
                <tr>
                  <th className="py-2">NAMA HADIAH</th>
                  <th className="py-2 text-center">KATEGORI</th>
                  <th className="py-2 text-right">SISA / AWAL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {prizes.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 font-semibold text-slate-800">
                      {p.name}
                    </td>
                    <td className="py-2.5 text-center">
                      {p.isGrandPrize ? (
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-sm font-bold text-amber-600">
                          GP
                        </span>
                      ) : (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-sm font-medium text-slate-600">
                          Biasa
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right font-bold text-slate-800">
                      {p.remainingQty}
                      <span className="font-normal text-slate-400">
                        /{p.totalQty}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Progress Bar Hadiah Terbagi */}
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Hadiah telah terbagi</span>
                <span className="font-bold text-slate-700">
                  {distributedUnits} dari {totalPrizeUnits}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#5B4EE6]"
                  style={{
                    width: `${
                      totalPrizeUnits > 0
                        ? Math.round((distributedUnits / totalPrizeUnits) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
              <p className="mt-2 text-[10px] text-slate-400">GP = Grand Prize</p>
            </div>
          </div>
        </aside>
      </div>

      {/* Footer Bawah */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-xs text-slate-400">
        <span>
          Laporan PDF mencakup daftar pemenang, seluruh peserta take out, dan sisa
          hadiah.
        </span>
        <span>undi.in / Rekap acara</span>
      </div>
    </div>
  );
}