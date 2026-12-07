"use client";

import React, { useState } from "react";

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  artworkTitle: string;
  coloredPercent: number;
  previewDataUrl: string;
}

export default function CertificateModal({
  isOpen,
  onClose,
  artworkTitle,
  coloredPercent,
  previewDataUrl,
}: CertificateModalProps) {
  const [artistName, setArtistName] = useState("Super Artist");

  if (!isOpen) return null;

  const handleDownloadCertificate = () => {
    const certCanvas = document.createElement("canvas");
    certCanvas.width = 1200;
    certCanvas.height = 860;
    const ctx = certCanvas.getContext("2d");
    if (!ctx) return;

    // Warm cream background
    ctx.fillStyle = "#FFFDF7";
    ctx.fillRect(0, 0, 1200, 860);

    // Decorative outer border
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 18;
    ctx.strokeRect(28, 28, 1144, 804);

    ctx.strokeStyle = "#FF7A85";
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, 1104, 764);

    // Title
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 52px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CERTIFICATE OF CREATIVITY", 600, 130);

    ctx.fillStyle = "#64748B";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("AWARDED TO", 600, 185);

    // Artist Name
    ctx.fillStyle = "#7C3AED";
    ctx.font = "bold 58px sans-serif";
    ctx.fillText(artistName.trim() || "Super Artist", 600, 255);

    // Artwork preview
    const img = new Image();
    img.onload = () => {
      const boxSize = 360;
      const ratio = Math.min(boxSize / img.width, boxSize / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      const dx = (1200 - dw) / 2;
      const dy = 295 + (boxSize - dh) / 2;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(dx - 10, dy - 10, dw + 20, dh + 20);
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 4;
      ctx.strokeRect(dx - 10, dy - 10, dw + 20, dh + 20);
      ctx.drawImage(img, dx, dy, dw, dh);

      ctx.fillStyle = "#334155";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(
        `For wonderfully coloring "${artworkTitle}" (${coloredPercent}% complete)`,
        600,
        720
      );

      ctx.fillStyle = "#64748B";
      ctx.font = "20px sans-serif";
      ctx.fillText(
        `Issued on ${new Date().toLocaleDateString()} • Kids Color Online`,
        600,
        765
      );

      const link = document.createElement("a");
      link.download = `certificate-${artistName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.png`;
      link.href = certCanvas.toDataURL("image/png");
      link.click();
    };
    img.src = previewDataUrl;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF7] border-4 border-amber-300 shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center cursor-pointer"
          aria-label="Close certificate"
        >
          ✕
        </button>

        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold uppercase tracking-wider mb-2">
            🏆 Artist Achievement
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-800">
            Coloring Certificate
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Personalize your award and download it to keep or print!
          </p>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Kid&apos;s Name
          </label>
          <input
            type="text"
            value={artistName}
            onChange={(e) => setArtistName(e.target.value)}
            maxLength={32}
            placeholder="Enter name..."
            className="w-full rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 focus:border-violet-400 focus:outline-none"
          />
        </div>

        <div className="mt-4 rounded-2xl border-2 border-dashed border-amber-300 bg-white p-4 text-center">
          <p className="text-[11px] font-extrabold tracking-widest text-amber-600 uppercase">
            Certificate of Creativity
          </p>
          <p className="font-display text-xl font-bold text-violet-600 mt-1">
            {artistName.trim() || "Super Artist"}
          </p>
          {previewDataUrl && (
            <div className="mt-3 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewDataUrl}
                alt="Colored artwork preview"
                className="h-40 w-auto rounded-xl border border-slate-200 object-contain shadow-xs"
              />
            </div>
          )}
          <p className="text-xs font-semibold text-slate-600 mt-3">
            &ldquo;{artworkTitle}&rdquo; • {coloredPercent}% colored
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer"
          >
            Back to Coloring
          </button>
          <button
            type="button"
            onClick={handleDownloadCertificate}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white text-sm font-bold shadow-md cursor-pointer"
          >
            ⬇ Download Certificate
          </button>
        </div>
      </div>
    </div>
  );
}
