"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { ActiveTab } from "@/types/doorprize";

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onResetAll: () => void | Promise<void>;
}

export default function Navbar({
  activeTab,
  onSelectTab,
  onResetAll,
}: NavbarProps) {
  const tabs: { id: ActiveTab; label: string }[] = [
    { id: "prep", label: "Persiapan" },
    { id: "stage", label: "Layar undian" },
    { id: "recap", label: "Riwayat Pemenang" },
  ];

  const handleResetClick = () => {
    const ok = window.confirm(
      "Reset seluruh data? Nomor akan kembali aktif, daftar hadiah dan pemenang dikosongkan, serta file impor yang tersimpan di browser dihapus."
    );
    if (ok) {
      onResetAll();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[60px] max-w-[800px] flex-wrap items-center justify-between gap-3 px-4 py-2">
        <div className="flex items-center gap-2.5">
          <span className="text-[24px] font-extrabold tracking-tight text-[#23a5eb]">
            undi.in
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <nav className="flex flex-wrap items-center gap-1">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[16px] font-medium transition sm:px-3 ${
                    isActive
                      ? "bg-[#eef0ff] font-semibold text-[#168fd1]"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
            <button
              type="button"
              onClick={handleResetClick}
              className="inline-flex items-center gap-1 rounded-full bg-[#ea232f] px-3 py-1.5 text-[14px] font-semibold text-white transition hover:bg-[#ca1e29]"
            >
              <RotateCcw className="h-4.5 w-4.5" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}