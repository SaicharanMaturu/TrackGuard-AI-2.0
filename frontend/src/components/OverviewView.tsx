import {
  HealthConnectionState,
  HealthResponse,
  NavSection,
  RecentSessionRecord,
  SampleInfo,
  TrackJobResponse,
} from "../types";
import { FleetClassStrip, HeroCockpitRadarStage } from "./AutomotiveVisuals";
import {
  AnalyticsIcon,
  ArchitectureIcon,
  ChevronRightIcon,
  FilmIcon,
  IdentityIcon,
  PlayIcon,
  RadarIcon,
  RefreshIcon,
  ShieldCheckIcon,
  VideoIcon,
} from "./Icons";

interface OverviewViewProps {
  health: HealthResponse | null;
  healthState: HealthConnectionState;
  healthError: string | null;
  samples: SampleInfo[];
  recentSessions: RecentSessionRecord[];
  activeJob: TrackJobResponse | null;
  loadingSessionId: string | null;
  sessionLoadError: string | null;
  onRefreshHealth: () => void;
  onNavigate: (section: NavSection) => void;
  onRunSample: (sampleName: string) => void;
  onLoadRecentJob: (jobId: string) => void;
}

export function OverviewView({
  health,
  healthState,
  healthError,
  samples,
  recentSessions,
  activeJob,
  loadingSessionId,
  sessionLoadError,
  onRefreshHealth,
  onNavigate,
  onRunSample,
  onLoadRecentJob,
}: OverviewViewProps) {
  const defaultSample = samples[0] ?? null;

  return (
    <div className="section-stack">
      {/* 58 / 42 Automotive Vision Command Hero */}
      <section className="overview-hero optical-frame">
        <div className="overview-hero-copy">
          <div className="overview-eyebrow">
            <RadarIcon size={13} />
            <span>TRACKGUARD AI 2.0 · RSKD LABS CV-2</span>
          </div>
          <h1>
            <span className="hero-gradient-word">TRACKGUARD AI 2.0</span>
          </h1>
          <div className="overview-hero-subtitle">
            Moving-Camera Multi-Object Tracking Intelligence
          </div>
          <p className="overview-hero-desc">
            An intelligent computer vision platform for detecting, tracking, and analyzing
            multiple objects across moving-camera video streams—combining optical-flow Camera
            Motion Compensation, 8-D Kalman NSA filtering, and 72-D HSV appearance recovery on CPU.
          </p>

          <div className="overview-hero-actions" style={{ marginBottom: 18 }}>
            <button
              type="button"
              className="btn btn-lg"
              onClick={() => onNavigate("studio")}
            >
              <VideoIcon size={15} />
              <span>Open Tracking Studio</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate("analytics")}
            >
              <AnalyticsIcon size={15} />
              <span>Explore Analytics</span>
            </button>
          </div>

          <FleetClassStrip />
        </div>

        <HeroCockpitRadarStage />
      </section>

      {/* System Status Panels */}
      <div className="vision-kpi-grid tabular-nums">
        <div className="stat-card accent-mint">
          <div className="stat-label">Backend Readiness</div>
          <div className="stat-value">
            {healthState === "connected"
              ? "API READY"
              : healthState === "connecting"
                ? "CONNECTING"
                : "OFFLINE"}
          </div>
          <div className="stat-sub">
            {healthState === "connected"
              ? `GET /health verified · status=${health?.status}`
              : healthError || "Polling /health endpoint"}
          </div>
        </div>

        <div className="stat-card accent-cyan">
          <div className="stat-label">Backend Version</div>
          <div className="stat-value">v{health?.version ?? "2.0.0"}</div>
          <div className="stat-sub">
            {health?.detector ?? "yolox_nano_onnx"} · {health?.detector_backend ?? "onnxruntime"}
          </div>
        </div>

        <div className="stat-card accent-electric">
          <div className="stat-label">Active Tracking Engine</div>
          <div className="stat-value">{health?.tracker ?? "TrackGuardTracker"}</div>
          <div className="stat-sub">8-D Joseph Kalman · Fast 4-DOF CMC</div>
        </div>

        <div className="stat-card accent-violet">
          <div className="stat-label">Production Preset</div>
          <div className="stat-value">Candidate E</div>
          <div className="stat-sub">A6 (0.65) + NSA (&lt;0.50) + P1/P4</div>
        </div>
      </div>

      {/* Strictly Separated Benchmark Performance Highlights */}
      <div className="protocol-highlights-grid">
        <section className="protocol-highlight-card">
          <div className="card-header-row" style={{ marginBottom: 6 }}>
            <div>
              <div className="section-kicker">01 / Public Detector Held-Out</div>
              <h3 className="card-title">MOT17-FRCNN Held-Out Results (04 + 11)</h3>
            </div>
            <span className="badge badge-cyan">v2_candidate() · A6=0.65</span>
          </div>
          <p className="card-subtitle">
            Evaluated on unseen stationary (MOT17-04) and forward-moving corridor (MOT17-11) streams at conf &gt;= 0.50.
          </p>
          <div className="protocol-mini-metrics tabular-nums">
            <div className="mini-metric-cell">
              <span className="mini-metric-k">HOTA</span>
              <span className="mini-metric-v" style={{ color: "var(--cyan)" }}>53.02</span>
            </div>
            <div className="mini-metric-cell">
              <span className="mini-metric-k">IDF1</span>
              <span className="mini-metric-v">60.11</span>
            </div>
            <div className="mini-metric-cell">
              <span className="mini-metric-k">MOTA</span>
              <span className="mini-metric-v">54.37</span>
            </div>
            <div className="mini-metric-cell">
              <span className="mini-metric-k">ID Switches</span>
              <span className="mini-metric-v" style={{ color: "var(--mint)" }}>60</span>
            </div>
          </div>
        </section>

        <section className="protocol-highlight-card">
          <div className="card-header-row" style={{ marginBottom: 6 }}>
            <div>
              <div className="section-kicker">02 / App Detector Dev Ablation</div>
              <h3 className="card-title">YOLOX-Nano Development Results (05 / 09 / 10)</h3>
            </div>
            <span className="badge badge-violet">Candidate E · v2_video()</span>
          </div>
          <p className="card-subtitle">
            Evaluated strictly on separate development streams using cached CPU YOLOX-Nano boxes (conf &gt;= 0.20).
          </p>
          <div className="protocol-mini-metrics tabular-nums">
            <div className="mini-metric-cell">
              <span className="mini-metric-k">HOTA</span>
              <span className="mini-metric-v" style={{ color: "var(--violet)" }}>32.99</span>
            </div>
            <div className="mini-metric-cell">
              <span className="mini-metric-k">IDF1</span>
              <span className="mini-metric-v">42.65</span>
            </div>
            <div className="mini-metric-cell">
              <span className="mini-metric-k">MOTA</span>
              <span className="mini-metric-v">34.33</span>
            </div>
            <div className="mini-metric-cell">
              <span className="mini-metric-k">ID Switches</span>
              <span className="mini-metric-v" style={{ color: "var(--amber)" }}>144</span>
            </div>
          </div>
        </section>
      </div>

      {/* Live Sessions + Runtime Envelope */}
      <div className="overview-two-col">
        <section className="card">
          <div className="card-header-row">
            <div>
              <div className="section-kicker">03 / Session Telemetry</div>
              <h3 className="card-title">Recent Tracking Sessions</h3>
              <p className="card-subtitle">
                Jobs executed on this endpoint. Re-open any retained session directly in Tracking Studio.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onRefreshHealth}
              title="Refresh API status"
            >
              <RefreshIcon size={13} />
              <span>Sync /health</span>
            </button>
          </div>

          {sessionLoadError && (
            <div className="alert warning" role="alert">
              <div className="alert-body">
                <strong>Session Reload Notice</strong>
                <p>{sessionLoadError}</p>
              </div>
            </div>
          )}

          {recentSessions.length === 0 ? (
            <div className="empty-box">
              <p style={{ margin: "0 0 14px" }}>
                No tracking jobs executed in this browser session yet.
              </p>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  defaultSample
                    ? onRunSample(defaultSample.name)
                    : onNavigate("studio")
                }
              >
                <PlayIcon size={12} />
                <span>
                  {defaultSample
                    ? `Run Sample (${defaultSample.name})`
                    : "Open Tracking Studio"}
                </span>
              </button>
            </div>
          ) : (
            <div className="session-list">
              {recentSessions.map((sess) => {
                const isCurrent = activeJob?.job_id === sess.job_id;
                const isLoading = loadingSessionId === sess.job_id;
                return (
                  <div key={sess.job_id} className="session-item">
                    <div className="session-item-meta">
                      <div className="file-row">
                        <span className="session-item-title mono">
                          {sess.filename}
                        </span>
                        <span
                          className={`badge ${
                            sess.status === "completed"
                              ? "badge-mint"
                              : sess.status === "failed"
                                ? "badge-error"
                                : "badge-amber"
                          }`}
                        >
                          {sess.status}
                        </span>
                        <span className="badge badge-violet">
                          {sess.mode === "cmc" ? "CMC On" : "No CMC"}
                        </span>
                        {isCurrent && <span className="badge badge-cyan">Active</span>}
                      </div>
                      <div className="session-item-sub mono tabular-nums">
                        {sess.job_id}
                        {typeof sess.total_tracks === "number"
                          ? ` · ${sess.total_tracks} IDs`
                          : ""}
                        {typeof sess.processing_fps === "number"
                          ? ` · ${sess.processing_fps} FPS`
                          : ""}
                        {typeof sess.duration_sec === "number"
                          ? ` · ${sess.duration_sec}s`
                          : ""}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={isLoading}
                      onClick={() => onLoadRecentJob(sess.job_id)}
                    >
                      <span>{isLoading ? "Loading..." : "Inspect"}</span>
                      <ChevronRightIcon size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header-row">
            <div>
              <div className="section-kicker">04 / Runtime Envelope</div>
              <h3 className="card-title">Active Specification &amp; Demo Clip</h3>
              <p className="card-subtitle">
                Live production constraints reported by FastAPI
              </p>
            </div>
            <span className="badge badge-mint">
              <ShieldCheckIcon size={12} />
              <span>CPU Verified</span>
            </span>
          </div>

          <div className="spec-list" style={{ marginBottom: 16 }}>
            <div className="spec-row">
              <span className="spec-key">Active Preset</span>
              <span className="spec-val">
                {health?.tracker_mode ?? "v2_video_cmc_appearance_p1_p4_a6_low_nsa"}
              </span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Detector Backbone</span>
              <span className="spec-val">YOLOX-Nano 416 &times; 416</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Confidence Threshold</span>
              <span className="spec-val">0.20 (Stage 1 &gt;= 0.50)</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Upload Envelope</span>
              <span className="spec-val">Max 20 seconds · Max 100 MB</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Lost-Track Retention</span>
              <span className="spec-val">4 seconds (max_lost_seconds = 4.0)</span>
            </div>
          </div>

          {defaultSample ? (
            <div className="surface-elevated">
              <div className="file-row" style={{ marginBottom: 6 }}>
                <FilmIcon size={14} />
                <strong className="mono" style={{ fontSize: "0.8125rem" }}>
                  {defaultSample.name}
                </strong>
              </div>
              <p className="card-subtitle" style={{ marginBottom: 12 }}>
                Bundled 8-second panning street sequence ready for one-click verification.
              </p>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onRunSample(defaultSample.name)}
              >
                <PlayIcon size={12} />
                <span>Run Sample (Candidate E + CMC)</span>
              </button>
            </div>
          ) : (
            <div className="empty-box" style={{ padding: 14 }}>
              Open Tracking Studio to upload a custom clip up to 20s.
            </div>
          )}
        </section>
      </div>

      {/* DYNAMIQ-Style 4-Card Quick Module Matrix */}
      <div className="quick-nav-grid">
        <button
          type="button"
          className="quick-nav-card"
          onClick={() => onNavigate("studio")}
        >
          <div>
            <div className="quick-nav-head">
              <span className="quick-nav-icon-badge">
                <VideoIcon size={17} />
              </span>
              <span className="quick-nav-idx">Studio · 01</span>
            </div>
            <h3>Tracking Studio</h3>
            <p>Upload clips, compare CMC ON vs OFF, stream Side-by-Side vision playback.</p>
          </div>
          <span className="quick-nav-cta">
            <span>Open Workspace</span>
            <ChevronRightIcon size={13} className="quick-nav-arrow" />
          </span>
        </button>

        <button
          type="button"
          className="quick-nav-card"
          onClick={() => onNavigate("analytics")}
        >
          <div>
            <div className="quick-nav-head">
              <span className="quick-nav-icon-badge">
                <AnalyticsIcon size={17} />
              </span>
              <span className="quick-nav-idx">Telemetry · 02</span>
            </div>
            <h3>Analytics &amp; Metrics</h3>
            <p>Live session throughput, presence timelines, FRCNN and YOLOX-Nano ablations.</p>
          </div>
          <span className="quick-nav-cta">
            <span>Inspect Metrics</span>
            <ChevronRightIcon size={13} className="quick-nav-arrow" />
          </span>
        </button>

        <button
          type="button"
          className="quick-nav-card"
          onClick={() => onNavigate("identities")}
        >
          <div>
            <div className="quick-nav-head">
              <span className="quick-nav-icon-badge">
                <IdentityIcon size={17} />
              </span>
              <span className="quick-nav-idx">Trajectories · 03</span>
            </div>
            <h3>Identity Explorer</h3>
            <p>Filter confirmed IDs, trace 2D image coordinates, export JSON &amp; CSV.</p>
          </div>
          <span className="quick-nav-cta">
            <span>Explore Identities</span>
            <ChevronRightIcon size={13} className="quick-nav-arrow" />
          </span>
        </button>

        <button
          type="button"
          className="quick-nav-card"
          onClick={() => onNavigate("architecture")}
        >
          <div>
            <div className="quick-nav-head">
              <span className="quick-nav-icon-badge">
                <ArchitectureIcon size={17} />
              </span>
              <span className="quick-nav-idx">Pipeline · 04</span>
            </div>
            <h3>System Architecture</h3>
            <p>Inspect the 7-stage tracker pipeline, 3-container Docker stack, and APIs.</p>
          </div>
          <span className="quick-nav-cta">
            <span>View Blueprint</span>
            <ChevronRightIcon size={13} className="quick-nav-arrow" />
          </span>
        </button>
      </div>
    </div>
  );
}
