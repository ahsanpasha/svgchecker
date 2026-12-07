"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  PALETTE_GROUPS,
  PATTERN_OPTIONS,
  PatternType,
  ToolMode,
  findColorName,
  getHarmoniousGradientPartner,
} from "@/lib/palettes";
import { SAMPLE_PAGES, SampleColoringPage } from "@/lib/samples";
import {
  PreparedArtwork,
  calculateColoredPercent,
  findRegionAtPoint,
  loadImageSource,
  paintRegionOnImageData,
  prepareColoringArtwork,
} from "@/lib/coloringEngine";
import PatternPreviewTile from "./PatternPreviewTile";
import CertificateModal from "./CertificateModal";

const MAX_UNDO = 30;
const ZOOM_LEVELS = [1, 1.5, 2] as const;

type LineSensitivity = "auto" | "light" | "bold";

const THRESHOLD_BY_SENSITIVITY: Record<LineSensitivity, number> = {
  auto: 165,
  light: 205,
  bold: 120,
};

function cloneImageData(img: ImageData): ImageData {
  return new ImageData(new Uint8ClampedArray(img.data), img.width, img.height);
}

export default function ColoringStudio() {
  // Active tool & color state
  const [tool, setTool] = useState<ToolMode>("fill");
  const [pattern, setPattern] = useState<PatternType>("solid");
  const [primaryColor, setPrimaryColor] = useState<string>("#FF7A85");
  const [secondaryColor, setSecondaryColor] = useState<string>("#FFD13B");
  const [customSecondGradient, setCustomSecondGradient] = useState(false);

  // Artwork & UI state
  const [artworkTitle, setArtworkTitle] = useState<string>(
    SAMPLE_PAGES[0].title
  );
  const [activeSampleId, setActiveSampleId] = useState<string | null>(
    SAMPLE_PAGES[0].id
  );
  const [sensitivity, setSensitivity] = useState<LineSensitivity>("auto");
  const [coloredPercent, setColoredPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    `${SAMPLE_PAGES[0].title} is ready — happy coloring!`
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState<boolean>(false);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [zoomIndex, setZoomIndex] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Undo/Redo availability flags
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  // Certificate modal state
  const [certOpen, setCertOpen] = useState<boolean>(false);
  const [certPreviewUrl, setCertPreviewUrl] = useState<string>("");

  // Tap ripple feedback
  const [ripple, setRipple] = useState<{
    x: number;
    y: number;
    color: string;
    key: number;
  } | null>(null);

  // Refs for canvases & mutable engine data
  const studioRef = useRef<HTMLDivElement | null>(null);
  const paintCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outlineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const colorPickerRef = useRef<HTMLInputElement | null>(null);
  const secondColorPickerRef = useRef<HTMLInputElement | null>(null);

  const artworkRef = useRef<PreparedArtwork | null>(null);
  const currentSourceRef = useRef<File | string>(SAMPLE_PAGES[0].svg);
  const undoStackRef = useRef<ImageData[]>([]);
  const redoStackRef = useRef<ImageData[]>([]);

  const [canvasDims, setCanvasDims] = useState<{ w: number; h: number }>({
    w: 700,
    h: 990,
  });

  const effectiveSecondaryColor = customSecondGradient
    ? secondaryColor
    : getHarmoniousGradientPartner(primaryColor);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  }, []);

  const renderPaintData = useCallback((data: ImageData) => {
    const canvas = paintCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.putImageData(data, 0, 0);
  }, []);

  const updateProgressFromCanvas = useCallback(() => {
    const artwork = artworkRef.current;
    const canvas = paintCanvasRef.current;
    if (!artwork || !canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, artwork.width, artwork.height);
    setColoredPercent(calculateColoredPercent(artwork, data));
  }, []);

  const loadSourceIntoStudio = useCallback(
    async (
      source: File | string,
      title: string,
      sampleId: string | null,
      lineMode: LineSensitivity
    ) => {
      currentSourceRef.current = source;

      try {
        const { img, cleanup } = await loadImageSource(source);
        try {
          const prepared = prepareColoringArtwork(
            img,
            THRESHOLD_BY_SENSITIVITY[lineMode]
          );
          artworkRef.current = prepared;
          setCanvasDims({ w: prepared.width, h: prepared.height });

          // Wait one frame so React updates canvas width/height attributes before drawing
          requestAnimationFrame(() => {
            const pCanvas = paintCanvasRef.current;
            const oCanvas = outlineCanvasRef.current;
            if (pCanvas && oCanvas) {
              pCanvas.width = prepared.width;
              pCanvas.height = prepared.height;
              oCanvas.width = prepared.width;
              oCanvas.height = prepared.height;

              const pCtx = pCanvas.getContext("2d", {
                willReadFrequently: true,
              });
              const oCtx = oCanvas.getContext("2d");
              if (pCtx && oCtx) {
                pCtx.putImageData(cloneImageData(prepared.initialPaintData), 0, 0);
                oCtx.putImageData(prepared.outlineData, 0, 0);
              }
            }

            undoStackRef.current = [];
            redoStackRef.current = [];
            syncHistoryFlags();
            setColoredPercent(0);
            setArtworkTitle(title);
            setActiveSampleId(sampleId);
            setZoomIndex(0);
            setStatusMessage(`${title} is ready — happy coloring!`);
          });
        } finally {
          cleanup();
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Could not load this image. Please try another SVG, WebP, PNG, or JPG.";
        setErrorMessage(msg);
      } finally {
        setIsLoadingImage(false);
      }
    },
    [syncHistoryFlags]
  );

  // Load default sample on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      await loadSourceIntoStudio(
        SAMPLE_PAGES[0].svg,
        SAMPLE_PAGES[0].title,
        SAMPLE_PAGES[0].id,
        "auto"
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [loadSourceIntoStudio]);

  // Listen to browser fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const handleFileUpload = (file: File | undefined | null) => {
    if (!file) return;
    const validTypes = [
      "image/svg+xml",
      "image/webp",
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/gif",
    ];
    const ext = file.name.toLowerCase().split(".").pop() || "";
    const validExts = ["svg", "webp", "png", "jpg", "jpeg", "gif"];

    if (!validTypes.includes(file.type) && !validExts.includes(ext)) {
      setErrorMessage(
        "Please upload an SVG, WebP, PNG, JPG, or GIF coloring image."
      );
      return;
    }

    const cleanName = file.name.replace(/\.[^/.]+$/, "");
    setIsLoadingImage(true);
    setErrorMessage(null);
    void loadSourceIntoStudio(file, cleanName, null, sensitivity);
  };

  const handleSampleSelect = (sample: SampleColoringPage) => {
    setIsLoadingImage(true);
    setErrorMessage(null);
    void loadSourceIntoStudio(sample.svg, sample.title, sample.id, sensitivity);
  };

  const handleSensitivityChange = (nextMode: LineSensitivity) => {
    setSensitivity(nextMode);
    setIsLoadingImage(true);
    setErrorMessage(null);
    void loadSourceIntoStudio(
      currentSourceRef.current,
      artworkTitle,
      activeSampleId,
      nextMode
    );
  };

  const pushUndoSnapshot = (snapshot: ImageData) => {
    undoStackRef.current.push(snapshot);
    if (undoStackRef.current.length > MAX_UNDO) {
      undoStackRef.current.shift();
    }
    redoStackRef.current = [];
    syncHistoryFlags();
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const artwork = artworkRef.current;
    const pCanvas = paintCanvasRef.current;
    if (!artwork || !pCanvas || isLoadingImage) return;

    const rect = pCanvas.getBoundingClientRect();
    const scaleX = artwork.width / rect.width;
    const scaleY = artwork.height / rect.height;

    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top) * scaleY;

    const regionId = findRegionAtPoint(artwork, px, py);
    if (regionId <= 0) return;

    const pCtx = pCanvas.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return;

    const currentData = pCtx.getImageData(0, 0, artwork.width, artwork.height);
    const beforeSnapshot = cloneImageData(currentData);

    const changed = paintRegionOnImageData(artwork, currentData, regionId, {
      tool,
      pattern,
      primaryColor,
      secondaryColor: effectiveSecondaryColor,
    });

    if (!changed) return;

    pushUndoSnapshot(beforeSnapshot);
    pCtx.putImageData(currentData, 0, 0);
    setColoredPercent(calculateColoredPercent(artwork, currentData));

    // Subtle visual pop at tap location
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;
    setRipple({
      x: relX,
      y: relY,
      color: tool === "eraser" ? "#94A3B8" : primaryColor,
      key: Date.now(),
    });
  };

  const handleUndo = () => {
    const artwork = artworkRef.current;
    const pCanvas = paintCanvasRef.current;
    if (!artwork || !pCanvas || undoStackRef.current.length === 0) return;

    const pCtx = pCanvas.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return;

    const current = pCtx.getImageData(0, 0, artwork.width, artwork.height);
    const prev = undoStackRef.current.pop()!;
    redoStackRef.current.push(current);

    renderPaintData(prev);
    syncHistoryFlags();
    setColoredPercent(calculateColoredPercent(artwork, prev));
  };

  const handleRedo = () => {
    const artwork = artworkRef.current;
    const pCanvas = paintCanvasRef.current;
    if (!artwork || !pCanvas || redoStackRef.current.length === 0) return;

    const pCtx = pCanvas.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return;

    const current = pCtx.getImageData(0, 0, artwork.width, artwork.height);
    const next = redoStackRef.current.pop()!;
    undoStackRef.current.push(current);

    renderPaintData(next);
    syncHistoryFlags();
    setColoredPercent(calculateColoredPercent(artwork, next));
  };

  const handleClear = () => {
    const artwork = artworkRef.current;
    const pCanvas = paintCanvasRef.current;
    if (!artwork || !pCanvas) return;

    const pCtx = pCanvas.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return;

    const current = pCtx.getImageData(0, 0, artwork.width, artwork.height);
    pushUndoSnapshot(current);

    const resetData = cloneImageData(artwork.initialPaintData);
    pCtx.putImageData(resetData, 0, 0);
    setColoredPercent(0);
    setStatusMessage(`${artworkTitle} cleared — fresh canvas ready!`);
  };

  const handleColorItForMe = () => {
    const artwork = artworkRef.current;
    const pCanvas = paintCanvasRef.current;
    if (!artwork || !pCanvas) return;

    const pCtx = pCanvas.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return;

    const currentData = pCtx.getImageData(0, 0, artwork.width, artwork.height);
    pushUndoSnapshot(cloneImageData(currentData));

    const cheerfulPalette = [
      "#FF7A85",
      "#FFD13B",
      "#6AD2F2",
      "#6CD4A0",
      "#B9AEF2",
      "#FFA938",
      "#F7A6C1",
      "#4BA3E3",
      "#CAF2D7",
      "#FAD1D8",
    ];

    let colorIdx = 0;
    for (let rid = 1; rid <= artwork.regionCount; rid++) {
      // Skip tiny 1-15px micro-artifacts
      if (artwork.regionPixelCounts[rid] < 16) continue;

      // Keep outer background soft pastel sky instead of heavy color
      const chosenHex =
        rid === artwork.backgroundRegionId
          ? "#E8F6FF"
          : cheerfulPalette[colorIdx++ % cheerfulPalette.length];

      paintRegionOnImageData(artwork, currentData, rid, {
        tool: rid === artwork.backgroundRegionId ? "fill" : tool === "eraser" ? "fill" : tool,
        pattern: rid === artwork.backgroundRegionId ? "solid" : pattern,
        primaryColor: chosenHex,
        secondaryColor: getHarmoniousGradientPartner(chosenHex),
      });
    }

    pCtx.putImageData(currentData, 0, 0);
    updateProgressFromCanvas();
    setStatusMessage(`Ta-da! ${artworkTitle} was colored magically!`);
  };

  const getCompositedDataUrl = (): string => {
    const pCanvas = paintCanvasRef.current;
    const oCanvas = outlineCanvasRef.current;
    if (!pCanvas || !oCanvas) return "";

    const out = document.createElement("canvas");
    out.width = pCanvas.width;
    out.height = pCanvas.height;
    const ctx = out.getContext("2d");
    if (!ctx) return "";

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(pCanvas, 0, 0);
    ctx.drawImage(oCanvas, 0, 0);
    return out.toDataURL("image/png");
  };

  const handleDownload = () => {
    const dataUrl = getCompositedDataUrl();
    if (!dataUrl) return;
    const link = document.createElement("a");
    const safeTitle = artworkTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    link.download = `${safeTitle || "coloring-page"}-colored.png`;
    link.href = dataUrl;
    link.click();
  };

  const handlePrint = () => {
    const dataUrl = getCompositedDataUrl();
    if (!dataUrl) return;
    const printWin = window.open("", "_blank", "width=900,height=900");
    if (!printWin) return;
    printWin.document.write(`<!DOCTYPE html>
<html>
  <head>
    <title>Print - ${artworkTitle}</title>
    <style>
      @page { size: A4 portrait; margin: 8mm; }
      body { margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #fff; }
      img { max-width: 100%; max-height: 100vh; object-fit: contain; }
    </style>
  </head>
  <body>
    <img src="${dataUrl}" onload="window.print(); window.close();" />
  </body>
</html>`);
    printWin.document.close();
  };

  const handleToggleZoom = () => {
    setZoomIndex((prev) => (prev + 1) % ZOOM_LEVELS.length);
  };

  const handleToggleFullscreen = async () => {
    if (!studioRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await studioRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {

    }
  };


  const handleOpenCertificate = () => {
    const url = getCompositedDataUrl();
    setCertPreviewUrl(url);
    setCertOpen(true);
  };

  const zoomScale = ZOOM_LEVELS[zoomIndex];
  const selectedColorName = findColorName(primaryColor);

  return (
    <section
      ref={studioRef}
      className="w-full min-h-screen bg-[#FDF9F0] py-5 px-3 sm:px-6 lg:px-8 overflow-x-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Studio Header */}
        <header className="text-center mb-5">
          <div className="inline-flex items-center justify-center gap-2.5">
            <span className="text-2xl sm:text-3xl" aria-hidden="true">
              🎨
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Ahsan Color Checker
            </h1>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
            Upload any SVG, WebP, PNG, or JPG coloring page — tap any area to
            fill with colors, gradients &amp; patterns!
          </p>
        </header>

        {/* Main 2-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
          {/* LEFT SIDEBAR: Tools, Patterns & Color Palettes */}
          <aside className="bg-white rounded-3xl shadow-[0_10px_35px_-10px_rgba(30,41,59,0.12)] border border-slate-100 p-3.5 lg:max-h-[760px] lg:overflow-y-auto palette-scroll">
            {/* Tool Mode Tabs */}
            <div className="grid grid-cols-3 gap-1.5 bg-slate-50 p-1.5 rounded-2xl border border-slate-200/70">
              <button
                type="button"
                onClick={() => setTool("fill")}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${tool === "fill"
                  ? "bg-[#FFD43B] text-slate-900 border-2 border-slate-900 shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
              >
                <span>🪣</span>
                <span>Fill</span>
              </button>
              <button
                type="button"
                onClick={() => setTool("gradient")}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${tool === "gradient"
                  ? "bg-[#FFD43B] text-slate-900 border-2 border-slate-900 shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
              >
                <span>🌈</span>
                <span>Gradient</span>
              </button>
              <button
                type="button"
                onClick={() => setTool("eraser")}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${tool === "eraser"
                  ? "bg-[#FFD43B] text-slate-900 border-2 border-slate-900 shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
              >
                <span>🧼</span>
                <span>Eraser</span>
              </button>
            </div>

            {/* Selected Color Card */}
            <div className="mt-3 rounded-2xl bg-[#EFF5FF] border border-blue-100 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-full border-2 border-white shadow-sm shrink-0"
                  style={{
                    background:
                      tool === "eraser"
                        ? "#FFFFFF"
                        : tool === "gradient"
                          ? `linear-gradient(135deg, ${primaryColor}, ${effectiveSecondaryColor})`
                          : primaryColor,
                  }}
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-slate-800 leading-tight">
                    {tool === "eraser"
                      ? "Eraser Active"
                      : tool === "gradient"
                        ? "Gradient Color"
                        : "Selected Color"}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 truncate">
                    {tool === "eraser"
                      ? "Tap area to clear"
                      : `${selectedColorName} • ${primaryColor.toUpperCase()}`}
                  </div>
                </div>
              </div>

              {tool === "gradient" ? (
                <button
                  type="button"
                  onClick={() => secondColorPickerRef.current?.click()}
                  title="Pick second gradient color"
                  className="shrink-0 flex items-center gap-1 rounded-xl bg-white px-2 py-1 border border-slate-200 shadow-2xs hover:border-slate-300 cursor-pointer"
                >
                  <span
                    className="w-4 h-4 rounded-full border border-slate-300"
                    style={{ backgroundColor: effectiveSecondaryColor }}
                  />
                  <span className="text-[10px] font-bold text-slate-600">
                    2nd
                  </span>
                </button>
              ) : (
                <div
                  className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sm shadow-2xs shrink-0"
                  title="Current tool"
                >
                  {tool === "eraser" ? "✨" : "🖌️"}
                </div>
              )}
              <input
                ref={secondColorPickerRef}
                type="color"
                value={effectiveSecondaryColor}
                onChange={(e) => {
                  setSecondaryColor(e.target.value.toUpperCase());
                  setCustomSecondGradient(true);
                }}
                className="sr-only"
                aria-label="Second gradient color"
              />
            </div>

            {/* Pattern Fill Section */}
            <div className="mt-3 rounded-2xl bg-[#EEF5FF] border border-blue-100 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <span>✨</span> Pattern Fill
                </span>
                {pattern !== "solid" && (
                  <button
                    type="button"
                    onClick={() => setPattern("solid")}
                    className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {PATTERN_OPTIONS.map((item) => (
                  <PatternPreviewTile
                    key={item.id}
                    pattern={item.id}
                    label={item.label}
                    color={primaryColor}
                    active={pattern === item.id}
                    onClick={() => {
                      setPattern(item.id);
                      if (tool === "eraser") setTool("fill");
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Custom Color Picker */}
            <div className="mt-3 rounded-2xl bg-[#F6F9FF] border border-slate-200/80 px-3 py-2 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <span>🎯</span> Custom Color Picker
              </span>
              <button
                type="button"
                onClick={() => colorPickerRef.current?.click()}
                className="w-12 h-8 rounded-xl border-2 border-white shadow-sm ring-1 ring-slate-300 cursor-pointer transition-transform hover:scale-105"
                style={{ backgroundColor: primaryColor }}
                aria-label="Open custom color picker"
              />
              <input
                ref={colorPickerRef}
                type="color"
                value={primaryColor}
                onChange={(e) => {
                  setPrimaryColor(e.target.value.toUpperCase());
                  if (tool === "eraser") setTool("fill");
                }}
                className="sr-only"
                aria-label="Custom color picker input"
              />
            </div>

            {/* Themed Color Palettes */}
            <div className="mt-4 space-y-4 pb-1">
              {PALETTE_GROUPS.map((group) => (
                <div key={group.id}>
                  <h2 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 mb-2">
                    <span>{group.emoji}</span>
                    <span>{group.title}</span>
                  </h2>
                  <div className="grid grid-cols-6 gap-1.5">
                    {group.colors.map((swatch) => {
                      const isSelected =
                        primaryColor.toUpperCase() ===
                        swatch.hex.toUpperCase() && tool !== "eraser";
                      return (
                        <button
                          key={`${group.id}-${swatch.hex}`}
                          type="button"
                          title={`${swatch.name} (${swatch.hex})`}
                          onClick={() => {
                            setPrimaryColor(swatch.hex.toUpperCase());
                            if (tool === "eraser") setTool("fill");
                          }}
                          className={`aspect-square rounded-xl transition-transform cursor-pointer border ${isSelected
                            ? "ring-2 ring-slate-900 ring-offset-1 scale-110 border-slate-900"
                            : "border-slate-200/90 hover:scale-105"
                            }`}
                          style={{ backgroundColor: swatch.hex }}
                          aria-label={swatch.name}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* RIGHT MAIN PANEL: Awning, Upload Bar, Canvas & Controls */}
          <div className="bg-white rounded-3xl shadow-[0_14px_40px_-12px_rgba(30,41,59,0.14)] border border-slate-100 overflow-hidden flex flex-col">
            {/* Candy Striped Awning Top Bar */}
            <div className="candy-awning h-6 w-full border-b border-rose-200/60" />

            <div className="p-4 sm:p-5 flex flex-col items-center">
              {/* Upload & Sample Switcher Bar */}
              <div className="w-full max-w-[560px] mb-3.5 flex flex-wrap items-center justify-between gap-2 bg-[#FFFBF2] border border-amber-200/80 rounded-2xl px-3 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF7A85] to-[#FF9B6A] hover:from-[#ff6875] hover:to-[#ff8c55] text-white text-xs font-extrabold shadow-xs transition-all cursor-pointer active:scale-95"
                  >
                    <span>📤</span>
                    <span>Upload SVG / WebP / PNG</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".svg,.webp,.png,.jpg,.jpeg,.gif,image/svg+xml,image/webp,image/png,image/jpeg"
                    onChange={(e) => {
                      handleFileUpload(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                </div>

                {/* Line Sensitivity Selector for uploaded WebP/JPG */}
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-bold text-slate-500">
                    Lines:
                  </span>
                  {(["auto", "light", "bold"] as LineSensitivity[]).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => handleSensitivityChange(mode)}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold capitalize cursor-pointer transition-colors ${sensitivity === mode
                          ? "bg-slate-800 text-white"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                          }`}
                        title={
                          mode === "light"
                            ? "Better for faint pencil sketches"
                            : mode === "bold"
                              ? "Ignore light gray shading"
                              : "Balanced detection"
                        }
                      >
                        {mode}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Built-in Sample Quick Pills */}
              <div className="w-full max-w-[560px] mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
                <span className="text-[11px] font-extrabold text-slate-400 shrink-0 mr-0.5">
                  Samples:
                </span>
                {SAMPLE_PAGES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSampleSelect(sample)}
                    className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${activeSampleId === sample.id
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-transparent"
                      }`}
                  >
                    <span>{sample.emoji}</span>
                    <span>{sample.title.split(" ").slice(0, 2).join(" ")}</span>
                  </button>
                ))}
              </div>

              {errorMessage && (
                <div className="w-full max-w-[560px] mb-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 text-xs font-bold flex items-center justify-between">
                  <span>⚠️ {errorMessage}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMessage(null)}
                    className="ml-2 text-rose-500 hover:text-rose-800 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Interactive A4 Coloring Canvas Frame (with Drag & Drop) */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(false);
                  handleFileUpload(e.dataTransfer.files?.[0]);
                }}
                className={`relative w-full max-w-[340px] sm:max-w-[375px] aspect-[210/297] rounded-2xl border-2 bg-white overflow-auto shadow-inner transition-all ${isDraggingFile
                  ? "border-dashed border-[#FF7A85] ring-4 ring-rose-100"
                  : "border-slate-900"
                  }`}
              >
                <div
                  className="relative mx-auto flex items-center justify-center min-h-full"
                  style={{
                    width: `${zoomScale * 100}%`,
                    height: `${zoomScale * 100}%`,
                  }}
                >
                  <div
                    className={`relative flex items-center justify-center ${canvasDims.w / canvasDims.h >= 210 / 297
                      ? "w-full max-h-full"
                      : "h-full max-w-full"
                      }`}
                    style={{
                      aspectRatio: `${canvasDims.w} / ${canvasDims.h}`,
                    }}
                  >
                    {/* Bottom Fill Layer */}
                    <canvas
                      ref={paintCanvasRef}
                      onClick={handleCanvasClick}
                      className="w-full h-full block cursor-crosshair select-none touch-manipulation"
                    />
                    {/* Top Anti-Aliased Crisp Outline Layer */}
                    <canvas
                      ref={outlineCanvasRef}
                      className="w-full h-full block pointer-events-none absolute inset-0"
                    />

                    {/* Tap Ripple Feedback */}
                    {ripple && (
                      <span
                        key={ripple.key}
                        className="pointer-events-none absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 animate-ping opacity-75"
                        style={{
                          left: `${ripple.x}%`,
                          top: `${ripple.y}%`,
                          borderColor: ripple.color,
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Drag & Drop Overlay */}
                {isDraggingFile && (
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 pointer-events-none z-20">
                    <span className="text-4xl">🖼️</span>
                    <p className="font-display text-lg font-bold text-slate-800">
                      Drop your SVG, WebP, or PNG here!
                    </p>
                  </div>
                )}

                {/* Loading Overlay */}
                {isLoadingImage && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2 z-20">
                    <div className="w-8 h-8 rounded-full border-4 border-amber-300 border-t-rose-500 animate-spin" />
                    <span className="text-xs font-extrabold text-slate-700">
                      Preparing coloring regions...
                    </span>
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="w-full max-w-[560px] mt-3.5 flex items-center gap-3">
                <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden border border-slate-200/70">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF7A85] via-[#FFD13B] to-[#34D399] transition-all duration-300"
                    style={{ width: `${coloredPercent}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-500 whitespace-nowrap">
                  {coloredPercent}% colored
                </span>
              </div>

              {/* Magic Auto-Color & Certificate Row */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleColorItForMe}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 text-white text-xs sm:text-sm font-extrabold shadow-md transition-all cursor-pointer active:scale-95"
                >
                  <span>✨</span>
                  <span>Color it for me</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenCertificate}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer active:scale-95 ${coloredPercent >= 25
                    ? "bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300 shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200"
                    }`}
                >
                  <span>{coloredPercent >= 25 ? "🏆" : "🔒"}</span>
                  <span>Certificate</span>
                </button>
              </div>

              {/* Status Line */}
              <p className="mt-2.5 text-xs font-bold text-emerald-600 text-center">
                ✓ {statusMessage}
              </p>

              {/* Action Buttons Row 1: Undo, Redo, Clear, Download */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!canUndo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#FEF0B3] hover:bg-[#fde68a] disabled:opacity-50 disabled:cursor-not-allowed text-amber-900 text-xs font-extrabold shadow-2xs transition-all cursor-pointer"
                >
                  <span>↩</span>
                  <span>Undo</span>
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={!canRedo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#FEF0B3] hover:bg-[#fde68a] disabled:opacity-50 disabled:cursor-not-allowed text-amber-900 text-xs font-extrabold shadow-2xs transition-all cursor-pointer"
                >
                  <span>↪</span>
                  <span>Redo</span>
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#FFC6CB] hover:bg-[#ffb0b7] text-rose-950 text-xs font-extrabold shadow-2xs transition-all cursor-pointer"
                >
                  <span>🧹</span>
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#8CE0B3] hover:bg-[#73d4a0] text-emerald-950 text-xs font-extrabold shadow-2xs transition-all cursor-pointer"
                >
                  <span>⬇</span>
                  <span>Download</span>
                </button>
              </div>

              {/* Action Buttons Row 2: Print, Zoom, Full Screen */}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#FDE0BA] hover:bg-[#fcd19a] text-amber-950 text-xs font-extrabold shadow-2xs transition-all cursor-pointer"
                >
                  <span>🖨️</span>
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleZoom}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#BEE3FF] hover:bg-[#a3d6fd] text-sky-950 text-xs font-extrabold shadow-2xs transition-all cursor-pointer"
                >
                  <span>🔍</span>
                  <span>Zoom {zoomScale}x</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#D8F3E4] hover:bg-[#bfead2] text-emerald-950 text-xs font-extrabold shadow-2xs transition-all cursor-pointer"
                >
                  <span>⛶</span>
                  <span>{isFullscreen ? "Exit Full" : "Full Screen"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certOpen}
        onClose={() => setCertOpen(false)}
        artworkTitle={artworkTitle}
        coloredPercent={coloredPercent}
        previewDataUrl={certPreviewUrl}
      />
    </section>
  );
}
