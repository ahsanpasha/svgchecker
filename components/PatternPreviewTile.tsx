"use client";

import React from "react";
import { PatternType, mixColors } from "@/lib/palettes";

interface PatternPreviewTileProps {
  pattern: PatternType;
  label: string;
  color: string;
  active: boolean;
  onClick: () => void;
}

export default function PatternPreviewTile({
  pattern,
  label,
  color,
  active,
  onClick,
}: PatternPreviewTileProps) {
  const lightTint = mixColors(color, "#FFFFFF", 0.58);
  const deepTint = mixColors(color, "#000000", 0.18);

  const renderSwatch = () => {
    switch (pattern) {
      case "solid":
        return (
          <div
            className="w-10 h-9 rounded-lg shadow-inner border border-black/10"
            style={{ backgroundColor: color }}
          />
        );
      case "dots":
        return (
          <div
            className="w-10 h-9 rounded-lg shadow-inner border border-black/10"
            style={{
              backgroundColor: color,
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.82) 2.2px, transparent 2.3px)",
              backgroundSize: "10px 10px",
            }}
          />
        );
      case "stripes":
        return (
          <div
            className="w-10 h-9 rounded-lg shadow-inner border border-black/10"
            style={{
              backgroundImage: `repeating-linear-gradient(-45deg, ${color} 0px, ${color} 5px, ${lightTint} 5px, ${lightTint} 10px)`,
            }}
          />
        );
      case "checks":
        return (
          <div
            className="w-10 h-9 rounded-lg shadow-inner border border-black/10"
            style={{
              backgroundColor: lightTint,
              backgroundImage: `linear-gradient(45deg, ${color} 25%, transparent 25%), linear-gradient(-45deg, ${color} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${color} 75%), linear-gradient(-45deg, transparent 75%, ${color} 75%)`,
              backgroundSize: "12px 12px",
              backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0",
            }}
          />
        );
      case "stars":
        return (
          <div
            className="w-10 h-9 rounded-lg shadow-inner border border-black/10 flex items-center justify-center overflow-hidden relative"
            style={{ backgroundColor: color }}
          >
            <svg viewBox="0 0 40 36" className="w-full h-full">
              <path
                d="M11 6 L12.5 10 L16.5 10.3 L13.4 13 L14.3 17 L11 14.8 L7.7 17 L8.6 13 L5.5 10.3 L9.5 10 Z"
                fill="rgba(255,255,255,0.86)"
              />
              <path
                d="M28 18 L29.4 21.6 L33 21.9 L30.2 24.2 L31 27.8 L28 25.8 L25 27.8 L25.8 24.2 L23 21.9 L26.6 21.6 Z"
                fill="rgba(255,255,255,0.86)"
              />
              <circle cx="29" cy="9" r="2" fill="rgba(255,255,255,0.7)" />
              <circle cx="11" cy="27" r="2" fill="rgba(255,255,255,0.7)" />
            </svg>
          </div>
        );
      case "hearts":
        return (
          <div
            className="w-10 h-9 rounded-lg shadow-inner border border-black/10 flex items-center justify-center overflow-hidden"
            style={{ backgroundColor: color }}
          >
            <svg viewBox="0 0 40 36" className="w-full h-full">
              <path
                d="M11 16 C7 12.5 7 7.5 11 9.5 C15 7.5 15 12.5 11 16 Z"
                fill="rgba(255,255,255,0.88)"
              />
              <path
                d="M28 28 C24 24.5 24 19.5 28 21.5 C32 19.5 32 24.5 28 28 Z"
                fill="rgba(255,255,255,0.88)"
              />
              <path
                d="M28 13 C25.5 10.8 25.5 7.8 28 9 C30.5 7.8 30.5 10.8 28 13 Z"
                fill="rgba(255,255,255,0.68)"
              />
            </svg>
          </div>
        );
      case "glitter":
        return (
          <div
            className="w-10 h-9 rounded-lg shadow-inner border border-black/10 overflow-hidden"
            style={{
              backgroundColor: color,
              backgroundImage: `radial-gradient(#ffffff 1px, transparent 1px), radial-gradient(${lightTint} 1.2px, transparent 1.2px), radial-gradient(${deepTint} 1px, transparent 1px)`,
              backgroundSize: "9px 9px, 11px 11px, 7px 7px",
              backgroundPosition: "0 0, 4px 5px, 2px 3px",
            }}
          />
        );
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col items-center justify-center gap-1 rounded-xl p-1.5 transition-all cursor-pointer ${
        active
          ? "bg-white ring-2 ring-slate-900 shadow-sm scale-[1.03]"
          : "bg-white/85 hover:bg-white border border-slate-200 hover:border-slate-300"
      }`}
    >
      {renderSwatch()}
      <span className="text-[11px] font-bold text-slate-700 leading-none">
        {label}
      </span>
    </button>
  );
}
