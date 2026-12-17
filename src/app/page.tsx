"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import PrepDashboard from "@/components/PrepDashboard";
import DrawStage from "@/components/DrawStage";
import RecapReport from "@/components/RecapReport";
import { ActiveTab, Participant, Prize, WinnerRecord } from "@/types/doorprize";
import {
  clearDoorprizeState,
  clearImportedPrizeFiles,
  createInitialParticipants,
  getFreshInitialState,
  loadDoorprizeState,
  saveDoorprizeState,
} from "@/utils/storage";

export type ParticipantMode = "number" | "name";

export interface NamedParticipant {
  id: string;
  name: string;
  status: "active" | "taken_out" | "won_regular" | "won_grand";
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("prep");
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [persistenceBlocked, setPersistenceBlocked] = useState<boolean>(false);
  const [persistenceError, setPersistenceError] = useState<string | null>(null);
  const [prepDashboardKey, setPrepDashboardKey] = useState<number>(0);

  // Mode peserta: 'number' (default) atau 'name' (terkunci otomatis saat nama masuk, tidak otomatis balik ke 'number')
  const [participantMode, setParticipantMode] = useState<ParticipantMode>("number");

  // State peserta nomor undian (tetap dipertahankan seperti semula)
  const [participants, setParticipants] = useState<Participant[]>(() =>
    createInitialParticipants(77)
  );

  // State peserta nama undian
  const [nameParticipants, setNameParticipants] = useState<NamedParticipant[]>([]);

  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [winners, setWinners] = useState<WinnerRecord[]>([]);

  useEffect(() => {
    try {
      const saved = loadDoorprizeState();
      if (saved) {
        setParticipants(saved.participants);
        setPrizes(saved.prizes);
        setWinners(saved.winners);

        // Opsional: jika di storage tersimpan participantMode / nameParticipants
        const savedWithMode = saved as typeof saved & {
          participantMode?: ParticipantMode;
          nameParticipants?: NamedParticipant[];
        };
        if (savedWithMode.participantMode) {
          setParticipantMode(savedWithMode.participantMode);
        }
        if (Array.isArray(savedWithMode.nameParticipants)) {
          setNameParticipants(savedWithMode.nameParticipants);
        }
      }
    } catch (error) {
      setPersistenceBlocked(true);
      setPersistenceError(
        error instanceof Error
          ? error.message
          : "Data tersimpan tidak dapat dimuat. Reset data untuk memulai kembali."
      );
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || persistenceBlocked) return;
    try {
      saveDoorprizeState({
        participants,
        prizes,
        winners,
        // Disertakan agar persist jika storage.ts menerimanya
        ...( { participantMode, nameParticipants } as Record<string, unknown> ),
      } as Parameters<typeof saveDoorprizeState>[0]);
    } catch (error) {
      setPersistenceError(
        error instanceof Error
          ? `Perubahan belum tersimpan di browser: ${error.message}`
          : "Perubahan belum tersimpan di browser."
      );
    }
  }, [
    hydrated,
    participants,
    nameParticipants,
    participantMode,
    persistenceBlocked,
    prizes,
    winners,
  ]);

  // --- Handler Mode Nomor Undian ---
  const handleGenerateParticipants = (count: number) => {
    if (participantMode === "name") return;
    setParticipants(createInitialParticipants(count));
    setWinners([]);
  };

  const handleToggleTakeOut = (num: number) => {
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.number !== num) return p;
        if (p.status === "won_grand" || p.status === "won_regular") return p;
        return {
          ...p,
          status: p.status === "taken_out" ? "active" : "taken_out",
        };
      })
    );
  };

  // --- Handler Mode Nama Peserta ---
  const buildNamedList = (rawNames: string[]): NamedParticipant[] => {
    const seen = new Set<string>();
    const list: NamedParticipant[] = [];

    for (const raw of rawNames) {
      const cleaned = raw.trim();
      if (!cleaned || seen.has(cleaned)) continue;
      seen.add(cleaned);
      list.push({
        id: `np-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleaned,
        status: "active",
      });
    }
    return list;
  };

  // Tambah satu atau beberapa nama manual -> otomatis lock ke 'name'
  const handleAddNameParticipants = (rawNames: string[]) => {
    const incoming = buildNamedList(rawNames);
    if (incoming.length === 0) return;

    setParticipantMode("name");
    setNameParticipants((prev) => {
      const existingNames = new Set(prev.map((item) => item.name));
      const uniqueNew = incoming.filter((item) => !existingNames.has(item.name));
      return [...prev, ...uniqueNew];
    });
  };

  // Import daftar nama dari file -> replace daftar & lock ke 'name'
  const handleImportNameParticipants = (rawNames: string[]) => {
    const imported = buildNamedList(rawNames);
    setParticipantMode("name");
    setNameParticipants(imported);
    setWinners([]);
  };

  const handleToggleNameTakeOut = (id: string) => {
    setNameParticipants((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (p.status === "won_grand" || p.status === "won_regular") return p;
        return {
          ...p,
          status: p.status === "taken_out" ? "active" : "taken_out",
        };
      })
    );
  };

  const handleRemoveNameParticipant = (id: string) => {
    setNameParticipants((prev) => prev.filter((p) => p.id !== id));
    // Sengaja TIDAK mengubah participantMode kembali ke 'number'
  };

  const handleClearNameParticipants = () => {
    setNameParticipants([]);
    // Sengaja TIDAK mengubah participantMode kembali ke 'number'
  };

  // --- Handler Hadiah ---
  const handleAddPrize = (
    name: string,
    qty: number,
    isGrandPrize = false
  ) => {
    const newPrize: Prize = {
      id: `prize-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      totalQty: qty,
      remainingQty: qty,
      isGrandPrize,
    };
    setPrizes((prev) => [...prev, newPrize]);
  };

  const handleImportPrizes = (
    items: { name: string; quantity: number; isGrandPrize: boolean }[]
  ) => {
    const mapped: Prize[] = items.map((item, idx) => ({
      id: `imp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: item.name,
      totalQty: item.quantity,
      remainingQty: item.quantity,
      isGrandPrize: item.isGrandPrize,
    }));
    setPrizes((prev) => [...prev, ...mapped]);
  };

  const handleToggleGrandPrize = (prizeId: string) => {
    setPrizes((prev) =>
      prev.map((p) =>
        p.id === prizeId ? { ...p, isGrandPrize: !p.isGrandPrize } : p
      )
    );
  };

  const handleUpdatePrize = (
    prizeId: string,
    name: string,
    totalQty: number
  ) => {
    setPrizes((prev) =>
      prev.map((p) => {
        if (p.id !== prizeId) return p;
        const diff = totalQty - p.totalQty;
        const nextRemaining = Math.max(0, p.remainingQty + diff);
        return {
          ...p,
          name,
          totalQty,
          remainingQty: Math.min(totalQty, nextRemaining),
        };
      })
    );
  };

  const handleDeletePrize = (prizeId: string) => {
    setPrizes((prev) => prev.filter((p) => p.id !== prizeId));
  };

  // --- Handler Catat Pemenang (mendukung nomor maupun nama) ---
  const handleRecordWinner = (
    participantNumberOrIdentifier: number | string,
    prizeId: string,
    winnerName?: string
  ) => {
    const targetPrize = prizes.find((p) => p.id === prizeId);
    if (!targetPrize || targetPrize.remainingQty <= 0) return;

    const now = new Date();
    const wonAt = `${String(now.getHours()).padStart(2, "0")}.${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    const isNameWinner =
      participantMode === "name" || typeof participantNumberOrIdentifier === "string";

    const numericParticipant =
      typeof participantNumberOrIdentifier === "number"
        ? participantNumberOrIdentifier
        : 0;

    const resolvedWinnerName =
      winnerName ??
      (typeof participantNumberOrIdentifier === "string"
        ? participantNumberOrIdentifier
        : undefined);

    const record: WinnerRecord = {
      id: `win-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      participantNumber: numericParticipant,
      prizeId: targetPrize.id,
      prizeName: targetPrize.name,
      isGrandPrize: targetPrize.isGrandPrize,
      wonAt,
      ...(resolvedWinnerName ? { participantName: resolvedWinnerName } : {}),
    } as WinnerRecord;

    setWinners((prev) => [record, ...prev]);
    setPrizes((prev) =>
      prev.map((p) =>
        p.id === prizeId
          ? { ...p, remainingQty: Math.max(0, p.remainingQty - 1) }
          : p
      )
    );

    if (isNameWinner) {
      setNameParticipants((prev) =>
        prev.map((p) =>
          p.id === participantNumberOrIdentifier || p.name === resolvedWinnerName
            ? {
                ...p,
                status: targetPrize.isGrandPrize ? "won_grand" : "won_regular",
              }
            : p
        )
      );
    } else {
      setParticipants((prev) =>
        prev.map((p) =>
          p.number === numericParticipant
            ? {
                ...p,
                status: targetPrize.isGrandPrize ? "won_grand" : "won_regular",
              }
            : p
        )
      );
    }
  };

  const handleResetAll = async () => {
    try {
      await clearImportedPrizeFiles();
      clearDoorprizeState();
      const fresh = getFreshInitialState();
      setParticipants(fresh.participants);
      setNameParticipants([]);
      setParticipantMode("number");
      setPrizes(fresh.prizes);
      setWinners(fresh.winners);
      setPersistenceBlocked(false);
      setPersistenceError(null);
      setPrepDashboardKey((key) => key + 1);
      setActiveTab("prep");
    } catch (error) {
      setPersistenceError(
        error instanceof Error
          ? `Gagal menghapus data browser: ${error.message}`
          : "Gagal menghapus data browser."
      );
    }
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eaf6fd] text-sm font-medium text-slate-500">
        Memuat data tersimpan di browser...
      </div>
    );
  }

  // Props tambahan yang disuntikkan ke komponen anak
  const extraProps = {
    participantMode,
    onChangeParticipantMode: setParticipantMode,
    nameParticipants,
    onAddNameParticipants: handleAddNameParticipants,
    onImportNameParticipants: handleImportNameParticipants,
    onToggleNameTakeOut: handleToggleNameTakeOut,
    onRemoveNameParticipant: handleRemoveNameParticipant,
    onClearNameParticipants: handleClearNameParticipants,
  };

  return (
    <div className="min-h-screen bg-[#eaf6fd]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onResetAll={handleResetAll}
      />
      {persistenceError && (
        <p
          role="alert"
          className="fixed bottom-4 right-4 z-[100] max-w-md rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-medium text-rose-700 shadow-lg"
        >
          {persistenceError}
        </p>
      )}
      <main className="mx-auto w-full px-4 py-6 sm:px-6">
        {activeTab === "prep" && (
          <PrepDashboard
            key={prepDashboardKey}
            participants={participants}
            prizes={prizes}
            onGenerateParticipants={handleGenerateParticipants}
            onToggleTakeOut={handleToggleTakeOut}
            onAddPrize={handleAddPrize}
            onImportPrizes={handleImportPrizes}
            onToggleGrandPrize={handleToggleGrandPrize}
            onUpdatePrize={handleUpdatePrize}
            onDeletePrize={handleDeletePrize}
            {...(extraProps as Record<string, unknown>)}
          />
        )}
        {activeTab === "stage" && (
          <DrawStage
            participants={participants}
            prizes={prizes}
            winners={winners}
            onRecordWinner={handleRecordWinner}
            onBackToPrep={() => setActiveTab("prep")}
            onGoToRecap={() => setActiveTab("recap")}
            {...(extraProps as Record<string, unknown>)}
          />
        )}
        {activeTab === "recap" && (
          <RecapReport
            participants={participants}
            prizes={prizes}
            winners={winners}
            {...(extraProps as Record<string, unknown>)}
          />
        )}
      </main>
    </div>
  );
}