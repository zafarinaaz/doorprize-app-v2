import React from "react";

interface RecapStatCardProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function RecapStatCard({
  icon,
  title,
  children,
  className = "",
}: RecapStatCardProps) {
  return (
    <div
      className={`flex min-h-40 flex-col items-center justify-center gap-3 self-stretch rounded-[20px] border-3 border-solid border-[#465E6B] bg-[linear-gradient(180deg,#ebe523_0%,#475569_98%)] px-3 py-5 text-center text-white sm:px-5 sm:py-8 ${className}`}
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-slate-50/75 text-[#465e6b] shadow-[inset_0px_6px_2px_0px_rgba(0,0,0,0.25)] sm:size-20">
        {icon}
      </div>
      <div>
        <p className="text-sm font-bold sm:text-3xl sm:leading-8 xl:text-4xl">
          {title}
        </p>
        {children}
      </div>
    </div>
  );
}