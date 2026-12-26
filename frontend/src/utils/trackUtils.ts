import { TrackSummary } from "../types";

export interface ClassVisualPalette {
  base: string;
  rgb: [number, number, number];
  softBg: string;
}

const CLASS_COLOR_MAP: Record<string, ClassVisualPalette> = {
  person: {
    base: "#11C5E8",
    rgb: [17, 197, 232],
    softBg: "rgba(17, 197, 232, 0.14)",
  },
  car: {
    base: "#38D9A9",
    rgb: [56, 217, 169],
    softBg: "rgba(56, 217, 169, 0.14)",
  },
  bicycle: {
    base: "#FFB84D",
    rgb: [255, 184, 77],
    softBg: "rgba(255, 184, 77, 0.14)",
  },
  motorcycle: {
    base: "#8B6CFF",
    rgb: [139, 108, 255],
    softBg: "rgba(139, 108, 255, 0.15)",
  },
  bus: {
    base: "#FF647C",
    rgb: [255, 100, 124],
    softBg: "rgba(255, 100, 124, 0.14)",
  },
  truck: {
    base: "#60A5FA",
    rgb: [96, 165, 250],
    softBg: "rgba(96, 165, 250, 0.14)",
  },
  train: {
    base: "#A78BFA",
    rgb: [167, 139, 250],
    softBg: "rgba(167, 139, 250, 0.14)",
  },
  boat: {
    base: "#2DD4BF",
    rgb: [45, 212, 191],
    softBg: "rgba(45, 212, 191, 0.14)",
  },
};

const CLASS_HUE_BASE: Record<string, number> = {
  person: 190,     // Electric Cyan
  car: 162,        // Mint Green
  bicycle: 36,     // Amber
  motorcycle: 253, // Violet
  bus: 350,        // Coral Red
  truck: 213,      // Sky Blue
  train: 262,      // Soft Violet
  boat: 172,       // Teal
};

export function classColor(className?: string): string {
  const key = (className || "person").toLowerCase();
  return CLASS_COLOR_MAP[key]?.base || "#11C5E8";
}

export function classSoftBg(className?: string): string {
  const key = (className || "person").toLowerCase();
  return CLASS_COLOR_MAP[key]?.softBg || "rgba(17, 197, 232, 0.14)";
}

/**
 * Deterministic object-class-anchored track color:
 * - Preserves clear class identity (Person=Cyan, Car=Mint, Bicycle=Amber, Motorcycle=Violet)
 * - Shifts hue/lightness subtly per track_id so overlapping same-class objects stay visually distinct.
 */
export function trackColor(trackId: number, className?: string): string {
  const key = (className || "").toLowerCase();
  const baseHue = CLASS_HUE_BASE[key];
  if (typeof baseHue === "number") {
    const hueJitter = ((trackId * 17) % 24) - 12; // +-12 deg around class color
    const light = 58 + ((trackId * 7) % 16);      // 58%..73% high-contrast luminance
    const hue = (baseHue + hueJitter + 360) % 360;
    return `hsl(${hue}, 88%, ${light}%)`;
  }
  const fallbackPalette = ["#11C5E8", "#38D9A9", "#8B6CFF", "#FFB84D", "#FF647C"];
  return fallbackPalette[Math.abs(trackId) % fallbackPalette.length];
}

export function trackDurationSec(track: TrackSummary): number {
  return Math.max(0, Number((track.last_seen_sec - track.first_seen_sec).toFixed(2)));
}

export function trackFrameSpan(track: TrackSummary): number {
  return Math.max(1, track.last_seen_frame - track.first_seen_frame + 1);
}

export interface FrameInterval {
  start: number;
  end: number;
}

/**
 * Group genuinely recorded trajectory observation frames into contiguous intervals.
 * Does not interpolate missed/unobserved gap frames.
 */
export function getObservedFrameIntervals(track: TrackSummary): FrameInterval[] {
  if (!track.trajectory || track.trajectory.length === 0) {
    return [];
  }
  const uniqueFrames = Array.from(
    new Set(
      track.trajectory
        .map((pt) => pt.frame)
        .filter((f) => Number.isFinite(f) && f >= 1)
    )
  ).sort((a, b) => a - b);

  if (uniqueFrames.length === 0) return [];

  const intervals: FrameInterval[] = [];
  let start = uniqueFrames[0];
  let prev = uniqueFrames[0];
  for (let i = 1; i < uniqueFrames.length; i += 1) {
    const f = uniqueFrames[i];
    if (f === prev + 1) {
      prev = f;
    } else {
      intervals.push({ start, end: prev });
      start = f;
      prev = f;
    }
  }
  intervals.push({ start, end: prev });
  return intervals;
}
