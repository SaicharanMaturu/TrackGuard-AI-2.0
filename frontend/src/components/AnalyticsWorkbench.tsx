import { useMemo, useState } from "react";
import {
  BENCHMARK_HARDWARE,
  FRCNN_HELDOUT_ROWS,
  YOLOX_DEV_ROWS,
} from "../data/benchmarks";
import { JobMetadata, NavSection, TrackSummary } from "../types";
import { trackDurationSec } from "../utils/trackUtils";
import {
  CategoryBreakdownChart,
  CategoryStat,
  TrackPresenceTimeline,
} from "./AnalyticsCharts";
import { AnalyticsIcon, VideoIcon } from "./Icons";

interface AnalyticsWorkbenchProps {
  meta: JobMetadata | null;
  jobId: string | null;
  filename: string | null;
  allTracks: TrackSummary[];
  filteredTracks: TrackSummary[];
  selectedTrackId: number | null;
  activeClassFilter: string;
  onSelectClassFilter: (cls: string) => void;
  onSelectTrack: (trackId: number) => void;
  onNavigate: (section: NavSection) => void;
}

type WorkbenchTab = "split" | "timeline" | "categories";
type ProtocolTab = "frcnn" | "yolox";
type FrcnnSeqFilter = "combined" | "seq04" | "seq11";
type YoloxSeqFilter = "combined" | "seq05" | "seq09" | "seq10";

function MetricBarChart({
  title,
  subtitle,
  items,
  unit = "",
  lowerIsBetter = false,
}: {
  title: string;
  subtitle: string;
  items: { label: string; value: number; highlight?: boolean; color?: string }[];
  unit?: string;
  lowerIsBetter?: boolean;
}) {
  const maxVal = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="chart-box">
      <div className="panel-subhead" style={{ marginBottom: 10 }}>
        <div>
          <h3>{title}</h3>
          <p className="card-subtitle" style={{ marginTop: 2 }}>
            {subtitle}
          </p>
        </div>
        <span className="badge">{lowerIsBetter ? "Lower is better" : "Higher is better"}</span>
      </div>

      <svg
        viewBox={`0 0 460 ${items.length * 42 + 12}`}
        width="100%"
        role="img"
        aria-label={title}
        style={{ display: "block" }}
      >
        {items.map((item, idx) => {
          const y = idx * 42 + 6;
          const barMaxW = 240;
          const barW = Math.max(8, (item.value / maxVal) * barMaxW);
          const fill =
            item.color || (item.highlight ? "#11C5E8" : "#475569");

          return (
            <g key={item.label} transform={`translate(0, ${y})`}>
              <text
                x="0"
                y="14"
                fill={item.highlight ? "#F4F7FC" : "#AAB8CF"}
                fontSize="11.5"
                fontWeight={item.highlight ? 600 : 400}
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {item.label}
              </text>
              <rect
                x="156"
                y="4"
                width={barMaxW}
                height="11"
                rx="3"
                fill="#080F20"
                stroke="rgba(170,184,207,0.16)"
                strokeWidth="0.8"
              />
              <rect
                x="156"
                y="4"
                width={barW}
                height="11"
                rx="3"
                fill={fill}
              />
              <text
                x="456"
                y="14"
                textAnchor="end"
                fill={item.highlight ? "#11C5E8" : "#F4F7FC"}
                fontSize="11.5"
                fontWeight={600}
                fontFamily="ui-monospace, Consolas, monospace"
              >
                {item.value}
                {unit}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function AnalyticsWorkbench({
  meta,
  jobId,
  filename,
  allTracks,
  filteredTracks,
  selectedTrackId,
  activeClassFilter,
  onSelectClassFilter,
  onSelectTrack,
  onNavigate,
}: AnalyticsWorkbenchProps) {
  const [tab, setTab] = useState<WorkbenchTab>("split");
  const [protocol, setProtocol] = useState<ProtocolTab>("frcnn");
  const [frcnnSeq, setFrcnnSeq] = useState<FrcnnSeqFilter>("combined");
  const [yoloxSeq, setYoloxSeq] = useState<YoloxSeqFilter>("combined");

  const categories: CategoryStat[] = useMemo(() => {
    const map = new Map<string, { count: number; totalHits: number }>();
    for (const trk of allTracks) {
      const name = trk.class_name || "target";
      const prev = map.get(name) || { count: 0, totalHits: 0 };
      map.set(name, {
        count: prev.count + 1,
        totalHits: prev.totalHits + trk.total_hits,
      });
    }
    const total = Math.max(allTracks.length, 1);
    return Array.from(map.entries())
      .map(([name, val]) => ({
        name,
        count: val.count,
        totalHits: val.totalHits,
        pct: (val.count / total) * 100,
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [allTracks]);

  const avgSpanSec = useMemo(() => {
    if (allTracks.length === 0) return 0;
    const sum = allTracks.reduce((acc, t) => acc + trackDurationSec(t), 0);
    return Number((sum / allTracks.length).toFixed(2));
  }, [allTracks]);

  const avgHitsPerTrack = useMemo(() => {
    if (allTracks.length === 0) return 0;
    const sum = allTracks.reduce((acc, t) => acc + t.total_hits, 0);
    return Number((sum / allTracks.length).toFixed(1));
  }, [allTracks]);

  const hasLowConfStats =
    meta &&
    (typeof meta.low_conf_matched === "number" ||
      typeof meta.low_conf_rejected === "number");

  const cmcCompensatedFrames = meta
    ? Math.max(0, meta.total_frames - meta.cmc_fallbacks)
    : 0;

  return (
    <div className="section-stack">
      {/* LAYER 1: Live Session Telemetry */}
      {meta ? (
        <>
          <div className="card-header-row" style={{ marginBottom: -8 }}>
            <div>
              <div className="section-kicker">01 / Live Session Telemetry</div>
              <h2 className="card-title" style={{ fontSize: "1.0625rem" }}>
                Live Video Run Telemetry
              </h2>
              <p className="card-subtitle">
                Session Job <span className="mono">{jobId}</span>
                {filename ? ` (${filename})` : ""} ·{" "}
                {meta.cmc_enabled ? "CMC Enabled" : "CMC Disabled"}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("identities")}
            >
              <span>Inspect Identities ({allTracks.length})</span>
            </button>
          </div>

          <div className="vision-kpi-grid tabular-nums">
            <div className="stat-card accent-cyan">
              <div className="stat-label">Confirmed Identities</div>
              <div className="stat-value">{meta.total_tracks}</div>
              <div className="stat-sub">
                {categories.length}{" "}
                {categories.length === 1 ? "category" : "categories"} detected
              </div>
            </div>

            <div className="stat-card accent-mint">
              <div className="stat-label">CPU Throughput</div>
              <div className="stat-value">{meta.processing_fps} FPS</div>
              <div className="stat-sub">Completed in {meta.processing_time_sec}s</div>
            </div>

            <div className="stat-card accent-violet">
              <div className="stat-label">Processed Frames</div>
              <div className="stat-value">{meta.total_frames}</div>
              <div className="stat-sub">
                {meta.duration_sec}s @ {meta.fps} FPS
              </div>
            </div>

            <div className="stat-card accent-amber">
              <div className="stat-label">Average Track Span</div>
              <div className="stat-value">{avgSpanSec.toFixed(2)}s</div>
              <div className="stat-sub">{avgHitsPerTrack} observed hits / ID</div>
            </div>

            <div className="stat-card accent-cyan">
              <div className="stat-label">CMC Stabilization</div>
              <div className="stat-value">
                {meta.cmc_enabled ? "Enabled" : "Disabled"}
              </div>
              <div className="stat-sub">
                {meta.cmc_enabled
                  ? `${cmcCompensatedFrames}/${meta.total_frames} compensated · ${meta.cmc_fallbacks} fallbacks`
                  : "No camera motion warp"}
              </div>
            </div>

            {hasLowConfStats && (
              <div className="stat-card accent-mint">
                <div className="stat-label">Low-Conf Recovery (P1)</div>
                <div className="stat-value">{meta.low_conf_matched ?? 0}</div>
                <div className="stat-sub">
                  {meta.low_conf_rejected ?? 0} low-conf boxes filtered
                </div>
              </div>
            )}
          </div>

          <section className="card">
            <div className="card-header-row">
              <div>
                <h3 className="card-title">
                  Session Class Distribution &amp; Presence Timeline
                </h3>
                <p className="card-subtitle">
                  Observed trajectory segments vs unobserved gaps ({filteredTracks.length} of{" "}
                  {allTracks.length} IDs shown).
                </p>
              </div>

              <div className="segmented-toggle" role="tablist" aria-label="Analytics layout view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "split"}
                  className={`seg-btn ${tab === "split" ? "active" : ""}`}
                  onClick={() => setTab("split")}
                >
                  Split View
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "timeline"}
                  className={`seg-btn ${tab === "timeline" ? "active" : ""}`}
                  onClick={() => setTab("timeline")}
                >
                  Timeline
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "categories"}
                  className={`seg-btn ${tab === "categories" ? "active" : ""}`}
                  onClick={() => setTab("categories")}
                >
                  Categories ({categories.length})
                </button>
              </div>
            </div>

            <div className={`analytics-panels ${tab === "split" ? "is-split" : "is-single"}`}>
              {(tab === "split" || tab === "categories") && (
                <div className="surface-elevated">
                  <div className="panel-subhead">
                    <h3>Object Category Breakdown</h3>
                    {activeClassFilter !== "all" && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onSelectClassFilter("all")}
                      >
                        Clear &quot;{activeClassFilter}&quot;
                      </button>
                    )}
                  </div>
                  <CategoryBreakdownChart
                    categories={categories}
                    activeClassFilter={activeClassFilter}
                    onSelectCategory={onSelectClassFilter}
                  />
                </div>
              )}

              {(tab === "split" || tab === "timeline") && (
                <div className="surface-elevated">
                  <div className="panel-subhead">
                    <h3>Multi-Track Presence Timeline</h3>
                    <span className="badge tabular-nums">
                      {filteredTracks.length} {filteredTracks.length === 1 ? "row" : "rows"}
                    </span>
                  </div>
                  <TrackPresenceTimeline
                    tracks={filteredTracks}
                    totalFrames={meta.total_frames}
                    selectedTrackId={selectedTrackId}
                    onSelectTrack={(id) => {
                      onSelectTrack(id);
                    }}
                  />
                </div>
              )}
            </div>
          </section>
        </>
      ) : (
        <section className="card">
          <div className="card-header-row" style={{ marginBottom: 8 }}>
            <div className="file-row">
              <AnalyticsIcon size={17} className="text-secondary" />
              <h2 className="card-title">Live Video Session Telemetry</h2>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onNavigate("studio")}
            >
              <VideoIcon size={13} />
              <span>Run Video in Tracking Studio</span>
            </button>
          </div>
          <p className="card-subtitle">
            Complete a video job in Tracking Studio to populate per-run CPU throughput, CMC fallbacks, P1 low-confidence matches, class distribution, and track presence timelines. Verified MOT17 benchmark evaluations are available below.
          </p>
        </section>
      )}

      {/* LAYER 2: Verified Benchmark Evaluations (Strictly Separated Datasets) */}
      <section className="card">
        <div className="card-header-row">
          <div>
            <div className="section-kicker">02 / TrackEval Ground Truth</div>
            <h2 className="card-title" style={{ fontSize: "1.0625rem" }}>
              Verified MOT17 Benchmark Evaluations
            </h2>
            <p className="card-subtitle">
              TrackEval ground-truth metrics ({BENCHMARK_HARDWARE.os} · {BENCHMARK_HARDWARE.cpu}). Protocols below are never mixed.
            </p>
          </div>

          <div className="segmented-toggle" role="tablist" aria-label="Evaluation Protocol">
            <button
              type="button"
              role="tab"
              aria-selected={protocol === "frcnn"}
              className={`seg-btn ${protocol === "frcnn" ? "active" : ""}`}
              onClick={() => setProtocol("frcnn")}
            >
              MOT17-FRCNN Held-Out (04+11)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={protocol === "yolox"}
              className={`seg-btn ${protocol === "yolox" ? "active" : ""}`}
              onClick={() => setProtocol("yolox")}
            >
              YOLOX-Nano Dev (05+09+10)
            </button>
          </div>
        </div>

        {protocol === "frcnn" ? (
          <>
            <div className="protocol-disclosure">
              <strong>Protocol Boundary (FRCNN Detections &gt;= 0.50):</strong>{" "}
              Tracks public <code>MOT17-04-FRCNN</code> (still street camera) and{" "}
              <code>MOT17-11-FRCNN</code> (forward-moving handheld camera). Multi-round validation across 1.0 Baseline, 1.0 +CMC, 2.0 <code>v2()</code>, and 2.0 <code>v2_candidate() A6=0.65</code>. Note: uploaded-video preset <code>v2_video()</code> has not been evaluated on FRCNN 04/11.
            </div>

            <div className="file-row" style={{ marginBottom: 14 }}>
              <div className="segmented-toggle" role="group" aria-label="FRCNN Sequence Scope">
                <button
                  type="button"
                  className={`seg-btn ${frcnnSeq === "combined" ? "active" : ""}`}
                  onClick={() => setFrcnnSeq("combined")}
                >
                  Combined (04 + 11)
                </button>
                <button
                  type="button"
                  className={`seg-btn ${frcnnSeq === "seq04" ? "active" : ""}`}
                  onClick={() => setFrcnnSeq("seq04")}
                >
                  MOT17-04 (Still)
                </button>
                <button
                  type="button"
                  className={`seg-btn ${frcnnSeq === "seq11" ? "active" : ""}`}
                  onClick={() => setFrcnnSeq("seq11")}
                >
                  MOT17-11 (Moving)
                </button>
              </div>
            </div>

            <div className="benchmark-grid" style={{ marginBottom: 16 }}>
              <MetricBarChart
                title="HOTA Comparison (Higher Order Tracking Accuracy)"
                subtitle={
                  frcnnSeq === "combined"
                    ? "Combined MOT17-04 + MOT17-11 FRCNN"
                    : frcnnSeq === "seq04"
                      ? "MOT17-04-FRCNN (Still Elevated Camera)"
                      : "MOT17-11-FRCNN (Moving Corridor Camera)"
                }
                items={FRCNN_HELDOUT_ROWS.map((r) => ({
                  label: r.label,
                  value: r[frcnnSeq].hota,
                  highlight: r.role === "candidate",
                  color:
                    r.role === "candidate"
                      ? "#11C5E8"
                      : r.id === "v2_baseline"
                        ? "#8B6CFF"
                        : "#475569",
                }))}
              />

              <MetricBarChart
                title="Identity Switches (IDSW)"
                subtitle="Active identity transfers before track deletion"
                lowerIsBetter
                items={FRCNN_HELDOUT_ROWS.map((r) => ({
                  label: r.label,
                  value: r[frcnnSeq].idsw,
                  highlight: r.role === "candidate",
                  color:
                    r.role === "candidate"
                      ? "#38D9A9"
                      : r.id === "v2_baseline"
                        ? "#11C5E8"
                        : "#FFB84D",
                }))}
              />
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Configuration</th>
                    <th>Preset</th>
                    <th className="num">HOTA</th>
                    <th className="num">IDF1</th>
                    <th className="num">MOTA</th>
                    <th className="num">IDSW</th>
                    <th className="num">Frag</th>
                    <th className="num">04 / 11 FPS</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {FRCNN_HELDOUT_ROWS.map((row) => {
                    const metrics = row[frcnnSeq];
                    return (
                      <tr key={row.id} style={{ cursor: "default" }}>
                        <td>
                          <div className="file-row">
                            <strong>{row.label}</strong>
                            {row.role === "candidate" && (
                              <span className="badge badge-cyan">Best FRCNN</span>
                            )}
                          </div>
                        </td>
                        <td className="mono text-secondary">{row.preset}</td>
                        <td className="mono" style={{ fontWeight: 600 }}>
                          {metrics.hota.toFixed(2)}
                        </td>
                        <td className="mono">{metrics.idf1.toFixed(2)}</td>
                        <td className="mono">{metrics.mota.toFixed(2)}</td>
                        <td className="mono">{metrics.idsw}</td>
                        <td className="mono">{metrics.frag ?? "—"}</td>
                        <td className="mono text-secondary">
                          {row.combined.fps04.toFixed(1)} / {row.combined.fps11.toFixed(1)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="protocol-disclosure">
              <strong>Protocol Boundary (Application YOLOX-Nano ONNX, conf=0.20):</strong>{" "}
              Evaluated on MOT17-dev (<code>05 + 09 + 10</code>) using exact cached YOLOX-Nano boxes. Never compare these values directly against FRCNN detector numbers. Candidate E (<code>v2_video()</code>) achieved highest HOTA (32.99) and IDF1 (42.65) and is the promoted web app default; Variant B remains fallback with lowest IDSW (140).
            </div>

            <div className="file-row" style={{ marginBottom: 14 }}>
              <div className="segmented-toggle" role="group" aria-label="YOLOX Dev Sequence Scope">
                <button
                  type="button"
                  className={`seg-btn ${yoloxSeq === "combined" ? "active" : ""}`}
                  onClick={() => setYoloxSeq("combined")}
                >
                  Combined (05 + 09 + 10)
                </button>
                <button
                  type="button"
                  className={`seg-btn ${yoloxSeq === "seq05" ? "active" : ""}`}
                  onClick={() => setYoloxSeq("seq05")}
                >
                  MOT17-05 (Moving)
                </button>
                <button
                  type="button"
                  className={`seg-btn ${yoloxSeq === "seq09" ? "active" : ""}`}
                  onClick={() => setYoloxSeq("seq09")}
                >
                  MOT17-09 (Street)
                </button>
                <button
                  type="button"
                  className={`seg-btn ${yoloxSeq === "seq10" ? "active" : ""}`}
                  onClick={() => setYoloxSeq("seq10")}
                >
                  MOT17-10 (Night)
                </button>
              </div>
            </div>

            <div className="benchmark-grid" style={{ marginBottom: 16 }}>
              <MetricBarChart
                title="YOLOX-Nano Dev HOTA Ablation"
                subtitle="Higher Order Tracking Accuracy (conf >= 0.20)"
                items={YOLOX_DEV_ROWS.map((r) => ({
                  label: r.label.split(" — ")[0],
                  value: r[yoloxSeq].hota,
                  highlight: r.status === "promoted",
                  color:
                    r.status === "promoted"
                      ? "#11C5E8"
                      : r.status === "fallback"
                        ? "#38D9A9"
                        : r.status === "rejected"
                          ? "#FF647C"
                          : "#8B6CFF",
                }))}
              />

              <MetricBarChart
                title="YOLOX-Nano Dev IDF1 & Continuity"
                subtitle="Identity F1 Score across ablations"
                items={YOLOX_DEV_ROWS.map((r) => ({
                  label: r.label.split(" — ")[0],
                  value: r[yoloxSeq].idf1,
                  highlight: r.status === "promoted",
                  color:
                    r.status === "promoted"
                      ? "#11C5E8"
                      : r.status === "fallback"
                        ? "#38D9A9"
                        : r.status === "rejected"
                          ? "#FF647C"
                          : "#8B6CFF",
                }))}
              />
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Ablation Variant</th>
                    <th>Status</th>
                    <th>HOTA</th>
                    <th>IDF1</th>
                    <th>MOTA</th>
                    <th>IDSW</th>
                    <th>Frag</th>
                    <th>Trk / E2E FPS</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {YOLOX_DEV_ROWS.map((row) => {
                    const m = row[yoloxSeq];
                    return (
                      <tr key={row.id} style={{ cursor: "default" }}>
                        <td>
                          <strong>{row.label}</strong>
                          <div className="mono text-muted" style={{ fontSize: "0.72rem" }}>
                            {row.preset}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              row.status === "promoted"
                                ? "badge-cyan"
                                : row.status === "rejected"
                                  ? "badge-coral"
                                  : row.status === "fallback"
                                    ? "badge-mint"
                                    : "badge-violet"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="mono" style={{ fontWeight: 600 }}>
                          {m.hota.toFixed(2)}
                        </td>
                        <td className="mono">{m.idf1.toFixed(2)}</td>
                        <td className="mono">{m.mota.toFixed(2)}</td>
                        <td className="mono">{m.idsw}</td>
                        <td className="mono">{row.combined.frag}</td>
                        <td className="mono text-secondary">
                          {row.combined.trackerFps} / {row.combined.e2eFps}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
