import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TrackJobResponse, TrackSummary, TrajectoryPoint } from "../types";
import { classColor, trackColor } from "../utils/trackUtils";
import { VehicleSilhouetteIcon } from "./AutomotiveVisuals";
import {
  AlertCircleIcon,
  AnalyticsIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  ColumnsIcon,
  DownloadIcon,
  EyeIcon,
  IdentityIcon,
  MaximizeIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "./Icons";

interface VideoResultsStageProps {
  apiBase: string;
  job: TrackJobResponse;
  submittedFilename: string | null;
  selectedTrackId: number | null;
  onSelectTrack: (trackId: number) => void;
  onReturnToWorkspace: () => void;
  onOpenAnalytics?: () => void;
  onOpenIdentities?: () => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

// High-contrast rich colors for bold visibility against bright & dark frames
const BOLD_BOX_PALETTE: Record<string, string[]> = {
  person: ["#00B4D8", "#0284C7", "#0EA5E9", "#06B6D4", "#2563EB", "#0891B2"],
  car: ["#059669", "#10B981", "#16A34A", "#0D9488", "#047857"],
  bicycle: ["#D97706", "#EA580C", "#CA8A04", "#F59E0B"],
  motorcycle: ["#7C3AED", "#9333EA", "#6D28D9", "#A855F7"],
  bus: ["#E11D48", "#DC2626", "#DB2777", "#F43F5E"],
  truck: ["#1D4ED8", "#4338CA", "#2563EB", "#3B82F6"],
};

function getHighContrastBoxColor(trackId: number, className?: string): string {
  const key = (className || "person").toLowerCase();
  const group = BOLD_BOX_PALETTE[key];
  if (group && group.length > 0) {
    return group[Math.abs(trackId) % group.length];
  }
  const fallback = ["#0284C7", "#059669", "#D97706", "#7C3AED", "#E11D48", "#EA580C"];
  return fallback[Math.abs(trackId) % fallback.length];
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00.0";
  const mins = Math.floor(sec / 60);
  const rem = sec - mins * 60;
  const mm = String(mins).padStart(2, "0");
  const ss = rem.toFixed(1).padStart(4, "0");
  return `${mm}:${ss}`;
}

function formatCompletedAt(iso?: string | null): string | null {
  if (!iso) return null;
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return null;
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

interface ActiveFrameBox {
  track: TrackSummary;
  pt: TrajectoryPoint;
  trail: TrajectoryPoint[];
  color: string;
}

export function VideoResultsStage({
  apiBase,
  job,
  submittedFilename,
  selectedTrackId,
  onSelectTrack,
  onReturnToWorkspace,
  onOpenAnalytics,
  onOpenIdentities,
}: VideoResultsStageProps) {
  const meta = job.metadata;
  const tracks = job.tracks || [];
  const hasOriginalComparison = Boolean(job.original_video_url);

  const [viewMode, setViewMode] = useState<"annotated" | "compare">(
    hasOriginalComparison ? "compare" : "annotated"
  );
  const [overlayMode, setOverlayMode] = useState<"interactive" | "baked">(
    hasOriginalComparison ? "interactive" : "baked"
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(meta?.duration_sec || 0);
  const [videoLoading, setVideoLoading] = useState<boolean>(true);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [compareError, setCompareError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const primaryRef = useRef<HTMLVideoElement | null>(null);
  const secondaryRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const syncingRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const hitBoxesRef = useRef<
    { trackId: number; x: number; y: number; w: number; h: number }[]
  >([]);

  const annotatedSrc = job.annotated_video_url
    ? `${apiBase}${job.annotated_video_url}`
    : "";
  const originalSrc = job.original_video_url
    ? `${apiBase}${job.original_video_url}`
    : "";

  const activePrimarySrc =
    overlayMode === "interactive" && originalSrc ? originalSrc : annotatedSrc;

  // Build fast frame -> active tracks lookup from existing tracking output
  const frameLookup = useMemo(() => {
    const map = new Map<number, ActiveFrameBox[]>();
    for (const trk of tracks) {
      const color = getHighContrastBoxColor(trk.track_id, trk.class_name) || trackColor(trk.track_id, trk.class_name);
      const pts = trk.trajectory || [];
      for (let i = 0; i < pts.length; i += 1) {
        const pt = pts[i];
        const trailStart = Math.max(0, i - 18);
        const list = map.get(pt.frame) || [];
        list.push({
          track: trk,
          pt,
          trail: pts.slice(trailStart, i + 1),
          color,
        });
        map.set(pt.frame, list);
      }
    }
    return map;
  }, [tracks]);

  const drawVisionOverlay = useCallback(
    (timeSec: number) => {
      const canvas = overlayCanvasRef.current;
      const vid = primaryRef.current;
      if (!canvas || !vid || !meta || overlayMode !== "interactive") return;

      const rect = vid.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Compute exact letterboxed video draw box inside object-fit: contain
      const vidW = Math.max(vid.videoWidth || meta.width, 1);
      const vidH = Math.max(vid.videoHeight || meta.height, 1);
      const scale = Math.min(rect.width / vidW, rect.height / vidH);
      const drawW = vidW * scale;
      const drawH = vidH * scale;
      const offX = (rect.width - drawW) / 2;
      const offY = (rect.height - drawH) / 2;

      const frameIdx = Math.min(
        meta.total_frames,
        Math.max(1, Math.round(timeSec * meta.fps) + 1)
      );
      const activeItems = frameLookup.get(frameIdx) || [];
      const nextHits: { trackId: number; x: number; y: number; w: number; h: number }[] = [];

      // Track placed label rects to avoid overlaps
      const placedLabels: { x: number; y: number; w: number; h: number }[] = [];

      // Top HUD pill
      const hudText = `TrackGuard AI [2.0 ${meta.cmc_enabled ? "+ CMC" : "No CMC"}] · Frame ${frameIdx}/${meta.total_frames} · Active IDs: ${activeItems.length}`;
      ctx.font = "600 11.5px ui-monospace, SFMono-Regular, Consolas, monospace";
      const hudW = ctx.measureText(hudText).width + 20;
      ctx.fillStyle = "rgba(8, 15, 32, 0.84)";
      ctx.strokeStyle = "rgba(17, 197, 232, 0.48)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(offX + 10, offY + 10, hudW, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F4F7FC";
      ctx.fillText(hudText, offX + 20, offY + 26);

      // Draw dark high-contrast motion trails + double-stroked bounding boxes
      for (const item of activeItems) {
        const isSel = selectedTrackId === item.track.track_id;
        const dimOther = selectedTrackId !== null && !isSel;
        const alpha = dimOther ? 0.58 : 1.0;

        ctx.save();
        ctx.globalAlpha = alpha;

        // Motion trail with dark contrast backing
        if (item.trail.length >= 2) {
          ctx.beginPath();
          for (let i = 0; i < item.trail.length; i += 1) {
            const tx = offX + item.trail[i].cx * scale;
            const ty = offY + item.trail[i].cy * scale;
            if (i === 0) ctx.moveTo(tx, ty);
            else ctx.lineTo(tx, ty);
          }
          ctx.strokeStyle = "rgba(3, 7, 18, 0.85)";
          ctx.lineWidth = isSel ? 5.2 : 3.8;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke();

          ctx.strokeStyle = item.color;
          ctx.lineWidth = isSel ? 3.0 : 2.1;
          ctx.stroke();
        }

        // Bounding box [x, y, w, h]
        const [bx, by, bw, bh] = item.pt.bbox;
        const x = offX + bx * scale;
        const y = offY + by * scale;
        const w = bw * scale;
        const h = bh * scale;
        nextHits.push({ trackId: item.track.track_id, x, y, w, h });

        // Slight crisp selection tint without washing out box
        if (isSel) {
          ctx.fillStyle = "rgba(0, 180, 216, 0.14)";
          ctx.fillRect(x, y, w, h);
        }

        // Outer dark contrast outline for maximum visibility on bright sky/street
        ctx.strokeStyle = "#030712";
        ctx.lineWidth = isSel ? 6.2 : 4.8;
        ctx.strokeRect(x, y, w, h);

        // Strong high-contrast saturated inner outline
        ctx.strokeStyle = item.color;
        ctx.lineWidth = isSel ? 3.6 : 2.75;
        ctx.strokeRect(x, y, w, h);

        // Dark + bright reinforced corner brackets
        const cLen = Math.max(7, Math.min(15, w * 0.25, h * 0.25));
        const drawCorners = () => {
          ctx.beginPath();
          ctx.moveTo(x, y + cLen);
          ctx.lineTo(x, y);
          ctx.lineTo(x + cLen, y);
          ctx.moveTo(x + w - cLen, y);
          ctx.lineTo(x + w, y);
          ctx.lineTo(x + w, y + cLen);
          ctx.moveTo(x, y + h - cLen);
          ctx.lineTo(x, y + h);
          ctx.lineTo(x + cLen, y + h);
          ctx.moveTo(x + w - cLen, y + h);
          ctx.lineTo(x + w, y + h);
          ctx.lineTo(x + w, y + h - cLen);
          ctx.stroke();
        };
        ctx.strokeStyle = "#030712";
        ctx.lineWidth = isSel ? 6.6 : 5.2;
        drawCorners();
        ctx.strokeStyle = isSel ? "#FFFFFF" : item.color;
        ctx.lineWidth = isSel ? 3.6 : 3.0;
        drawCorners();

        // Anti-overlap dark opaque ID pill label
        const clsName = item.track.class_name || "target";
        const label = `#${item.track.track_id} · ${clsName}`;
        ctx.font = "700 11.5px ui-monospace, SFMono-Regular, Consolas, monospace";
        const tw = ctx.measureText(label).width;
        const swatchW = 8;
        const pillW = tw + swatchW + 18;
        const pillH = 21;

        let lx = Math.max(offX + 4, Math.min(offX + drawW - pillW - 4, x));
        let ly = y - pillH - 3;
        if (ly < offY + 38) {
          ly = y + 3;
        }

        // Shift downward if overlapping an already-placed label
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const collides = placedLabels.some(
            (r) =>
              lx < r.x + r.w + 3 &&
              lx + pillW + 3 > r.x &&
              ly < r.y + r.h + 2 &&
              ly + pillH + 2 > r.y
          );
          if (!collides) break;
          ly = Math.min(offY + drawH - pillH - 4, ly + pillH + 3);
        }
        placedLabels.push({ x: lx, y: ly, w: pillW, h: pillH });

        // Solid dark opaque label background + bright border & white text
        ctx.fillStyle = "#040814";
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.roundRect(lx, ly, pillW, pillH, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = item.color;
        ctx.fillRect(lx + 6, ly + 6, swatchW, pillH - 12);

        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(label, lx + swatchW + 11, ly + 14.5);

        ctx.restore();
      }

      hitBoxesRef.current = nextHits;
    },
    [frameLookup, meta, overlayMode, selectedTrackId]
  );

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(meta?.duration_sec || 0);
    setVideoLoading(true);
    setVideoError(null);
    setCompareError(null);
    setDownloadError(null);
    if (!hasOriginalComparison) {
      setViewMode("annotated");
      setOverlayMode("baked");
    } else {
      setViewMode("compare");
      setOverlayMode("interactive");
    }
  }, [job.job_id, meta?.duration_sec, hasOriginalComparison]);

  useEffect(() => {
    const vid = primaryRef.current;
    if (!vid || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      drawVisionOverlay(vid.currentTime || 0);
    });
    ro.observe(vid);
    return () => ro.disconnect();
  }, [drawVisionOverlay, viewMode, overlayMode]);

  useEffect(() => {
    if (primaryRef.current) {
      primaryRef.current.playbackRate = playbackRate;
    }
    if (secondaryRef.current) {
      secondaryRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, viewMode, overlayMode]);

  // Redraw canvas whenever selected track, view mode, or frame time updates
  useEffect(() => {
    drawVisionOverlay(currentTime);
  }, [currentTime, drawVisionOverlay, viewMode]);

  // Smooth 60fps animation loop while video plays
  useEffect(() => {
    if (!isPlaying || overlayMode !== "interactive") {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }
    const tick = () => {
      if (primaryRef.current) {
        drawVisionOverlay(primaryRef.current.currentTime);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, overlayMode, drawVisionOverlay]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tracks) {
      const cls = t.class_name || "target";
      counts.set(cls, (counts.get(cls) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [tracks]);

  const totalDetections = useMemo(
    () => tracks.reduce((sum, t) => sum + t.total_hits, 0),
    [tracks]
  );

  const runSyncAction = (fn: () => void) => {
    syncingRef.current = true;
    try {
      fn();
    } finally {
      window.setTimeout(() => {
        syncingRef.current = false;
      }, 60);
    }
  };

  const handleTogglePlay = async () => {
    const primary = primaryRef.current;
    if (!primary || videoError) return;

    if (primary.paused || primary.ended) {
      if (primary.ended) {
        primary.currentTime = 0;
        if (secondaryRef.current && viewMode === "compare") {
          secondaryRef.current.currentTime = 0;
        }
      }
      primary.playbackRate = playbackRate;
      if (secondaryRef.current && viewMode === "compare") {
        secondaryRef.current.playbackRate = playbackRate;
        secondaryRef.current.currentTime = primary.currentTime;
      }
      try {
        await primary.play();
        if (secondaryRef.current && viewMode === "compare" && !compareError) {
          secondaryRef.current.play().catch(() => {});
        }
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      runSyncAction(() => {
        primary.pause();
        if (secondaryRef.current && viewMode === "compare") {
          secondaryRef.current.pause();
        }
      });
      setIsPlaying(false);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) {
      handleTogglePlay();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const hit = hitBoxesRef.current.find(
      (b) =>
        clickX >= b.x &&
        clickX <= b.x + b.w &&
        clickY >= b.y &&
        clickY <= b.y + b.h
    );
    if (hit) {
      onSelectTrack(hit.trackId);
    } else {
      handleTogglePlay();
    }
  };

  const handleRestart = async () => {
    const primary = primaryRef.current;
    if (!primary || videoError) return;
    runSyncAction(() => {
      primary.currentTime = 0;
      if (secondaryRef.current && viewMode === "compare") {
        secondaryRef.current.currentTime = 0;
      }
    });
    setCurrentTime(0);
    if (primary.paused) {
      try {
        await primary.play();
        if (secondaryRef.current && viewMode === "compare" && !compareError) {
          secondaryRef.current.play().catch(() => {});
        }
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    runSyncAction(() => {
      if (primaryRef.current) {
        primaryRef.current.currentTime = nextTime;
      }
      if (secondaryRef.current && viewMode === "compare") {
        secondaryRef.current.currentTime = nextTime;
      }
    });
    drawVisionOverlay(nextTime);
  };

  const handleSwitchViewMode = (next: "annotated" | "compare") => {
    if (next === viewMode) return;
    const primary = primaryRef.current;
    const cur = primary ? primary.currentTime : currentTime;
    const shouldPlay = primary ? !primary.paused && !primary.ended : false;
    setViewMode(next);
    window.requestAnimationFrame(() => {
      drawVisionOverlay(cur);
      if (next === "compare" && secondaryRef.current) {
        runSyncAction(() => {
          if (!secondaryRef.current) return;
          secondaryRef.current.currentTime = cur;
          secondaryRef.current.playbackRate = playbackRate;
          if (shouldPlay) {
            secondaryRef.current.play().catch(() => {});
          } else {
            secondaryRef.current.pause();
          }
        });
      }
    });
  };

  const handleFullscreen = () => {
    const target = stageRef.current || primaryRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  const handleDownloadAnnotated = async () => {
    if (!annotatedSrc || downloading) return;
    setDownloading(true);
    setDownloadError(null);
    const modeSuffix = meta?.cmc_enabled ? "cmc" : "no_cmc";
    const filename = `trackguard_${job.job_id}_${modeSuffix}.mp4`;
    try {
      const res = await fetch(annotatedSrc);
      if (!res.ok) {
        throw new Error(`Download failed (HTTP ${res.status})`);
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : "Failed to download annotated video."
      );
    } finally {
      setDownloading(false);
    }
  };

  if (!meta || job.status !== "completed") {
    return null;
  }

  const completedLabel = formatCompletedAt(job.completed_at);
  const effectiveDuration = Math.max(duration || meta.duration_sec || 0.1, 0.1);

  return (
    <section className="cinema-stage-card optical-frame" ref={stageRef}>
      {/* A. Results Header */}
      <div className="results-header">
        <div className="results-title-block">
          <div className="file-row">
            <span className="badge badge-mint">
              <CheckCircleIcon size={12} />
              <span>Completed</span>
            </span>
            <span className="badge mono">Job {job.job_id}</span>
            {submittedFilename && (
              <span className="badge badge-cyan mono">{submittedFilename}</span>
            )}
            <span className={`badge ${meta.cmc_enabled ? "badge-violet" : ""}`}>
              {meta.cmc_enabled
                ? "TrackGuard 2.0 — CMC Enabled"
                : "TrackGuard 2.0 — No CMC"}
            </span>
          </div>

          <h2>Vision Intelligence Video Showcase</h2>

          <div className="results-submeta tabular-nums">
            <span>Processed in {meta.processing_time_sec}s ({meta.processing_fps} FPS)</span>
            {completedLabel && (
              <>
                <span>&middot;</span>
                <span className="file-row" style={{ gap: 5 }}>
                  <ClockIcon size={13} />
                  <span>Completed {completedLabel}</span>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="results-header-actions">
          {hasOriginalComparison && (
            <div className="segmented-toggle" role="group" aria-label="Overlay renderer mode">
              <button
                type="button"
                className={`seg-btn ${overlayMode === "interactive" ? "active" : ""}`}
                onClick={() => setOverlayMode("interactive")}
                title="Class-colored interactive Retina canvas overlay"
              >
                <span>Vision Overlay</span>
              </button>
              <button
                type="button"
                className={`seg-btn ${overlayMode === "baked" ? "active" : ""}`}
                onClick={() => setOverlayMode("baked")}
                title="Original backend OpenCV-rendered MP4"
              >
                <span>Backend MP4</span>
              </button>
            </div>
          )}

          {hasOriginalComparison && (
            <div className="segmented-toggle" role="group" aria-label="Video player layout mode">
              <button
                type="button"
                className={`seg-btn ${viewMode === "annotated" ? "active" : ""}`}
                onClick={() => handleSwitchViewMode("annotated")}
              >
                <EyeIcon size={14} />
                <span>Hero View</span>
              </button>
              <button
                type="button"
                className={`seg-btn ${viewMode === "compare" ? "active" : ""}`}
                onClick={() => handleSwitchViewMode("compare")}
              >
                <ColumnsIcon size={14} />
                <span>Side-by-Side</span>
              </button>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onReturnToWorkspace}
          >
            <ArrowLeftIcon size={14} />
            <span>Back to Upload</span>
          </button>
        </div>
      </div>

      {/* B & C. Side-by-Side Original/Backend MP4 (Left) and Tracking Output (Right) */}
      <div className={`player-stage-grid ${viewMode === "compare" ? "is-compare" : "is-hero"}`}>
        {viewMode === "compare" && hasOriginalComparison && (
          <div className="player-panel">
            <div className="player-panel-bar">
              <span className="player-label">Original / Backend Input MP4</span>
              <span className="player-spec mono tabular-nums">
                {meta.width}&times;{meta.height} &middot; {meta.fps} FPS
              </span>
            </div>
            <div className="player-frame-box">
              {compareError ? (
                <div className="player-error-state">
                  <AlertCircleIcon size={20} />
                  <span>Original clip unavailable: {compareError}</span>
                </div>
              ) : (
                <video
                  ref={secondaryRef}
                  src={originalSrc}
                  muted
                  playsInline
                  preload="metadata"
                  className="stage-video-el"
                  onError={() =>
                    setCompareError("Browser could not decode original input codec.")
                  }
                />
              )}
            </div>
          </div>
        )}

        <div className="player-panel player-panel-primary">
          <div className="player-panel-bar">
            <span className="player-label">
              {overlayMode === "interactive"
                ? "Annotated Output"
                : "Backend Annotated MP4"}
              {viewMode === "compare" && <span className="badge badge-cyan">Right</span>}
            </span>
            <span className="player-spec mono tabular-nums">
              {meta.width}&times;{meta.height} &middot; {meta.fps} FPS &middot;{" "}
              {meta.total_tracks} IDs
            </span>
          </div>

          <div className="player-frame-box">
            {videoLoading && !videoError && (
              <div className="player-loading-badge" role="status">
                Loading MP4 stream...
              </div>
            )}

            {videoError ? (
              <div className="player-error-state" role="alert">
                <AlertCircleIcon size={22} />
                <div>
                  <strong>Video playback unavailable</strong>
                  <p>{videoError}</p>
                </div>
              </div>
            ) : (
              <div className="video-canvas-stage">
                <video
                  ref={primaryRef}
                  src={activePrimarySrc}
                  muted
                  playsInline
                  preload="metadata"
                  className="stage-video-el"
                  onClick={handleTogglePlay}
                  onLoadStart={() => setVideoLoading(true)}
                  onCanPlay={() => {
                    setVideoLoading(false);
                    drawVisionOverlay(primaryRef.current?.currentTime || 0);
                  }}
                  onLoadedMetadata={(e) => {
                    const vid = e.currentTarget;
                    if (Number.isFinite(vid.duration) && vid.duration > 0) {
                      setDuration(vid.duration);
                    }
                    setVideoLoading(false);
                    drawVisionOverlay(vid.currentTime);
                  }}
                  onSeeked={(e) => drawVisionOverlay(e.currentTarget.currentTime)}
                  onTimeUpdate={(e) => {
                    const t = e.currentTarget.currentTime;
                    setCurrentTime(t);
                    if (
                      !syncingRef.current &&
                      viewMode === "compare" &&
                      secondaryRef.current &&
                      !compareError
                    ) {
                      const diff = Math.abs(secondaryRef.current.currentTime - t);
                      if (diff > 0.18) {
                        runSyncAction(() => {
                          if (secondaryRef.current) {
                            secondaryRef.current.currentTime = t;
                          }
                        });
                      }
                    }
                  }}
                  onPlay={() => {
                    setIsPlaying(true);
                    if (
                      !syncingRef.current &&
                      viewMode === "compare" &&
                      secondaryRef.current &&
                      !compareError
                    ) {
                      secondaryRef.current.playbackRate = playbackRate;
                      secondaryRef.current.play().catch(() => {});
                    }
                  }}
                  onPause={() => {
                    setIsPlaying(false);
                    if (!syncingRef.current && viewMode === "compare" && secondaryRef.current) {
                      secondaryRef.current.pause();
                    }
                  }}
                  onEnded={() => {
                    setIsPlaying(false);
                    if (secondaryRef.current) {
                      secondaryRef.current.pause();
                    }
                  }}
                  onError={() => {
                    setVideoLoading(false);
                    setVideoError(
                      "Unable to stream or decode the MP4 output in this browser. Try downloading the MP4 below."
                    );
                  }}
                />
                {overlayMode === "interactive" && (
                  <canvas
                    ref={overlayCanvasRef}
                    className="vision-overlay-canvas"
                    onClick={handleCanvasClick}
                    title="Click any bounding box to isolate that track ID, or click background to play/pause"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Intelligent Object Colour Legend */}
      <div className="class-legend-bar">
        <div className="class-legend-items">
          {categoryCounts.map(([cls, count]) => (
            <span
              key={cls}
              className="class-legend-pill"
              style={{ color: classColor(cls) }}
            >
              <span
                className="class-color-dot"
                style={{ backgroundColor: classColor(cls) }}
              />
              <VehicleSilhouetteIcon type={cls} size={15} />
              <span style={{ color: "var(--ink-primary)" }}>
                {cls} ({count})
              </span>
            </span>
          ))}
        </div>
        <span className="card-subtitle" style={{ margin: 0, fontSize: "0.75rem" }}>
          {overlayMode === "interactive"
            ? "Click any bounding box on video to highlight track ID"
            : "Showing raw OpenCV MP4 stream"}
        </span>
      </div>

      {/* Minimal Transport Bar */}
      <div className="transport-bar">
        <div className="transport-left">
          <button
            type="button"
            className="btn btn-sm"
            disabled={!activePrimarySrc || Boolean(videoError)}
            onClick={handleTogglePlay}
            aria-label={isPlaying ? "Pause video" : "Play video"}
          >
            {isPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!activePrimarySrc || Boolean(videoError)}
            onClick={handleRestart}
            title="Restart from 00:00"
            aria-label="Restart video"
          >
            <RotateCcwIcon size={14} />
            <span>Restart</span>
          </button>

          <span className="transport-time tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration || meta.duration_sec)}
          </span>
        </div>

        <div className="transport-scrubber-wrap">
          <input
            type="range"
            min={0}
            max={effectiveDuration}
            step={0.01}
            value={Math.min(currentTime, effectiveDuration)}
            disabled={!activePrimarySrc || Boolean(videoError)}
            onChange={handleSeek}
            aria-label="Seek video timeline"
            className="transport-scrubber"
          />
        </div>

        <div className="transport-right">
          <div className="speed-group" role="group" aria-label="Playback speed">
            {SPEED_OPTIONS.map((spd) => (
              <button
                key={spd}
                type="button"
                className={`speed-btn tabular-nums ${
                  playbackRate === spd ? "active" : ""
                }`}
                onClick={() => setPlaybackRate(spd)}
              >
                {spd}x
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleFullscreen}
            title="Toggle fullscreen"
            aria-label="Toggle fullscreen stage"
          >
            <MaximizeIcon size={14} />
          </button>

          {job.annotated_video_url && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={downloading}
              onClick={handleDownloadAnnotated}
            >
              <DownloadIcon size={14} />
              <span>{downloading ? "Downloading..." : "Download MP4"}</span>
            </button>
          )}
        </div>
      </div>

      {downloadError && (
        <div className="alert error" role="alert" style={{ marginTop: 12, marginBottom: 0 }}>
          <AlertCircleIcon size={16} />
          <div>
            <strong>Annotated MP4 Download Error:</strong> {downloadError}
          </div>
        </div>
      )}

      {/* D. Genuine Clip & Results Metadata Strip */}
      <div className="results-facts-strip tabular-nums">
        <div className="fact-item">
          <span className="fact-k">Total Identities</span>
          <span className="fact-v">{meta.total_tracks}</span>
        </div>
        <div className="fact-item">
          <span className="fact-k">Frames Processed</span>
          <span className="fact-v">
            {job.processed_frames} / {meta.total_frames}
          </span>
        </div>
        <div className="fact-item">
          <span className="fact-k">Clip Duration</span>
          <span className="fact-v">{meta.duration_sec}s</span>
        </div>
        <div className="fact-item">
          <span className="fact-k">Observed Hits</span>
          <span className="fact-v">{totalDetections}</span>
        </div>
        <div className="fact-item">
          <span className="fact-k">Detected Categories</span>
          <span className="fact-v">
            {categoryCounts.length > 0
              ? categoryCounts.map(([cls, count]) => `${cls} (${count})`).join(" · ")
              : "None"}
          </span>
        </div>
      </div>

      {(onOpenAnalytics || onOpenIdentities) && (
        <div className="studio-post-actions">
          <span className="card-subtitle" style={{ margin: 0 }}>
            Continue inspecting session telemetry or per-ID spatial trajectories:
          </span>
          <div className="file-row">
            {onOpenAnalytics && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onOpenAnalytics}
              >
                <AnalyticsIcon size={13} />
                <span>Analytics &amp; Presence Timeline</span>
              </button>
            )}
            {onOpenIdentities && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={onOpenIdentities}
              >
                <IdentityIcon size={13} />
                <span>Explore {meta.total_tracks} Identities</span>
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
