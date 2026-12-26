import { HealthConnectionState, HealthResponse, TrackJobResponse } from "../types";
import {
  ArchitectureIcon,
  RadarIcon,
  RefreshIcon,
  ServerIcon,
  ShieldCheckIcon,
  SlidersIcon,
  WorkspaceIcon,
} from "./Icons";

interface ArchitectureViewProps {
  health: HealthResponse | null;
  healthError: string | null;
  healthState: HealthConnectionState;
  lastJob: TrackJobResponse | null;
  onRefreshHealth: () => void;
  onReturnToWorkspace: () => void;
}

const PIPELINE_STAGES = [
  {
    stage: "01",
    title: "Input Validation",
    detail:
      "Ingests MP4, WEBM, AVI, MOV, MKV, or M4V clips (up to 100 MB, 20s) via OpenCV frame decoding and stream validation.",
    badge: "POST /track",
  },
  {
    stage: "02",
    title: "YOLOX-Nano ONNX Detection",
    detail:
      "CPU ONNX inference across 8 COCO classes at conf >= 0.20 with per-class NMS. Detections >= 0.50 drive primary association.",
    badge: "conf >= 0.20",
  },
  {
    stage: "03",
    title: "Camera Motion Compensation",
    detail:
      "When mode=\"cmc\", background Shi-Tomasi features + Lucas-Kanade optical flow + 4-DOF RANSAC warp compensate global camera motion.",
    badge: "Fast CMC",
  },
  {
    stage: "04",
    title: "8D Kalman Filtering with NSA",
    detail:
      "Tracks [cx, cy, w, h, vx, vy, vw, vh], freezes size velocity on misses, and applies adaptive NSA covariance scaling below conf 0.50.",
    badge: "NSA < 0.50",
  },
  {
    stage: "05",
    title: "Composite Hungarian with A6 & P1",
    detail:
      "Class-gated cost (0.65 IoU + 0.25 dist + 0.10 scale), Stage-1a HSV crossing veto (A6 = 0.65), Stage-1b recovery, and P1 Stage-3b.",
    badge: "A6 = 0.65",
  },
  {
    stage: "06",
    title: "Track Lifecycle & P4 Suppression",
    detail:
      "2-hit confirmation, P4 overlapping duplicate track suppression (dup_iou 0.38), and 4.0s lost-track archive retention.",
    badge: "4.0s Lock",
  },
  {
    stage: "07",
    title: "Annotated MP4 & JSON Output",
    detail:
      "Draws per-ID bounding boxes and trajectories via FFmpeg libx264 alongside structured JSON served on GET /track/{job_id}.",
    badge: "MP4 + JSON",
  },
];

export function ArchitectureView({
  health,
  healthError,
  healthState,
  lastJob,
  onRefreshHealth,
  onReturnToWorkspace,
}: ArchitectureViewProps) {
  const lastMeta = lastJob?.metadata || null;

  return (
    <div className="section-stack">
      <section className="card">
        <div className="card-header-row">
          <div>
            <div className="section-kicker">01 / Seven-Stage Runtime Blueprint</div>
            <h2 className="card-title" style={{ fontSize: "1.0625rem" }}>
              End-to-End Container &amp; Tracker Architecture
            </h2>
            <p className="card-subtitle">
              Actual 3-container CPU topology (React frontend · Nginx gateway · FastAPI service) exposing{" "}
              <code>POST /track</code>, <code>GET /track/&#123;job_id&#125;</code>, and <code>GET /health</code>.
            </p>
          </div>
          <div className="file-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRefreshHealth}
            >
              <RefreshIcon size={14} />
              <span>Refresh /health</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={onReturnToWorkspace}
            >
              <WorkspaceIcon size={14} />
              <span>Tracking Studio</span>
            </button>
          </div>
        </div>

        {/* Futuristic Midnight Navy SVG Architecture Blueprint */}
        <div className="arch-svg-box" style={{ marginBottom: 18 }}>
          <svg
            viewBox="0 0 980 265"
            width="980"
            height="265"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="TrackGuard AI 2.0 Verified System Architecture Diagram"
            fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
          >
            <defs>
              <marker id="arr-cyan" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M0,1 L9,5 L0,9 z" fill="#11C5E8" />
              </marker>
              <marker id="arr-mint" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0,1 L9,5 L0,9 z" fill="#38D9A9" />
              </marker>
            </defs>

            <rect width="980" height="265" rx="8" fill="#060B18" />

            {/* Container 1: Frontend */}
            <rect x="14" y="18" width="166" height="96" rx="7" fill="#0D1729" stroke="rgba(17,197,232,0.32)" strokeWidth="1.2" />
            <text x="26" y="38" fill="#7285A5" fontSize="9.5" fontWeight="600" letterSpacing="0.8">CONTAINER 1 · :80</text>
            <text x="26" y="57" fill="#F4F7FC" fontSize="12.5" fontWeight="600">React 18 + TS SPA</text>
            <text x="26" y="75" fill="#AAB8CF" fontSize="10.5">Vision Studio &amp; Explorer</text>
            <text x="26" y="92" fill="#11C5E8" fontSize="10.5">500ms /track/&#123;id&#125; poll</text>

            <line x1="180" y1="66" x2="206" y2="66" stroke="#11C5E8" strokeWidth="1.4" markerEnd="url(#arr-cyan)" />

            {/* Container 2: Gateway */}
            <rect x="208" y="18" width="168" height="96" rx="7" fill="#0D1729" stroke="rgba(139,108,255,0.36)" strokeWidth="1.2" />
            <text x="220" y="38" fill="#7285A5" fontSize="9.5" fontWeight="600" letterSpacing="0.8">CONTAINER 2 · :8081</text>
            <text x="220" y="57" fill="#F4F7FC" fontSize="12.5" fontWeight="600">Nginx API Gateway</text>
            <text x="220" y="75" fill="#AAB8CF" fontSize="10.5">110M body limit</text>
            <text x="220" y="92" fill="#8B6CFF" fontSize="10.5">Routes API → :8000</text>

            <line x1="376" y1="66" x2="402" y2="66" stroke="#11C5E8" strokeWidth="1.4" markerEnd="url(#arr-cyan)" />

            {/* Container 3 Outer */}
            <rect x="404" y="14" width="562" height="236" rx="9" fill="#0D1729" stroke="rgba(17,197,232,0.38)" strokeWidth="1.3" />
            <text x="418" y="33" fill="#11C5E8" fontSize="10" fontWeight="600" letterSpacing="0.5">CONTAINER 3: tracker (python:3.12-slim · uvicorn :8000 · CPU-Only)</text>

            {/* FastAPI + JobManager */}
            <rect x="418" y="44" width="255" height="72" rx="6" fill="#14243C" stroke="rgba(170,184,207,0.2)" />
            <text x="430" y="63" fill="#F4F7FC" fontSize="12" fontWeight="600">FastAPI + Async JobManager</text>
            <text x="430" y="80" fill="#AAB8CF" fontSize="10.5">OpenCV validate (&lt;=20.25s) · 100 MB cap</text>
            <text x="430" y="96" fill="#38D9A9" fontSize="10.5">202 Accepted · 2-worker Pool · jobs/*.json</text>

            {/* YOLOX-Nano Detector */}
            <rect x="695" y="44" width="257" height="72" rx="6" fill="#14243C" stroke="rgba(255,184,77,0.45)" strokeDasharray="4 3" />
            <text x="707" y="63" fill="#FFB84D" fontSize="12" fontWeight="600">YOLOX-Nano ONNX (3rd-Party)</text>
            <text x="707" y="80" fill="#AAB8CF" fontSize="10.5">416x416 CPU onnxruntime · per-class NMS</text>
            <text x="707" y="96" fill="#AAB8CF" fontSize="10.5">conf &gt;= 0.20 (8 COCO classes) + 72-D HSV</text>

            <line x1="673" y1="80" x2="693" y2="80" stroke="#11C5E8" strokeWidth="1.3" markerEnd="url(#arr-cyan)" />
            <line x1="822" y1="116" x2="822" y2="136" stroke="#11C5E8" strokeWidth="1.3" markerEnd="url(#arr-cyan)" />

            {/* Custom Tracker Core Row */}
            <rect x="418" y="138" width="534" height="98" rx="7" fill="#101D34" stroke="rgba(56,217,169,0.42)" strokeWidth="1.2" />
            <text x="430" y="156" fill="#38D9A9" fontSize="11" fontWeight="600">Custom TrackGuardTracker.step() (Zero External Tracker Libraries)</text>

            <rect x="430" y="166" width="120" height="58" rx="5" fill="#192B45" stroke="rgba(170,184,207,0.18)" />
            <text x="440" y="184" fill="#F4F7FC" fontSize="11" fontWeight="600">1. Kalman Predict</text>
            <text x="440" y="199" fill="#AAB8CF" fontSize="9.8">8-D state first</text>
            <text x="440" y="213" fill="#11C5E8" fontSize="9.8">NSA R (&lt;0.50 conf)</text>

            <line x1="550" y1="195" x2="562" y2="195" stroke="#38D9A9" strokeWidth="1.2" markerEnd="url(#arr-mint)" />

            <rect x="564" y="166" width="120" height="58" rx="5" fill="#192B45" stroke="rgba(170,184,207,0.18)" />
            <text x="574" y="184" fill="#F4F7FC" fontSize="11" fontWeight="600">2. Fast CMC Warp</text>
            <text x="574" y="199" fill="#AAB8CF" fontSize="9.8">Shi-Tomasi + LK</text>
            <text x="574" y="213" fill="#FFB84D" fontSize="9.8">4-DOF RANSAC M</text>

            <line x1="684" y1="195" x2="696" y2="195" stroke="#38D9A9" strokeWidth="1.2" markerEnd="url(#arr-mint)" />

            <rect x="698" y="166" width="122" height="58" rx="5" fill="#192B45" stroke="rgba(170,184,207,0.18)" />
            <text x="708" y="184" fill="#F4F7FC" fontSize="11" fontWeight="600">3. Hungarian Stages</text>
            <text x="708" y="199" fill="#AAB8CF" fontSize="9.8">1a A6 veto (0.65)</text>
            <text x="708" y="213" fill="#8B6CFF" fontSize="9.8">1b HSV · 2 · 3b P1</text>

            <line x1="820" y1="195" x2="832" y2="195" stroke="#38D9A9" strokeWidth="1.2" markerEnd="url(#arr-mint)" />

            <rect x="834" y="166" width="106" height="58" rx="5" fill="#192B45" stroke="rgba(170,184,207,0.18)" />
            <text x="843" y="184" fill="#F4F7FC" fontSize="11" fontWeight="600">4. Lifecycle + MP4</text>
            <text x="843" y="199" fill="#AAB8CF" fontSize="9.8">P4 dup · 4.0s hold</text>
            <text x="843" y="213" fill="#38D9A9" fontSize="9.8">ffmpeg libx264</text>

            {/* Return Loop */}
            <path d="M 418 195 L 292 195 L 292 116" fill="none" stroke="#11C5E8" strokeWidth="1.3" strokeDasharray="4 4" markerEnd="url(#arr-cyan)" />
            <text x="278" y="213" textAnchor="end" fill="#AAB8CF" fontSize="10">Annotated MP4 + tracks[] JSON</text>
          </svg>
        </div>

        <div className="pipeline-steps">
          {PIPELINE_STAGES.map((item) => (
            <article key={item.stage} className="pipeline-node">
              <div className="pipeline-node-head">
                <span className="pipeline-stage-num">STAGE {item.stage}</span>
                <span className="badge badge-cyan mono">{item.badge}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="arch-grid">
        <section className="card arch-col-5">
          <div className="card-header-row">
            <div>
              <h3 className="card-title">Live Backend Telemetry</h3>
              <p className="card-subtitle">Direct readout from GET /health</p>
            </div>
            <span
              className={`badge ${
                healthState === "connected"
                  ? "badge-success"
                  : healthState === "connecting"
                    ? "badge-warning"
                    : "badge-error"
              }`}
            >
              {healthState === "connected"
                ? "Connected"
                : healthState === "connecting"
                  ? "Connecting"
                  : "Disconnected"}
            </span>
          </div>

          {health ? (
            <div className="spec-list">
              <div className="spec-row">
                <span className="spec-key">Service Status</span>
                <span className="spec-val">
                  {health.status} (ready={String(health.ready)})
                </span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Application Version</span>
                <span className="spec-val">{health.version}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Tracker Class</span>
                <span className="spec-val">{health.tracker}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Active Preset</span>
                <span className="spec-val">{health.tracker_mode}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Detector</span>
                <span className="spec-val">{health.detector}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Inference Backend</span>
                <span className="spec-val">{health.detector_backend}</span>
              </div>
            </div>
          ) : (
            <div className="empty-box">
              <ServerIcon size={20} />
              <p style={{ margin: "8px 0 4px", color: "var(--text-primary)" }}>
                {healthState === "connecting"
                  ? "Waiting for /health response..."
                  : "Backend /health endpoint is currently unreachable."}
              </p>
              {healthError && (
                <p style={{ margin: 0, fontSize: "0.75rem" }} className="mono">
                  {healthError}
                </p>
              )}
            </div>
          )}
        </section>

        <section className="card arch-col-7">
          <div className="card-header-row">
            <div>
              <h3 className="card-title">Candidate E Active Parameters</h3>
              <p className="card-subtitle">
                Production configuration active in TrackGuard 2.0 video processing
              </p>
            </div>
            <span className="badge badge-violet">
              <ShieldCheckIcon size={13} />
              <span>Candidate E</span>
            </span>
          </div>

          <div className="spec-list">
            <div className="spec-row">
              <span className="spec-key">High-Confidence Gate (Stage 1 &amp; Init)</span>
              <span className="spec-val">min_det_confidence = 0.50</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Guarded Low-Conf Recovery (P1 · Stage 3b)</span>
              <span className="spec-val">conf [0.20, 0.50), IoU &gt;= 0.40, max 3 hits</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Stage-1a Appearance Hijack Veto (A6)</span>
              <span className="spec-val">
                stage1a_refuse_thresh = {lastMeta?.stage1a_refuse_thresh ?? 0.65}
              </span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Confidence-Adaptive NSA Kalman</span>
              <span className="spec-val">
                use_nsa_conf = {String(lastMeta?.use_nsa_conf ?? true)}, threshold &lt;{" "}
                {lastMeta?.nsa_conf_threshold ?? 0.50}
              </span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Duplicate Init Suppression (P4) &amp; Retention</span>
              <span className="spec-val">
                dup_iou = 0.38 · max_lost_seconds = 4.0s
              </span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Last Completed Run Telemetry</span>
              <span className="spec-val">
                {lastMeta
                  ? `${lastMeta.total_tracks} tracks · ${lastMeta.processing_fps} FPS · low_conf matched ${lastMeta.low_conf_matched ?? 0}`
                  : "No job completed in this session"}
              </span>
            </div>
          </div>
        </section>

        <section className="card arch-col-12">
          <div className="card-header-row">
            <div>
              <h3 className="card-title">Execution Modes Exposed by POST /track</h3>
              <p className="card-subtitle">
                Both runtime modes share the Candidate E association/Kalman core; the selector toggles Camera Motion Compensation.
              </p>
            </div>
            <span className="badge">
              <SlidersIcon size={13} />
              <span>mode = &quot;cmc&quot; | &quot;baseline&quot;</span>
            </span>
          </div>

          <div className="mode-compare-grid">
            <div className="surface-elevated">
              <div className="file-row" style={{ marginBottom: 8 }}>
                <RadarIcon size={16} />
                <strong>mode=&quot;cmc&quot; — TrackGuard 2.0 + CMC</strong>
                <span className="badge badge-cyan">Default</span>
              </div>
              <p className="card-subtitle">
                Runs background optical-flow RANSAC Camera Motion Compensation prior to Kalman state comparison, stabilizing track boxes under camera pan, tilt, and handheld jitter.
              </p>
            </div>

            <div className="surface-elevated">
              <div className="file-row" style={{ marginBottom: 8 }}>
                <ArchitectureIcon size={16} />
                <strong>mode=&quot;baseline&quot; — TrackGuard 2.0 (No CMC)</strong>
                <span className="badge">Ablation</span>
              </div>
              <p className="card-subtitle">
                Disables optical-flow CMC (<code>cmc.enabled = false</code>) while keeping Candidate E association, A6 appearance veto, and low-confidence NSA active for side-by-side comparison.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
