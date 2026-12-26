/**
 * Verified read-only benchmark evaluation metrics directly sourced from:
 * - results/test_comparison.json
 * - results/v2/heldout_1_0_vs_2_0/heldout_1_0_vs_2_0.json
 * - results/v2/final_candidate_heldout_validation.json
 * - results/v2/phase5c_low_conf_nsa/phase5c_comparison.json
 *
 * Protocols are strictly separated: FRCNN detections (>= 0.50) vs YOLOX-Nano ONNX (conf >= 0.20).
 */

export interface FrcnnRow {
  id: string;
  label: string;
  preset: string;
  role: "baseline" | "reference" | "candidate";
  combined: {
    hota: number;
    idf1: number;
    mota: number;
    idsw: number;
    frag?: number;
    fp?: number;
    fn?: number;
    fps04: number;
    fps11: number;
  };
  seq04: {
    hota: number;
    idf1: number;
    mota: number;
    idsw: number;
    frag?: number;
  };
  seq11: {
    hota: number;
    idf1: number;
    mota: number;
    idsw: number;
    frag?: number;
  };
  note: string;
}

export interface YoloxDevRow {
  id: string;
  label: string;
  preset: string;
  status: "baseline" | "fallback" | "rejected" | "ablation" | "promoted";
  combined: {
    hota: number;
    detA: number;
    assA: number;
    idf1: number;
    mota: number;
    idsw: number;
    frag: number;
    fp: number;
    fn: number;
    trackerFps: number;
    e2eFps: number;
  };
  seq05: { hota: number; idf1: number; mota: number; idsw: number };
  seq09: { hota: number; idf1: number; mota: number; idsw: number };
  seq10: { hota: number; idf1: number; mota: number; idsw: number };
  note: string;
}

export const BENCHMARK_HARDWARE = {
  os: "Windows 11",
  cpu: "Intel64 Family 6 Model 154 Stepping 3 (16 CPUs)",
  python: "3.12.5",
  evaluator: "TrackEval (MOT17Labels Ground Truth)",
};

export const FRCNN_HELDOUT_ROWS: FrcnnRow[] = [
  {
    id: "v1_baseline",
    label: "TrackGuard 1.0 (No CMC)",
    preset: "TrackerConfig()",
    role: "baseline",
    combined: {
      hota: 46.36,
      idf1: 51.66,
      mota: 54.09,
      idsw: 142,
      fps04: 87.7,
      fps11: 332.28,
    },
    seq04: { hota: 47.63, idf1: 53.66, mota: 53.71, idsw: 68 },
    seq11: { hota: 39.38, idf1: 41.91, mota: 56.02, idsw: 74 },
    note: "Pure geometric Kalman + IoU baseline (test_comparison.json).",
  },
  {
    id: "v1_cmc",
    label: "TrackGuard 1.0 (+CMC)",
    preset: "TrackerConfig(cmc=True)",
    role: "reference",
    combined: {
      hota: 46.54,
      idf1: 51.56,
      mota: 54.08,
      idsw: 142,
      frag: 181,
      fp: 159,
      fn: 25868,
      fps04: 49.37,
      fps11: 80.91,
    },
    seq04: { hota: 47.63, idf1: 53.66, mota: 53.71, idsw: 68, frag: 111 },
    seq11: { hota: 40.6, idf1: 41.36, mota: 55.98, idsw: 74, frag: 70 },
    note: "CMC gained +1.22 HOTA on moving MOT17-11; static deadband preserved MOT17-04 parity.",
  },
  {
    id: "v2_baseline",
    label: "TrackGuard 2.0 (v2)",
    preset: "TrackerConfig.v2()",
    role: "reference",
    combined: {
      hota: 50.92,
      idf1: 56.87,
      mota: 54.31,
      idsw: 80,
      frag: 167,
      fp: 129,
      fn: 25832,
      fps04: 29.91,
      fps11: 60.03,
    },
    seq04: { hota: 51.91, idf1: 58.49, mota: 53.86, idsw: 32, frag: 104 },
    seq11: { hota: 45.59, idf1: 48.95, mota: 56.55, idsw: 48, frag: 63 },
    note: "Fast CMC + 4.0s retention + size freezing + Stage-1b HSV recovery (-43.7% IDSW vs 1.0).",
  },
  {
    id: "v2_a6",
    label: "TrackGuard 2.0 + A6 (0.65)",
    preset: "TrackerConfig.v2_candidate()",
    role: "candidate",
    combined: {
      hota: 53.02,
      idf1: 60.11,
      mota: 54.37,
      idsw: 60,
      frag: 168,
      fp: 121,
      fn: 25824,
      fps04: 22.71,
      fps11: 75.69,
    },
    seq04: { hota: 53.02, idf1: 60.65, mota: 53.87, idsw: 29, frag: 105 },
    seq11: { hota: 52.93, idf1: 57.52, mota: 56.91, idsw: 31, frag: 63 },
    note: "Stage-1a HSV crossing veto cuts MOT17-11 IDSW 48 -> 31 and raises HOTA +7.34.",
  },
];

export const YOLOX_DEV_ROWS: YoloxDevRow[] = [
  {
    id: "A_v2_video_baseline",
    label: "Variant A — Video Baseline (P1+P4)",
    preset: "TrackerConfig.v2_video_baseline()",
    status: "baseline",
    combined: {
      hota: 30.34,
      detA: 29.19,
      assA: 31.71,
      idf1: 38.2,
      mota: 33.88,
      idsw: 175,
      frag: 348,
      fp: 1039,
      fn: 15369,
      trackerFps: 31.86,
      e2eFps: 11.21,
    },
    seq05: { hota: 33.32, idf1: 42.76, mota: 44.07, idsw: 83 },
    seq09: { hota: 39.72, idf1: 49.49, mota: 51.76, idsw: 57 },
    seq10: { hota: 22.86, idf1: 29.02, mota: 20.98, idsw: 35 },
    note: "Pre-Phase 5F uploaded-video baseline (P1 guarded low-conf + P4 duplicate suppression).",
  },
  {
    id: "C_v2_video_nsa",
    label: "Variant C — Unrestricted NSA Only",
    preset: "v2_video_baseline + unrestricted NSA",
    status: "rejected",
    combined: {
      hota: 30.84,
      detA: 29.46,
      assA: 32.52,
      idf1: 38.59,
      mota: 33.96,
      idsw: 187,
      frag: 359,
      fp: 1028,
      fn: 15349,
      trackerFps: 29.49,
      e2eFps: 10.9,
    },
    seq05: { hota: 33.09, idf1: 43.0, mota: 43.69, idsw: 100 },
    seq09: { hota: 40.37, idf1: 50.36, mota: 52.17, idsw: 59 },
    seq10: { hota: 23.94, idf1: 29.26, mota: 21.16, idsw: 28 },
    note: "Rejected: increased IDSW (175 -> 187) and hurt MOT17-05 MOTA when applied above 0.50.",
  },
  {
    id: "B_v2_video_a6",
    label: "Variant B — A6 Only Fallback",
    preset: "TrackerConfig.v2_video_a6()",
    status: "fallback",
    combined: {
      hota: 31.96,
      detA: 29.56,
      assA: 34.73,
      idf1: 41.49,
      mota: 34.25,
      idsw: 140,
      frag: 330,
      fp: 1025,
      fn: 15327,
      trackerFps: 29.41,
      e2eFps: 10.89,
    },
    seq05: { hota: 34.39, idf1: 44.4, mota: 44.18, idsw: 71 },
    seq09: { hota: 40.9, idf1: 54.08, mota: 52.53, idsw: 47 },
    seq10: { hota: 25.35, idf1: 32.78, mota: 21.31, idsw: 22 },
    note: "Preserved fallback configuration with lowest ID switches (140) and fragmentations (330).",
  },
  {
    id: "D_v2_video_a6_nsa",
    label: "Variant D — A6 + Unrestricted NSA",
    preset: "v2_video_a6 + unrestricted NSA",
    status: "ablation",
    combined: {
      hota: 32.95,
      detA: 29.58,
      assA: 36.91,
      idf1: 42.25,
      mota: 34.3,
      idsw: 150,
      frag: 340,
      fp: 1013,
      fn: 15314,
      trackerFps: 28.78,
      e2eFps: 10.8,
    },
    seq05: { hota: 35.23, idf1: 45.14, mota: 43.88, idsw: 81 },
    seq09: { hota: 40.87, idf1: 53.87, mota: 52.86, idsw: 48 },
    seq10: { hota: 27.2, idf1: 34.05, mota: 21.45, idsw: 21 },
    note: "Improved HOTA/AssA, though unrestricted NSA caused slightly higher IDSW than Candidate E.",
  },
  {
    id: "E_v2_video_a6_low_nsa",
    label: "Candidate E — A6 + Low-Conf NSA (< 0.50)",
    preset: "TrackerConfig.v2_video()",
    status: "promoted",
    combined: {
      hota: 32.99,
      detA: 29.67,
      assA: 36.87,
      idf1: 42.65,
      mota: 34.33,
      idsw: 144,
      frag: 347,
      fp: 1016,
      fn: 15310,
      trackerFps: 29.1,
      e2eFps: 10.84,
    },
    seq05: { hota: 35.28, idf1: 46.14, mota: 44.11, idsw: 74 },
    seq09: { hota: 40.95, idf1: 54.26, mota: 52.79, idsw: 49 },
    seq10: { hota: 27.2, idf1: 34.04, mota: 21.41, idsw: 21 },
    note: "Promoted production default for uploaded videos: best HOTA (32.99), IDF1 (42.65), and MOTA (34.33).",
  },
];
