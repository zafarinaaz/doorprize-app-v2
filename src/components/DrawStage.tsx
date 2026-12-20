"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import confetti from "canvas-confetti";
import {
  ArrowRight,
  Layers,
  Maximize2,
  Minimize2,
  Package,
  Sparkles,
  Square,
} from "lucide-react";
import { Participant, Prize, WinnerRecord } from "@/types/doorprize";
import { NamedParticipant, ParticipantMode } from "@/app/page";

interface DrawStageProps {
  participants: Participant[];
  prizes: Prize[];
  winners: WinnerRecord[];
  onRecordWinner: (
    participantNumberOrIdentifier: number | string,
    prizeId: string,
    winnerName?: string
  ) => void;
  onBackToPrep: () => void;
  onGoToRecap: () => void;
  participantMode?: ParticipantMode;
  nameParticipants?: NamedParticipant[];
}

interface DrawCandidate {
  key: string;
  identifier: number | string;
  displayValue: string;
  isName: boolean;
}

interface BatchSlot {
  slotIndex: number;
  prizeId: string;
  prizeName: string;
  isGrandPrize: boolean;
  candidate: DrawCandidate;
  revealed: boolean;
}

function getBatchGridDimensions(totalCards: number): {
  cols: number;
  rows: number;
} {
  if (totalCards <= 1) return { cols: 1, rows: 1 };
  const cols = Math.max(2, Math.ceil(Math.sqrt(totalCards * 1.6)));
  const rows = Math.max(1, Math.ceil(totalCards / cols));
  return { cols, rows };
}

function getPerItemFullscreenGrid(totalCards: number): {
  cols: number;
  rows: number;
} {
  if (totalCards <= 1) return { cols: 1, rows: 1 };
  if (totalCards <= 4) return { cols: totalCards, rows: 1 };
  if (totalCards <= 6) return { cols: 3, rows: 2 };
  if (totalCards <= 8) return { cols: 4, rows: 2 };
  if (totalCards <= 10) return { cols: 5, rows: 2 };
  const cols = Math.min(6, Math.ceil(Math.sqrt(totalCards * 1.5)));
  const rows = Math.max(1, Math.ceil(totalCards / cols));
  return { cols, rows };
}

function WinnerRevealCard({
  index,
  prizeName,
  winnerValue,
  isNameMode = false,
  compact = false,
  batchFit = false,
  fullscreen = false,
  grandPrizeBatch = false,
  compactRows = false,
  perItemFullscreen = false,
  perItemRows = 1,
}: {
  index: number;
  prizeName: string;
  winnerValue: string | number;
  isNameMode?: boolean;
  compact?: boolean;
  batchFit?: boolean;
  fullscreen?: boolean;
  grandPrizeBatch?: boolean;
  compactRows?: boolean;
  perItemFullscreen?: boolean;
  perItemRows?: number;
}) {
  const isGpBatch = compact && grandPrizeBatch;
  const isDensePerItemFs = perItemFullscreen && perItemRows >= 2;
  const isSingleModeCard = !compact && !batchFit && !perItemFullscreen;

  const whiteCardHeight = perItemFullscreen
    ? isDensePerItemFs
      ? "70%"
      : "72%"
    : batchFit
      ? "84%"
      : isGpBatch
        ? fullscreen
          ? "74%"
          : "68%"
        : compact
          ? fullscreen
            ? "82%"
            : "68%"
          : fullscreen
            ? "65%"
            : "68%";

  const showGiftBox = !batchFit || perItemFullscreen;

  return (
    <div
      data-node-id="54:754"
      data-name="Promotion card"
      className={`winner-reveal-card relative flex items-end justify-center ${
        compact ? "winner-reveal-card--compact " : ""
      }${
        perItemFullscreen
          ? "h-full w-full min-h-0 max-w-none"
          : batchFit
            ? "h-full w-full min-h-0"
            : isGpBatch
              ? fullscreen
                ? "h-full w-full max-w-[320px]"
                : "h-[280px] w-full max-w-[680px]"
              : compact
                ? fullscreen
                  ? "h-[min(700px,88dvh)] w-[min(480px,90vw)]"
                  : "h-[280px] w-full max-w-[760px]"
                : fullscreen
                  ? "h-[min(560px,72dvh)] w-[min(820px,92vw)]"
                  : "h-[min(480px,60dvh)] w-[min(640px,92vw)]"
      }`}
      style={
        perItemFullscreen
          ? {
              height: "100%",
              width: !(perItemRows >= 2) ? "96%" : "100%",
            }
          : fullscreen && !batchFit
            ? isGpBatch
              ? {
                  height: compactRows
                    ? "clamp(155px, 30dvh, 245px)"
                    : "clamp(240px, 46dvh, 420px)",
                  width: "clamp(200px, 28vw, 320px)",
                }
              : compact
                ? {
                    height: "clamp(200px, 30dvh, 360px)",
                    width: "clamp(200px, 28vw, 400px)",
                  }
                : {
                    height: "clamp(340px, 64dvh, 520px)",
                    width: "clamp(420px, 72vw, 840px)",
                  }
            : undefined
      }
    >
      <div
        className={`relative rounded-[14px] border-[#f59e0b] bg-white shadow-[6px_8px_18px_rgba(0,0,0,0.30)] ${
          perItemFullscreen
            ? "w-[96%] border-[5px]"
            : batchFit
              ? "w-[98%] border-[2px]"
              : isGpBatch && fullscreen
                ? "w-[92%] border-[5px]"
                : isSingleModeCard && fullscreen
                  ? "w-[95%] border-[6px]"
                  : isSingleModeCard
                    ? "w-[94%] border-[5px]"
                    : fullscreen
                      ? "w-[92%] border-[6px]"
                      : "w-[90%] border-[5px]"
        }`}
        style={{ height: whiteCardHeight }}
        data-node-id="I54:754;30:3"
        data-name="White card"
      >
        {showGiftBox && (
          <Image
            src="/images/gift-box-opened.svg"
            alt=""
            aria-hidden="true"
            width={320}
            height={220}
            unoptimized
            className={`pointer-events-none absolute bottom-full left-1/2 z-10 h-auto -translate-x-1/2 select-none object-contain ${
              perItemFullscreen
                ? isDensePerItemFs
                  ? "w-[52%] max-w-[170px] translate-y-[26%]"
                  : "w-[58%] max-w-[230px] translate-y-[24%]"
                : "w-[64%] max-w-[240px] translate-y-[22%]"
            }`}
          />
        )}

        <div className="winner-reveal-card__offer relative z-0 flex h-full w-full flex-col items-center justify-center overflow-hidden px-4 text-center text-[#111322]">
          <p
            className={`winner-reveal-card__index font-plus-jakarta font-medium ${
              perItemFullscreen && compactRows
                ? "text-sm sm:text-base"
                : perItemFullscreen && !(perItemRows >= 2)
                  ? "text-xl sm:text-2xl lg:text-3xl"
                  : isSingleModeCard && fullscreen
                    ? "text-xl sm:text-2xl"
                    : isSingleModeCard
                      ? "text-base sm:text-xl"
                      : "text-sm sm:text-base"
            }`}
          >
            #{index}
          </p>

          <p
            className={`winner-reveal-card__prize mt-0.5 line-clamp-2 max-w-full break-words font-plus-jakarta font-semibold leading-tight ${
              perItemFullscreen && compactRows
                ? "text-base sm:text-xl lg:text-2xl"
                : perItemFullscreen && !(perItemRows >= 2)
                  ? "text-2xl sm:text-4xl lg:text-5xl"
                  : isSingleModeCard && fullscreen
                    ? "text-3xl sm:text-5xl"
                    : isSingleModeCard
                      ? "text-xl sm:text-3xl"
                      : "text-base sm:text-xl"
            }`}
          >
            {prizeName}
          </p>

          {isNameMode ? (
            <p
              title={String(winnerValue)}
              className={`winner-reveal-card__name mt-1 max-w-full break-words font-plus-jakarta font-extrabold leading-snug text-[#111322] ${
                perItemFullscreen && perItemRows === 4
                  ? "line-clamp-1"
                  : "line-clamp-2"
              } ${
                perItemFullscreen && compactRows
                  ? "text-xl sm:text-2xl lg:text-5xl lg:leading-tight"
                  : perItemFullscreen && !(perItemRows >= 2)
                    ? "text-3xl sm:text-5xl lg:text-6xl"
                    : isSingleModeCard && fullscreen
                      ? "text-4xl sm:text-6xl"
                      : isSingleModeCard
                        ? "text-2xl sm:text-4xl"
                        : "text-lg sm:text-2xl"
              }`}
            >
              {winnerValue}
            </p>
          ) : (
            <p
              className={`winner-reveal-card__number mt-1 font-plus-jakarta font-extrabold leading-none ${
                perItemFullscreen && compactRows
                  ? "text-4xl sm:text-5xl lg:text-6xl"
                  : perItemFullscreen && !(perItemRows >= 2)
                    ? "text-6xl sm:text-8xl lg:text-[7rem]"
                    : isSingleModeCard && fullscreen
                      ? "text-7xl sm:text-9xl"
                      : isSingleModeCard
                        ? "text-5xl sm:text-7xl"
                        : "text-3xl sm:text-5xl"
              }`}
            >
              {winnerValue}
            </p>
          )}
        </div>

        {showGiftBox && (
          <div
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
            aria-hidden="true"
          >
            <span className="absolute left-[4%] top-[24%] h-2 w-2 rounded-full bg-pink-500" />
            <span className="absolute right-[8%] top-[32%] h-3 w-3 rounded-full bg-pink-500" />
            <span className="absolute left-[12%] bottom-[23%] h-2 w-2 rounded-full bg-yellow-400" />
            <span className="absolute right-[12%] bottom-[17%] h-2 w-2 rounded-full bg-orange-500" />
          </div>
        )}
      </div>
    </div>
  );
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function DrawStage({
  participants,
  prizes,
  winners,
  onRecordWinner,
  onBackToPrep,
  onGoToRecap,
  participantMode = "number",
  nameParticipants = [],
}: DrawStageProps) {
  void onBackToPrep;
  const isNameMode = participantMode === "name";

  const [isGrandPrizeMode, setIsGrandPrizeMode] = useState<boolean>(false);
  const [drawMode, setDrawMode] = useState<"single" | "per_item" | "batch">(
    "single"
  );
  const [selectedPrizeId, setSelectedPrizeId] = useState<string>("");
  const [lockedPrizeId, setLockedPrizeId] = useState<string | null>(null);

  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [roundFinished, setRoundFinished] = useState<boolean>(false);
  const [digits, setDigits] = useState<[string, string, string]>([
    "0",
    "0",
    "0",
  ]);
  const [rollingName, setRollingName] = useState<string>("SIAP DIUNDI");
  const [lastAnnouncement, setLastAnnouncement] = useState<string>("");
  const [singleWinnerValue, setSingleWinnerValue] = useState<string | number>(
    ""
  );

  const [batchSlots, setBatchSlots] = useState<BatchSlot[]>([]);
  const [revealedCount, setRevealedCount] = useState<number>(0);

  const [isStageFullscreen, setIsStageFullscreen] = useState<boolean>(false);
  const stageContainerRef = useRef<HTMLElement | null>(null);

  const roundIdRef = useRef<number>(0);
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const revealIntervalRef = useRef<number | null>(null);
  const currentCandidateRef = useRef<DrawCandidate | null>(null);
  const plannedBatchRef = useRef<BatchSlot[]>([]);
  const recordedBatchKeysRef = useRef<Set<string>>(new Set());
  const confettiFiredRef = useRef<boolean>(false);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiTimerRef = useRef<number | null>(null);

  const availablePrizes = prizes.filter(
    (p) => p.remainingQty > 0 && p.isGrandPrize === isGrandPrizeMode
  );

  const totalAvailableUnitsInMode = availablePrizes.reduce(
    (acc, p) => acc + p.remainingQty,
    0
  );

  const lockedPrize = lockedPrizeId
    ? prizes.find((p) => p.id === lockedPrizeId) || null
    : null;

  const activePrize =
    (lockedPrize &&
    lockedPrize.remainingQty > 0 &&
    lockedPrize.isGrandPrize === isGrandPrizeMode
      ? lockedPrize
      : null) ||
    availablePrizes.find((p) => p.id === selectedPrizeId) ||
    availablePrizes[0] ||
    null;

  useEffect(() => {
    if (isRolling) return;
    if (
      lockedPrizeId &&
      !availablePrizes.some((p) => p.id === lockedPrizeId)
    ) {
      setLockedPrizeId(null);
    }
    if (
      selectedPrizeId &&
      !availablePrizes.some((p) => p.id === selectedPrizeId)
    ) {
      setSelectedPrizeId(availablePrizes[0]?.id ?? "");
    }
  }, [availablePrizes, isRolling, lockedPrizeId, selectedPrizeId]);

  const eligibleCandidates: DrawCandidate[] = isNameMode
    ? nameParticipants
        .filter((p) => p.status === "active")
        .map((p) => ({
          key: `name-${p.id}`,
          identifier: p.id,
          displayValue: p.name,
          isName: true,
        }))
    : participants
        .filter((p) => p.status === "active")
        .map((p) => ({
          key: `num-${p.number}`,
          identifier: p.number,
          displayValue: String(p.number),
          isName: false,
        }));

  const totalRegisteredCount = isNameMode
    ? nameParticipants.length
    : participants.length;

  const takenOutCount = isNameMode
    ? nameParticipants.filter((p) => p.status === "taken_out").length
    : participants.filter((p) => p.status === "taken_out").length;

  const isMultiSlotMode = drawMode === "batch" || drawMode === "per_item";
  const isPerItemFullscreen = isStageFullscreen && drawMode === "per_item";

  const isSingleDrawLanding =
    !isStageFullscreen && drawMode === "single" && !roundFinished;

  const isSingleWinnerReveal = drawMode === "single" && roundFinished;

  const isBatchLanding =
    !isStageFullscreen &&
    isMultiSlotMode &&
    batchSlots.length === 0 &&
    !roundFinished;

  const isBatchOverlayActive = isMultiSlotMode && batchSlots.length > 0;

  const isGrandPrizeBatchView = isBatchOverlayActive && isGrandPrizeMode;
  const isRegularBatchFullScreenView =
    isBatchOverlayActive && !isGrandPrizeMode && isStageFullscreen;
  const isRegularBatchNormalBoxView =
    isBatchOverlayActive && !isGrandPrizeMode && !isStageFullscreen;

  const { cols: batchCols, rows: batchRows } = getBatchGridDimensions(
    batchSlots.length
  );

  const { cols: perItemFsCols, rows: perItemFsRows } = getPerItemFullscreenGrid(
    batchSlots.length
  );

  const gpFullscreenCols =
    batchSlots.length <= 1
      ? 1
      : batchSlots.length <= 4
        ? batchSlots.length
        : batchSlots.length <= 8
          ? 4
          : 5;

  const isCompactGpFullscreen = isStageFullscreen && batchSlots.length > 4;
  const isDenseBatch = batchSlots.length > 80;
  const isCompactBatchFont = batchSlots.length > 100;

  const formatRollingDigits = (
    candidate: DrawCandidate
  ): [string, string, string] => {
    if (candidate.isName) {
      const n = Math.floor(Math.random() * 999) + 1;
      const str = String(n).padStart(3, "0");
      return [str[0], str[1], str[2]];
    }
    const str = String(Number(candidate.displayValue) || 0).padStart(3, "0");
    return [str[0], str[1], str[2]];
  };

  const clearConfetti = useCallback(() => {
    if (confettiTimerRef.current !== null) {
      window.clearTimeout(confettiTimerRef.current);
      confettiTimerRef.current = null;
    }
    confettiCanvasRef.current?.remove();
    confettiCanvasRef.current = null;
  }, []);

  const cleanupTimers = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (revealIntervalRef.current !== null) {
      window.clearInterval(revealIntervalRef.current);
      revealIntervalRef.current = null;
    }
    clearConfetti();
  }, [clearConfetti]);

  const triggerStageConfetti = useCallback(
    (particleCount: number, spread: number) => {
      clearConfetti();

      const fullscreenContainer =
        document.fullscreenElement as HTMLElement | null;
      const target = fullscreenContainer || document.body;
      const canvas = document.createElement("canvas");

      canvas.style.position = fullscreenContainer ? "absolute" : "fixed";
      canvas.style.inset = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.pointerEvents = "none";
      canvas.style.zIndex = "9999";

      target.appendChild(canvas);
      confettiCanvasRef.current = canvas;

      const stageConfetti = confetti.create(canvas, {
        resize: true,
        useWorker: false,
      });

      stageConfetti({
        particleCount,
        spread,
        startVelocity: 45,
        gravity: 0.95,
        scalar: 1.1,
        ticks: 200,
        colors: ["#ff1744", "#ffb703", "#ff7a00", "#10b981", "#ffffff"],
        origin: { x: 0.5, y: 0.55 },
      });

      confettiTimerRef.current = window.setTimeout(() => {
        clearConfetti();
      }, 3200);
    },
    [clearConfetti]
  );

  useEffect(() => {
    if (!roundFinished) {
      confettiFiredRef.current = false;
      return;
    }
    if (confettiFiredRef.current) return;
    if (drawMode === "single") {
      if (
        !lastAnnouncement.startsWith("Selamat ") ||
        singleWinnerValue === ""
      ) {
        return;
      }
    } else if (batchSlots.length === 0) {
      return;
    }
    confettiFiredRef.current = true;
    triggerStageConfetti(110, 75);
  }, [
    batchSlots.length,
    drawMode,
    lastAnnouncement,
    roundFinished,
    singleWinnerValue,
    triggerStageConfetti,
  ]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsStageFullscreen(
        document.fullscreenElement === stageContainerRef.current
      );
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const toggleStageFullscreen = async () => {
    try {
      if (document.fullscreenElement === stageContainerRef.current) {
        await document.exitFullscreen();
      } else if (stageContainerRef.current) {
        await stageContainerRef.current.requestFullscreen();
      }
    } catch {
      setIsStageFullscreen((prev) => !prev);
    }
  };

  const commitBatchWinnersOnce = useCallback(
    (slots: BatchSlot[]) => {
      for (const slot of slots) {
        const recordKey = `${slot.slotIndex}-${slot.candidate.key}-${slot.prizeId}`;
        if (recordedBatchKeysRef.current.has(recordKey)) continue;
        recordedBatchKeysRef.current.add(recordKey);
        onRecordWinner(
          slot.candidate.identifier,
          slot.prizeId,
          slot.candidate.isName ? slot.candidate.displayValue : undefined
        );
      }
    },
    [onRecordWinner]
  );

  const handleToggleGrandPrizeMode = () => {
    if (isRolling) return;
    roundIdRef.current += 1;
    cleanupTimers();
    confettiFiredRef.current = false;
    const nextMode = !isGrandPrizeMode;
    setIsGrandPrizeMode(nextMode);
    setSelectedPrizeId("");
    setLockedPrizeId(null);
    setRoundFinished(false);
    setLastAnnouncement("");
    setSingleWinnerValue("");
    setDigits(["0", "0", "0"]);
    setRollingName("SIAP DIUNDI");
    setBatchSlots([]);
    setRevealedCount(0);
    plannedBatchRef.current = [];
    recordedBatchKeysRef.current.clear();
  };

  const handleSwitchDrawMode = (
    nextMode: "single" | "per_item" | "batch"
  ) => {
    if (isRolling) return;
    roundIdRef.current += 1;
    cleanupTimers();
    confettiFiredRef.current = false;
    setDrawMode(nextMode);
    setLockedPrizeId(null);
    setRoundFinished(false);
    setLastAnnouncement("");
    setSingleWinnerValue("");
    setDigits(["0", "0", "0"]);
    setRollingName("SIAP DIUNDI");
    setBatchSlots([]);
    setRevealedCount(0);
    plannedBatchRef.current = [];
    recordedBatchKeysRef.current.clear();
  };

  const startAdventReveal = useCallback(
    (slots: BatchSlot[], roundId: number) => {
      if (roundIdRef.current !== roundId) return;

      if (slots.length === 0) {
        setIsRolling(false);
        setRoundFinished(false);
        return;
      }

      commitBatchWinnersOnce(slots);

      let currentIdx = 0;
      setRevealedCount(0);

      const revealNextCard = () => {
        if (roundIdRef.current !== roundId) {
          if (revealIntervalRef.current !== null) {
            window.clearInterval(revealIntervalRef.current);
            revealIntervalRef.current = null;
          }
          return;
        }

        if (currentIdx >= slots.length) {
          if (revealIntervalRef.current !== null) {
            window.clearInterval(revealIntervalRef.current);
            revealIntervalRef.current = null;
          }
          setIsRolling(false);
          setRoundFinished(true);
          setLastAnnouncement(
            `Selesai! Seluruh ${slots.length} pembagian pemenang telah dibuka.`
          );
          return;
        }

        const revealIndex = currentIdx;
        const targetSlot = slots[revealIndex];
        currentIdx += 1;
        setBatchSlots((prev) =>
          prev.map((s, idx) =>
            idx === revealIndex ? { ...s, revealed: true } : s
          )
        );
        setRevealedCount(revealIndex + 1);
        if (targetSlot.candidate.isName) {
          setRollingName(targetSlot.candidate.displayValue);
        } else {
          setDigits(formatRollingDigits(targetSlot.candidate));
        }
      };

      revealNextCard();
      revealIntervalRef.current = window.setInterval(revealNextCard, 220);
    },
    [commitBatchWinnersOnce]
  );

  const finalizeSingleWinner = useCallback(
    (roundId: number) => {
      if (roundIdRef.current !== roundId) return;

      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      const prizeToAward = activePrize;
      if (!prizeToAward || eligibleCandidates.length === 0) {
        setIsRolling(false);
        setRoundFinished(false);
        return;
      }

      const chosen =
        currentCandidateRef.current ??
        eligibleCandidates[
          Math.floor(Math.random() * eligibleCandidates.length)
        ];

      const formattedValue = chosen.isName
        ? chosen.displayValue
        : Number(chosen.displayValue);

      setSingleWinnerValue(formattedValue);
      if (chosen.isName) {
        setRollingName(chosen.displayValue);
      } else {
        setDigits(formatRollingDigits(chosen));
      }

      setLastAnnouncement(
        chosen.isName
          ? `Selamat ${chosen.displayValue} memenangkan ${prizeToAward.name}!`
          : `Selamat Nomor ${String(chosen.displayValue).padStart(3, "0")} memenangkan ${prizeToAward.name}!`
      );

      setIsRolling(false);
      setRoundFinished(true);

      onRecordWinner(
        chosen.identifier,
        prizeToAward.id,
        chosen.isName ? chosen.displayValue : undefined
      );
    },
    [activePrize, eligibleCandidates, onRecordWinner]
  );

  const stopBatchRollingAndReveal = useCallback(() => {
    const activeRoundId = roundIdRef.current;
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    startAdventReveal(plannedBatchRef.current, activeRoundId);
  }, [startAdventReveal]);

  const startDraw = () => {
    if (isRolling) {
      if (drawMode === "single") {
        finalizeSingleWinner(roundIdRef.current);
      } else {
        stopBatchRollingAndReveal();
      }
      return;
    }

    if (eligibleCandidates.length === 0) {
      alert("Tidak ada peserta eligible yang tersisa untuk diundi.");
      return;
    }

    roundIdRef.current += 1;
    const roundId = roundIdRef.current;
    cleanupTimers();
    confettiFiredRef.current = false;

    if (drawMode === "single") {
      if (!activePrize) {
        alert("Tidak ada hadiah yang tersedia di mode ini.");
        return;
      }

      setLockedPrizeId(activePrize.id);
      setIsRolling(true);
      setRoundFinished(false);
      setLastAnnouncement("");
      setSingleWinnerValue("");

      intervalRef.current = window.setInterval(() => {
        if (roundIdRef.current !== roundId) return;
        const randomItem =
          eligibleCandidates[
            Math.floor(Math.random() * eligibleCandidates.length)
          ];
        currentCandidateRef.current = randomItem;
        if (randomItem.isName) {
          setRollingName(randomItem.displayValue);
        } else {
          setDigits(formatRollingDigits(randomItem));
        }
      }, 65);

      timeoutRef.current = window.setTimeout(() => {
        finalizeSingleWinner(roundId);
      }, 5000);
      return;
    }

    if (drawMode === "per_item") {
      if (!activePrize || activePrize.remainingQty <= 0) {
        alert("Tidak ada hadiah yang tersedia di mode ini.");
        return;
      }

      const itemCount = Math.min(
        activePrize.remainingQty,
        eligibleCandidates.length
      );

      const pickedWinners = shuffleArray(eligibleCandidates).slice(
        0,
        itemCount
      );
      const itemSlots: BatchSlot[] = pickedWinners.map((candidate, idx) => ({
        slotIndex: idx,
        prizeId: activePrize.id,
        prizeName: activePrize.name,
        isGrandPrize: activePrize.isGrandPrize,
        candidate,
        revealed: false,
      }));

      setLockedPrizeId(activePrize.id);
      recordedBatchKeysRef.current.clear();
      plannedBatchRef.current = itemSlots;
      setBatchSlots(itemSlots);
      setRevealedCount(0);
      setIsRolling(true);
      setRoundFinished(false);
      setLastAnnouncement(
        `Mengacak ${itemSlots.length} pemenang untuk ${activePrize.name}...`
      );

      intervalRef.current = window.setInterval(() => {
        if (roundIdRef.current !== roundId) return;
        const randomItem =
          eligibleCandidates[
            Math.floor(Math.random() * eligibleCandidates.length)
          ];
        currentCandidateRef.current = randomItem;
        if (randomItem.isName) {
          setRollingName(randomItem.displayValue);
        } else {
          setDigits(formatRollingDigits(randomItem));
        }
      }, 65);

      timeoutRef.current = window.setTimeout(() => {
        if (roundIdRef.current !== roundId) return;
        startAdventReveal(plannedBatchRef.current, roundId);
      }, 5000);
      return;
    }

    if (availablePrizes.length === 0 || totalAvailableUnitsInMode === 0) {
      alert("Tidak ada hadiah tersisa di mode ini.");
      return;
    }

    const maxWinnersToPick = Math.min(
      totalAvailableUnitsInMode,
      eligibleCandidates.length
    );

    const shuffledWinners = shuffleArray(eligibleCandidates).slice(
      0,
      maxWinnersToPick
    );

    const expandedSlots: BatchSlot[] = [];
    let winnerCursor = 0;

    for (const prize of availablePrizes) {
      for (let u = 0; u < prize.remainingQty; u++) {
        if (winnerCursor >= shuffledWinners.length) break;
        expandedSlots.push({
          slotIndex: expandedSlots.length,
          prizeId: prize.id,
          prizeName: prize.name,
          isGrandPrize: prize.isGrandPrize,
          candidate: shuffledWinners[winnerCursor],
          revealed: false,
        });
        winnerCursor += 1;
      }
    }

    recordedBatchKeysRef.current.clear();
    plannedBatchRef.current = expandedSlots;
    setBatchSlots(expandedSlots);
    setRevealedCount(0);
    setIsRolling(true);
    setRoundFinished(false);
    setLastAnnouncement(
      `Mengacak ${expandedSlots.length} pemenang sekaligus...`
    );

    intervalRef.current = window.setInterval(() => {
      if (roundIdRef.current !== roundId) return;
      const randomItem =
        eligibleCandidates[
          Math.floor(Math.random() * eligibleCandidates.length)
        ];
      currentCandidateRef.current = randomItem;
      if (randomItem.isName) {
        setRollingName(randomItem.displayValue);
      } else {
        setDigits(formatRollingDigits(randomItem));
      }
    }, 65);

    timeoutRef.current = window.setTimeout(() => {
      if (roundIdRef.current !== roundId) return;
      startAdventReveal(plannedBatchRef.current, roundId);
    }, 5000);
  };

  const handleNextRound = () => {
    if (isRolling) return;
    roundIdRef.current += 1;
    cleanupTimers();
    confettiFiredRef.current = false;

    const prevPrize = prizes.find((p) => p.id === lockedPrizeId);

    setRoundFinished(false);
    setLastAnnouncement("");
    setSingleWinnerValue("");
    setDigits(["0", "0", "0"]);
    setRollingName("SIAP DIUNDI");
    setLockedPrizeId(null);
    setBatchSlots([]);
    setRevealedCount(0);
    plannedBatchRef.current = [];
    recordedBatchKeysRef.current.clear();

    if (
      (drawMode === "single" || drawMode === "per_item") &&
      availablePrizes.length > 0
    ) {
      const currentIdx = prevPrize
        ? availablePrizes.findIndex((p) => p.id === prevPrize.id)
        : -1;

      if (currentIdx !== -1 && availablePrizes.length > 1) {
        const nextIdx = (currentIdx + 1) % availablePrizes.length;
        setSelectedPrizeId(availablePrizes[nextIdx].id);
      } else {
        setSelectedPrizeId(availablePrizes[0].id);
      }
    }
  };

  useEffect(() => {
    return () => {
      roundIdRef.current += 1;
      cleanupTimers();
    };
  }, [cleanupTimers]);

  const displayedSingleWinner =
    singleWinnerValue !== ""
      ? singleWinnerValue
      : isNameMode
        ? ""
        : Number(digits.join(""));

  const grandPrizeBgClass = "bg-[#2A1808]";

  const modeBadgeLabel =
    drawMode === "single"
      ? "UNDIAN SATUAN"
      : drawMode === "per_item"
        ? "UNDIAN PER ITEM"
        : "UNDIAN SEKALI BANYAK";

  return (
    <div className="space-y-6">
      {/* Header & Stepper */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xl font-extrabold tracking-tight text-[#465E6B] sm:text-2xl">
            DRAW STAGE
          </p>
        </div>
      </div>

      {/* Bar Kontrol Putih */}
      <div className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-2xs md:grid-cols-3">
        {/* Toggle Mode Grand Prize */}
        <div className="flex items-center gap-3 border-slate-200 md:border-l md:pl-5">
          <div>
            <p className="text-md font-bold text-slate-800">Mode Grand Prize</p>
          </div>
          <button
            type="button"
            role="switch"
            disabled={isRolling}
            aria-checked={isGrandPrizeMode}
            onClick={handleToggleGrandPrizeMode}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              isGrandPrizeMode ? "bg-[#f59e0b]" : "bg-[#f0dab5]"
            }`}
          >
            <span
              className={`mt-0.5 inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                isGrandPrizeMode ? "translate-x-5.5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {/* Toggle Undian Satuan vs Per Item vs Sekaligus Banyak */}
        <div className="flex w-fit flex-wrap items-center gap-1 justify-self-center rounded-xl border border-slate-200 bg-slate-50 p-1 text-md">
          <button
            type="button"
            disabled={isRolling}
            onClick={() => handleSwitchDrawMode("single")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition disabled:opacity-50 ${
              drawMode === "single"
                ? "bg-[#23A5EB] text-white shadow-2xs"
                : "font-semibold text-slate-600 hover:text-slate-900"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Satuan
          </button>
          <button
            type="button"
            disabled={isRolling}
            onClick={() => handleSwitchDrawMode("per_item")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition disabled:opacity-50 ${
              drawMode === "per_item"
                ? "bg-[#23A5EB] text-white shadow-2xs"
                : "font-semibold text-slate-600 hover:text-slate-900"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Per item
          </button>
          <button
            type="button"
            disabled={isRolling}
            onClick={() => handleSwitchDrawMode("batch")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition disabled:opacity-50 ${
              drawMode === "batch"
                ? "bg-[#23A5EB] text-white shadow-2xs"
                : "font-semibold text-slate-600 hover:text-slate-900"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Sekaligus banyak
          </button>
        </div>

        {/* Dropdown Pilih Hadiah (aktif di mode Satuan & Per item) */}
        {drawMode === "single" || drawMode === "per_item" ? (
          <div className="min-w-[200px] flex-1 justify-self-end sm:max-w-xs">
            <label className="block text-[14px] font-medium text-slate-600">
              Pilih hadiah
              {drawMode === "per_item" && activePrize
                ? ` (${Math.min(activePrize.remainingQty, eligibleCandidates.length)} unit)`
                : ""}
            </label>
            <select
              disabled={isRolling || roundFinished}
              value={activePrize?.id || ""}
              onChange={(e) => {
                setSelectedPrizeId(e.target.value);
                setDigits(["0", "0", "0"]);
                setRollingName("SIAP DIUNDI");
                setLastAnnouncement("");
              }}
              className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-md font-semibold text-slate-800 focus:border-[#5B4EE6] focus:outline-none disabled:opacity-60"
            >
              {availablePrizes.length === 0 ? (
                <option value="">Tidak ada hadiah tersedia</option>
              ) : (
                availablePrizes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Sisa {p.remainingQty})
                  </option>
                ))
              )}
            </select>
          </div>
        ) : (
          <div className="justify-self-end rounded-lg bg-slate-50 px-3 py-1.5 text-md">
            <span className="text-slate-500">Total diundi: </span>
            <strong className="text-slate-900">
              {Math.min(totalAvailableUnitsInMode, eligibleCandidates.length)}
            </strong>
          </div>
        )}
      </div>

      {/* Stage Utama + Sidebar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          ref={stageContainerRef}
          className={`relative flex flex-col justify-between text-white shadow-md lg:col-span-8 ${
            isStageFullscreen
              ? `fixed inset-0 z-50 m-0 h-dvh w-screen overflow-hidden rounded-none p-0 ${
                  isGrandPrizeMode ? grandPrizeBgClass : "bg-[#11121F]"
                }`
              : isBatchLanding || isSingleDrawLanding || isBatchOverlayActive
                ? `min-h-[460px] rounded-3xl p-7 sm:min-h-[540px] ${
                    isGrandPrizeMode
                      ? `${grandPrizeBgClass} overflow-visible`
                      : "overflow-hidden bg-[#11121f]"
                  }`
                : isSingleWinnerReveal
                  ? `rounded-3xl p-7 ${
                      isGrandPrizeMode ? grandPrizeBgClass : "bg-[#11121f]"
                    }`
                  : `rounded-3xl p-7 ${
                      isGrandPrizeMode ? grandPrizeBgClass : "bg-[#1E1E38]"
                    }`
          }`}
        >
          {/* FULLSCREEN MODE PER ITEM */}
          {isPerItemFullscreen && isBatchOverlayActive && (
            <div
              className={`relative flex h-dvh w-full max-w-none flex-col justify-between overflow-hidden px-4 py-2.5 sm:px-6 sm:py-3 ${
                isGrandPrizeMode ? grandPrizeBgClass : "bg-[#11121f]"
              }`}
            >
              <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  {modeBadgeLabel}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {isRolling && (
                    <button
                      type="button"
                      onClick={stopBatchRollingAndReveal}
                      className="rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
                    >
                      Buka Langsung
                    </button>
                  )}
                  {roundFinished && !isRolling && (
                    <button
                      type="button"
                      onClick={handleNextRound}
                      className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                    >
                      Selesai / Undian Selanjutnya
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={toggleStageFullscreen}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                    Keluar Layar Penuh
                  </button>
                </div>
              </div>

              <div className="relative z-10 my-1 flex min-h-0 w-full max-w-none flex-1 flex-col items-center overflow-hidden text-center">
                <h2 className="shrink-0 font-extrabold tracking-wide text-white uppercase text-2xl leading-tight sm:text-4xl lg:text-6xl">
                  {activePrize ? `${activePrize.name}` : "PEMENANG PER ITEM"}
                </h2>
                <p className="mt-0.5 shrink-0 text-xs font-medium text-slate-200 sm:text-sm">
                  {isRolling && revealedCount === 0
                    ? `Mengacak ${batchSlots.length} pemenang...`
                    : `Kartu Terbuka: ${revealedCount} / ${batchSlots.length}`}
                </p>

                <div
                  className="mt-2 min-h-0 w-full max-w-none flex-1 overflow-hidden"
                  style={{
                    display: "grid",
                    gap: perItemFsRows >= 3 ? "2px 4px" : "4px 8px",
                    gridTemplateColumns: `repeat(${perItemFsCols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${perItemFsRows}, minmax(0, 1fr))`,
                  }}
                >
                  {batchSlots.map((slot, idx) => (
                    <div
                      key={slot.slotIndex}
                      className="flex h-full w-full min-h-0 min-w-0 items-center justify-center overflow-hidden"
                    >
                      <div
                        className="flex h-full w-full min-h-0 min-w-0 items-center justify-center overflow-hidden"
                        style={{
                          maxWidth:
                            perItemFsCols === 1
                              ? "min(1280px, 90vw)"
                              : perItemFsCols === 2
                                ? "680px"
                                : perItemFsCols <= 4
                                  ? "520px"
                                  : "360px",
                          maxHeight: perItemFsRows >= 2 ? "96%" : "88%",
                        }}
                      >
                        {slot.revealed ? (
                          <WinnerRevealCard
                            compact
                            grandPrizeBatch={isGrandPrizeMode}
                            fullscreen
                            batchFit
                            perItemFullscreen
                            perItemRows={perItemFsRows}
                            compactRows={perItemFsRows === 2}
                            index={idx + 1}
                            prizeName={slot.prizeName}
                            winnerValue={slot.candidate.displayValue}
                            isNameMode={slot.candidate.isName}
                          />
                        ) : (
                          <div className="flex h-full w-full min-w-0 flex-col items-center justify-center rounded-[14px] border-2 border-white/20 bg-white/5">
                            <span className="text-lg font-bold tracking-[0.3em] text-slate-400">
                              •••
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODE GRAND PRIZE BATCH */}
          {!isPerItemFullscreen && isGrandPrizeBatchView && (
            <div
              className={`relative flex w-full flex-col justify-between ${
                isStageFullscreen
                  ? "h-dvh w-full overflow-hidden px-4 py-2.5 sm:px-6 sm:py-3"
                  : "w-full gap-4"
              }`}
            >
              <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-slate-200 uppercase">
                  {modeBadgeLabel}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {isRolling && (
                    <button
                      type="button"
                      onClick={stopBatchRollingAndReveal}
                      className="rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
                    >
                      Buka Langsung
                    </button>
                  )}
                  {roundFinished && !isRolling && (
                    <button
                      type="button"
                      onClick={handleNextRound}
                      className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                    >
                      Selesai / Undian Selanjutnya
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={toggleStageFullscreen}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
                  >
                    {isStageFullscreen ? (
                      <>
                        <Minimize2 className="h-3.5 w-3.5" />
                        Keluar Layar Penuh
                      </>
                    ) : (
                      <>
                        <Maximize2 className="h-3.5 w-3.5" />
                        Layar Penuh
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div
                className={`relative z-10 flex flex-col items-center text-center ${
                  isStageFullscreen
                    ? "my-0.5 min-h-0 flex-1 justify-center overflow-hidden"
                    : "my-2 w-full justify-start"
                }`}
              >
                <h2
                  className={`shrink-0 font-extrabold tracking-wide text-white uppercase ${
                    isStageFullscreen
                      ? isCompactGpFullscreen
                        ? "text-xl leading-none sm:text-3xl"
                        : "text-3xl leading-none sm:text-5xl"
                      : "text-xl font-extrabold sm:text-2xl"
                  }`}
                >
                  {drawMode === "per_item" && activePrize
                    ? `${activePrize.name}`
                    : "PEMENANG GRANDPRIZE"}
                </h2>
                <p
                  className={`shrink-0 font-medium text-slate-200 ${
                    isStageFullscreen
                      ? isCompactGpFullscreen
                        ? "mt-0.5 text-[11px] sm:text-xs"
                        : "mt-1 text-xs sm:text-sm"
                      : "mt-0.5 text-xs text-slate-300"
                  }`}
                >
                  {isRolling && revealedCount === 0
                    ? `Mengacak ${batchSlots.length} pemenang...`
                    : `Kartu Terbuka: ${revealedCount} / ${batchSlots.length}`}
                </p>

                {isStageFullscreen ? (
                  <div
                    className={`grid w-full max-w-[1600px] items-center justify-items-center ${
                      isCompactGpFullscreen
                        ? "mt-2 gap-2.5"
                        : "mt-3 gap-3 sm:gap-4"
                    }`}
                    style={{
                      gridTemplateColumns: `repeat(${gpFullscreenCols}, minmax(0, 1fr))`,
                    }}
                  >
                    {batchSlots.map((slot, idx) => (
                      <div
                        key={slot.slotIndex}
                        className={`flex w-full max-w-[320px] items-center justify-center ${
                          isCompactGpFullscreen
                            ? "h-[clamp(155px,30dvh,245px)]"
                            : "h-[clamp(240px,46dvh,420px)]"
                        }`}
                      >
                        {slot.revealed ? (
                          <WinnerRevealCard
                            compact
                            grandPrizeBatch
                            fullscreen
                            batchFit={false}
                            compactRows={batchSlots.length > 4}
                            index={idx + 1}
                            prizeName={slot.prizeName}
                            winnerValue={slot.candidate.displayValue}
                            isNameMode={slot.candidate.isName}
                          />
                        ) : (
                          <div
                            className={`flex w-full max-w-[320px] items-center justify-center rounded-[14px] border-2 border-white/20 bg-white/5 ${
                              isCompactGpFullscreen
                                ? "h-[clamp(155px,30dvh,245px)]"
                                : "h-[clamp(240px,46dvh,420px)]"
                            }`}
                          >
                            <span className="text-lg font-bold tracking-[0.3em] text-slate-400">
                              •••
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className={`mt-4 grid max-h-[560px] w-full gap-x-2 gap-y-3.5 overflow-y-auto pr-1 ${
                      batchSlots.length === 1
                        ? "grid-cols-1 justify-items-center"
                        : "grid-cols-1 sm:grid-cols-2"
                    }`}
                  >
                    {batchSlots.map((slot, idx) => (
                      <div
                        key={slot.slotIndex}
                        className={`flex h-[280px] w-full items-center justify-center overflow-hidden ${
                          batchSlots.length === 1 ? "max-w-[680px]" : ""
                        }`}
                      >
                        {slot.revealed ? (
                          <WinnerRevealCard
                            compact
                            grandPrizeBatch
                            fullscreen={false}
                            batchFit={false}
                            index={idx + 1}
                            prizeName={slot.prizeName}
                            winnerValue={slot.candidate.displayValue}
                            isNameMode={slot.candidate.isName}
                          />
                        ) : (
                          <div className="flex h-[280px] w-full max-w-[320px] items-center justify-center rounded-[14px] border-2 border-white/20 bg-white/5">
                            <span className="text-lg font-bold tracking-[0.3em] text-slate-400">
                              •••
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {isStageFullscreen && (
                <div className="relative z-10 mt-0.5 flex shrink-0 justify-center">
                  <Image
                    src="/images/gift-box-blue.svg"
                    alt=""
                    aria-hidden="true"
                    width={260}
                    height={160}
                    unoptimized
                    className={`pointer-events-none h-auto select-none ${
                      isCompactGpFullscreen
                        ? "w-[72px] sm:w-[280px]"
                        : "w-[105px] sm:w-[135px]"
                    }`}
                  />
                </div>
              )}
            </div>
          )}

          {/* MODE BATCH BIASA SAAT LAYAR PENUH AKTIF */}
          {!isPerItemFullscreen && isRegularBatchFullScreenView && (
            <div className="m-0 flex h-dvh w-full flex-col overflow-hidden bg-[#11121f] p-0">
              <div className="flex shrink-0 items-center justify-between bg-[#18192c] px-2.5 py-1 text-[11px] text-slate-200">
                <div className="flex items-center gap-2.5">
                  <span className="font-bold tracking-wider text-amber-400 uppercase">
                    DOORPRIZE
                  </span>
                  <span>
                    {isRolling && revealedCount === 0
                      ? `Mengacak ${batchSlots.length} pemenang...`
                      : `Terbuka: ${revealedCount} / ${batchSlots.length} pemenang`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {roundFinished && !isRolling && (
                    <button
                      type="button"
                      onClick={handleNextRound}
                      className="rounded-full bg-emerald-500 px-3 py-0.5 text-[10px] font-bold text-slate-950 transition hover:bg-emerald-400"
                    >
                      Selesai / Undian Selanjutnya
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={toggleStageFullscreen}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-900 transition hover:bg-slate-100"
                  >
                    <Minimize2 className="h-3 w-3" />
                    Keluar Layar Penuh
                  </button>
                </div>
              </div>

              <div
                className="min-h-0 w-full flex-1 overflow-hidden p-1.5"
                style={{
                  display: "grid",
                  gap: isDenseBatch ? "4px" : "6px",
                  gridTemplateColumns: `repeat(${batchCols}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${batchRows}, minmax(0, 1fr))`,
                }}
              >
                {batchSlots.map((slot, idx) => (
                  <div
                    key={slot.slotIndex}
                    className="flex h-full w-full min-h-0 items-center justify-center overflow-hidden"
                  >
                    {slot.revealed ? (
                      <div className="flex h-full w-full min-w-0 flex-col justify-center overflow-hidden rounded-[6px] border border-amber-400 bg-white px-1.5 py-0.5 text-center text-[#111322] shadow-2xs">
                        <span
                          className={`font-semibold leading-none text-slate-500 ${
                            isCompactBatchFont
                              ? "text-[8.5px]"
                              : "text-[11px] sm:text-xs"
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <span
                          className={`mt-0.5 truncate font-medium leading-none text-slate-700 ${
                            isCompactBatchFont
                              ? "text-[8.5px]"
                              : "text-[11px] sm:text-xs"
                          }`}
                        >
                          {slot.prizeName}
                        </span>
                        <p
                          title={String(slot.candidate.displayValue)}
                          className={`mt-0.5 line-clamp-2 break-words font-extrabold text-[#111322] ${
                            isCompactBatchFont
                              ? "text-[10px] leading-[1.05]"
                              : "text-sm leading-tight sm:text-base"
                          }`}
                        >
                          {slot.candidate.displayValue}
                        </p>
                      </div>
                    ) : (
                      <div className="flex h-full w-full min-w-0 items-center justify-center rounded-[6px] border border-white/15 bg-white/5">
                        <span className="text-[10px] font-bold text-slate-400">
                          •••
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODE BATCH / PER ITEM BIASA SAAT LAYAR PENUH TIDAK AKTIF */}
          {isRegularBatchNormalBoxView && (
            <div className="flex w-full flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                    {drawMode === "per_item" && activePrize
                      ? `${activePrize.name}`
                      : "PEMENANG DOORPRIZE BIASA"}
                  </h2>
                  <p className="text-xs text-slate-300">
                    {isRolling && revealedCount === 0
                      ? `Mengacak ${batchSlots.length} pemenang...`
                      : `Terbuka: ${revealedCount} / ${batchSlots.length} pemenang`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isRolling && (
                    <button
                      type="button"
                      onClick={stopBatchRollingAndReveal}
                      className="rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
                    >
                      Buka Langsung
                    </button>
                  )}
                  {roundFinished && !isRolling && (
                    <button
                      type="button"
                      onClick={handleNextRound}
                      className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                    >
                      Selesai / Undian Selanjutnya
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={toggleStageFullscreen}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Layar Penuh
                  </button>
                </div>
              </div>

              <div
                className={`grid max-h-[560px] w-full gap-x-2 gap-y-3.5 overflow-y-auto pr-1 ${
                  batchSlots.length === 1
                    ? "grid-cols-1 justify-items-center"
                    : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
                }`}
              >
                {batchSlots.map((slot, idx) => (
                  <div
                    key={slot.slotIndex}
                    className={`flex h-[280px] w-full items-center justify-center overflow-hidden ${
                      batchSlots.length === 1 ? "max-w-[760px]" : ""
                    }`}
                  >
                    {slot.revealed ? (
                      <WinnerRevealCard
                        compact
                        index={idx + 1}
                        prizeName={slot.prizeName}
                        winnerValue={slot.candidate.displayValue}
                        isNameMode={slot.candidate.isName}
                      />
                    ) : (
                      <div className="flex h-[215px] w-full items-center justify-center rounded-[18px] border-2 border-white/20 bg-white/5">
                        <span className="text-lg font-bold tracking-[0.3em] text-slate-400">
                          •••
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ISI STAGE NORMAL */}
          {!isBatchOverlayActive && (
            <>
              {(isStageFullscreen ||
                isBatchLanding ||
                isSingleDrawLanding ||
                isSingleWinnerReveal) && (
                <>
                  {!isSingleWinnerReveal && (
                    <Image
                      src="/images/gift-box-red.svg"
                      alt=""
                      aria-hidden="true"
                      width={588}
                      height={412}
                      unoptimized
                      className={`pointer-events-none absolute z-0 hidden h-auto select-none sm:block ${
                        isStageFullscreen
                          ? "bottom-[-3rem] left-[-3rem] w-[min(36vw,390px)]"
                          : "bottom-[-2rem] left-[-2rem] w-[min(26vw,300px)]"
                      }`}
                    />
                  )}
                  <Image
                    src="/images/gift-box-blue.svg"
                    alt=""
                    aria-hidden="true"
                    width={669}
                    height={399}
                    unoptimized
                    className={`pointer-events-none absolute z-0 hidden h-auto select-none sm:block ${
                      isSingleWinnerReveal
                        ? "bottom-[-1rem] left-[-1.5rem] w-[min(26vw,250px)]"
                        : isStageFullscreen
                          ? "bottom-[-1.5rem] left-[39%] w-[min(30vw,330px)]"
                          : "bottom-[-1rem] left-[39%] w-[min(22vw,250px)]"
                    }`}
                  />
                </>
              )}

              <div
                className={`text-[11px] font-semibold tracking-wider text-slate-300 uppercase ${
                  isStageFullscreen
                    ? "relative z-20 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2 p-5 sm:p-8"
                    : "relative flex flex-wrap items-center justify-between gap-2"
                }`}
              >
                <span className="inline-flex items-center gap-2 text-[10px] sm:text-xs">
                  {!isStageFullscreen &&
                    !isBatchLanding &&
                    !isSingleDrawLanding && (
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isGrandPrizeMode ? "bg-amber-400" : "bg-[#7C71F5]"
                        }`}
                      />
                    )}
                  {modeBadgeLabel}
                </span>

                {drawMode === "single" && !roundFinished && (
                  <h2
                    className={`whitespace-nowrap font-bold text-white ${
                      isStageFullscreen
                        ? "justify-self-center text-3xl font-extrabold tracking-wide sm:text-5xl lg:text-6xl"
                        : "absolute left-1/2 -translate-x-1/2 text-base sm:text-xl"
                    }`}
                  >
                    {isGrandPrizeMode ? "GRANDPRIZE" : "DOORPRIZE"}
                  </h2>
                )}

                <div
                  className={`flex items-center gap-3 ${
                    isStageFullscreen ? "justify-self-end" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={toggleStageFullscreen}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[10px] font-semibold text-slate-900 transition hover:bg-slate-100 sm:px-4 sm:text-xs"
                  >
                    {isStageFullscreen ? (
                      <>
                        <Minimize2 className="h-3.5 w-3.5" />
                        Keluar Layar Penuh
                      </>
                    ) : (
                      <>
                        <Maximize2 className="h-3.5 w-3.5" />
                        Layar Penuh
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div
                className={
                  isStageFullscreen
                    ? "relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-hidden px-5 pb-5 text-center sm:px-8 sm:pb-8"
                    : isBatchLanding ||
                        isSingleDrawLanding ||
                        isSingleWinnerReveal
                      ? "relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center text-center"
                      : "my-6 flex w-full flex-col items-center text-center"
                }
              >
                {drawMode === "single" ? (
                  <>
                    {!roundFinished && (
                      <>
                        <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase sm:text-sm">
                          HADIAH YANG DIUNDI
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2.5">
                          <h2
                            className={`font-extrabold text-white uppercase ${
                              isStageFullscreen
                                ? "text-[clamp(3.5rem,7vw,7rem)]"
                                : "text-[clamp(2.25rem,5vw,3.75rem)]"
                            }`}
                          >
                            {activePrize ? activePrize.name : "Pilih Hadiah"}
                          </h2>
                          {activePrize &&
                            !isStageFullscreen &&
                            !isSingleDrawLanding && (
                              <span className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-200">
                                Sisa {activePrize.remainingQty} dari{" "}
                                {activePrize.totalQty}
                              </span>
                            )}
                        </div>
                      </>
                    )}

                    {roundFinished ? (
                      <>
                        <div className="mb-1 text-center">
                          <h2 className="text-4xl font-bold text-white sm:text-6xl">
                            {isGrandPrizeMode ? "GRANDPRIZE" : "DOORPRIZE"}
                          </h2>
                          <p className="mt-1 text-sm font-medium text-white sm:text-base">
                            Kartu Terbuka:{" "}
                            {String(winners.length).padStart(2, "0")}/
                            {totalRegisteredCount}
                          </p>
                        </div>
                        <div
                          className={`flex w-full justify-center ${
                            isStageFullscreen
                              ? "mt-1 mb-6 sm:mt-2 sm:mb-8"
                              : "mt-7 mb-8 sm:mb-10"
                          }`}
                        >
                          <WinnerRevealCard
                            fullscreen={isStageFullscreen}
                            index={winners.length}
                            prizeName={activePrize?.name || "Hadiah"}
                            winnerValue={displayedSingleWinner}
                            isNameMode={isNameMode}
                          />
                        </div>
                      </>
                    ) : isNameMode ? (
                      <div className="my-5 flex w-full justify-center sm:my-8">
                        <div
                          className={`flex min-h-[120px] w-full max-w-[600px] items-center justify-center rounded-[18px] border px-6 py-5 text-center shadow-[inset_0_2px_16px_rgba(0,0,0,0.12)] transition sm:min-h-[155px] ${
                            isGrandPrizeMode
                              ? "border-amber-400/50 bg-[#3B220B]"
                              : "border-[#5144df] bg-[#201f4d]"
                          }`}
                        >
                          <span className="w-full break-words text-center text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-tight tracking-tight text-white uppercase">
                            {rollingName}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="my-5 grid grid-cols-3 gap-3 sm:my-8 sm:gap-[18px]">
                        {digits.map((digit, i) => (
                          <div
                            key={i}
                            className={`flex h-[min(21vw,21vh,165px)] w-[min(21vw,21vh,165px)] items-center justify-center rounded-[18px] border text-[clamp(4.75rem,10.5vw,7.5rem)] font-extrabold tracking-tight text-white shadow-[inset_0_2px_16px_rgba(0,0,0,0.12)] transition ${
                              isGrandPrizeMode
                                ? "border-amber-400/50 bg-[#3B220B]"
                                : "border-[#5144df] bg-[#201f4d]"
                            }`}
                          >
                            {digit}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center">
                    {drawMode === "per_item" && (
                      <p className="mb-1 text-[20px] font-semibold tracking-widest text-amber-300 uppercase">
                        {activePrize
                          ? `${Math.min(
                              activePrize.remainingQty,
                              eligibleCandidates.length
                            )} unit`
                          : "PILIH HADIAH"}
                      </p>
                    )}
                    <h2
                      className={`font-extrabold text-white ${
                        isStageFullscreen
                          ? isPerItemFullscreen
                            ? "mb-10 text-3xl leading-tight sm:text-5xl lg:text-9xl"
                            : isGrandPrizeMode
                              ? "mb-12 text-[clamp(3.25rem,7vw,6rem)] leading-none"
                              : "mb-12 text-[clamp(4.25rem,7.5vw,8rem)] leading-none"
                          : isBatchLanding
                            ? "mb-9 text-[clamp(3rem,7vw,5rem)] leading-none"
                            : "mt-1.5 text-2xl sm:text-3xl"
                      }`}
                    >
                      {drawMode === "per_item" && activePrize
                        ? `${activePrize.name}`
                        : isGrandPrizeMode
                          ? "GRANDPRIZE"
                          : "PEMENANG DOORPRIZE BIASA"}
                    </h2>
                  </div>
                )}

                {!(
                  isStageFullscreen &&
                  isMultiSlotMode &&
                  !isRolling &&
                  !roundFinished
                ) &&
                  !(
                    isStageFullscreen &&
                    drawMode === "single" &&
                    roundFinished
                  ) &&
                  (isStageFullscreen ||
                    isSingleDrawLanding ||
                    isRolling ||
                    Boolean(lastAnnouncement)) &&
                  !isSingleWinnerReveal && (
                    <p
                      className={`text-xs font-medium text-slate-200 ${
                        isStageFullscreen || isSingleDrawLanding
                          ? "mb-4 mt-4"
                          : "mb-4"
                      }`}
                    >
                      {lastAnnouncement ||
                        (isRolling
                          ? isNameMode
                            ? "Mengacak nama peserta..."
                            : "Mengacak nomor peserta..."
                          : isStageFullscreen || isSingleDrawLanding
                            ? "Berhenti otomatis setelah 5 detik"
                            : "Siap diundi — tekan UNDI SEKARANG")}
                    </p>
                  )}

                {!roundFinished ? (
                  <button
                    type="button"
                    onClick={startDraw}
                    disabled={
                      eligibleCandidates.length === 0 ||
                      (isMultiSlotMode && isRolling) ||
                      (drawMode === "single"
                        ? !activePrize
                        : drawMode === "per_item"
                          ? !activePrize || activePrize.remainingQty <= 0
                          : totalAvailableUnitsInMode === 0)
                    }
                    className={`inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      isRolling
                        ? "bg-rose-600 text-white hover:bg-rose-500"
                        : "bg-[#f59e0b] text-[#11121f] shadow-amber-500/20 hover:bg-[#fbbf24]"
                    }`}
                  >
                    {isRolling ? (
                      drawMode === "single" ? (
                        <>
                          <Square className="h-4 w-4 fill-current" />
                          STOP
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 animate-pulse" />
                          MENGUNDI...
                        </>
                      )
                    ) : (
                      <>
                        UNDI SEKARANG
                        {!isBatchLanding &&
                          !isSingleDrawLanding &&
                          !(
                            isStageFullscreen &&
                            drawMode === "single" &&
                            !roundFinished
                          ) && <ArrowRight className="h-4 w-4" />}
                      </>
                    )}
                  </button>
                ) : (drawMode === "single" || drawMode === "per_item") &&
                  !isRolling ? (
                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-xs font-bold text-slate-950 uppercase shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
                  >
                    UNDIAN SELANJUTNYA
                  </button>
                ) : null}

                {!isStageFullscreen &&
                  !isBatchLanding &&
                  !isSingleDrawLanding &&
                  !isSingleWinnerReveal && (
                    <p className="mt-3 text-[11px] text-slate-400">
                      {roundFinished
                        ? drawMode === "single" || drawMode === "per_item"
                          ? 'Klik "Undian selanjutnya" untuk lanjut ke ronde berikutnya.'
                          : "Seluruh hadiah yang tersedia telah dibagikan."
                        : drawMode === "single"
                          ? "Berhenti otomatis setelah 5 detik atau tekan STOP."
                          : "Hasil akan dibuka otomatis dalam 1 layar penuh tanpa scroll."}
                    </p>
                  )}
              </div>

              <div
                className={`flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-slate-400 ${
                  isStageFullscreen ||
                  isBatchLanding ||
                  isSingleDrawLanding ||
                  isSingleWinnerReveal
                    ? "hidden"
                    : ""
                }`}
              >
                <span>
                  <strong className="text-white">
                    {eligibleCandidates.length}
                  </strong>{" "}
                  {isNameMode ? "nama" : "nomor"} dalam pool undian
                </span>
                <span>Acak • Tanpa pengulangan</span>
              </div>
            </>
          )}
        </section>

        {/* Sidebar Kanan */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="text-md font-bold text-slate-900">
                Peserta eligible
              </h3>
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {eligibleCandidates.length}{" "}
              <span className="text-sm font-medium text-slate-600">
                {isNameMode ? "nama siap diundi" : "nomor siap diundi"}
              </span>
            </p>
            <p className="mt-2 text-sm font-medium text-slate-600">
              {totalRegisteredCount} terdaftar · {takenOutCount} take out ·{" "}
              {winners.length} pemenang
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-md font-bold text-slate-900">
                  Pemenang terakhir
                </h3>
              </div>
              <span className="rounded-lg bg-[#EEF0FF] px-2 py-0.5 text-md font-bold text-[#23A5EB]">
                {winners.length}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {winners.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Belum ada pemenang yang keluar.
                </p>
              ) : (
                winners.slice(0, 5).map((w, idx) => {
                  const recWithName = w as WinnerRecord & {
                    participantName?: string;
                  };
                  const label = recWithName.participantName
                    ? recWithName.participantName
                    : String(w.participantNumber).padStart(3, "0");

                  return (
                    <div
                      key={w.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 min-w-[44px] max-w-[140px] items-center justify-center truncate rounded-lg bg-[#EEF0FF] px-2 text-sm font-extrabold text-[#23A5EB]">
                          {label}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-md font-bold text-slate-800">
                            {w.prizeName}
                          </p>
                          <p className="text-[14px] text-slate-600">
                            {idx === 0 ? "Pemenang terbaru" : "Terkunci"}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[12px] text-slate-600">
                        {w.wonAt}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={onGoToRecap}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 pt-2 text-md font-bold text-[#23A5EB] hover:underline"
            >
              Lihat semua pemenang
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Perubahan tersimpan otomatis · Pemenang tidak akan diundi kembali.
        </span>
        <span>
          {takenOutCount} {isNameMode ? "nama" : "nomor"} take out tidak
          diikutkan
        </span>
      </div>
    </div>
  );
}