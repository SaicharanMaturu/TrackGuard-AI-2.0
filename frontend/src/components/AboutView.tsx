import { NavSection } from "../types";
import { ArchitectureIcon, ShieldCheckIcon, VideoIcon } from "./Icons";

interface AboutViewProps {
  onNavigate: (section: NavSection) => void;
}

export function AboutView({ onNavigate }: AboutViewProps) {
  return (
    <div className="section-stack">
      <section className="card optical-frame">
        <div className="card-header-row">
          <div>
            <div className="section-kicker">05 / Engineering Specification</div>
            <h2 className="card-title" style={{ fontSize: "1.25rem" }}>
              About TrackGuard AI 2.0
            </h2>
            <p className="card-subtitle">
              RSKD Labs CV-2 Submission — &quot;Keep the ID: Tracking from a Moving Camera&quot;
            </p>
          </div>
          <span className="badge badge-mint">
            <ShieldCheckIcon size={12} />
            <span>CPU-Only Inference</span>
          </span>
        </div>

        <p style={{ color: "var(--ink-secondary)", margin: "0 0 18px", lineHeight: 1.7, maxWidth: "74ch" }}>
          Frame-by-frame object detectors locate bounding boxes independently per image with zero temporal
          memory. Under panning cameras and crowded pedestrian occlusions, geometric overlap drops and
          confidence flickers—triggering fragmented tracks and swapped IDs. TrackGuard AI 2.0 resolves these
          failures using an independent, from-scratch tracking core implemented in NumPy, SciPy, and OpenCV.
        </p>

        <div className="file-row">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onNavigate("studio")}
          >
            <VideoIcon size={13} />
            <span>Launch Tracking Studio</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate("architecture")}
          >
            <ArchitectureIcon size={13} />
            <span>System Architecture</span>
          </button>
        </div>
      </section>

      <div className="about-grid">
        <section className="card">
          <div className="section-kicker">01 / Algorithms</div>
          <h3 className="card-title" style={{ marginBottom: 14 }}>
            Core Tracking Capabilities
          </h3>
          <ul className="about-list">
            <li>
              <strong>Camera Motion Compensation (CMC):</strong> Background-masked Shi-Tomasi corners,
              Lucas-Kanade optical flow, and 4-DOF RANSAC partial affine warps transform predicted
              tracks into current frame coordinates with 7 safety fallbacks and a 0.4 px static deadband.
            </li>
            <li>
              <strong>Custom 8-D Kalman Filter + Low-Conf NSA:</strong> Tracks{" "}
              <code>[cx, cy, w, h, vx, vy, vw, vh]</code> using Joseph-form covariance updates,
              freezes box dimension velocities on missed frames, and scales measurement noise below{" "}
              <code>conf &lt; 0.50</code>.
            </li>
            <li>
              <strong>72-D HSV Appearance &amp; A6 Crossing Veto:</strong> Extracts torso/leg HSV clothing
              histograms for high-confidence anchors, vetoes active Stage-1a crossing swaps below{" "}
              <code>0.65</code> similarity, and runs Stage-1b coasting recovery up to <code>4.0s</code>.
            </li>
            <li>
              <strong>Guarded P1 Recovery &amp; P4 Suppression:</strong> Re-associates unmatched
              confirmed tracks with <code>[0.20, 0.50)</code> boxes (IoU &gt;= 0.40, max 3 hits without
              resetting update age) while blocking duplicate births over active tracks.
            </li>
          </ul>
        </section>

        <section className="card">
          <div className="section-kicker">02 / Infrastructure</div>
          <h3 className="card-title" style={{ marginBottom: 14 }}>
            Verified Technology Stack
          </h3>
          <div className="spec-list">
            <div className="spec-row">
              <span className="spec-key">Object Detection</span>
              <span className="spec-val">YOLOX-Nano ONNX (416x416, CPU, 8 classes)</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Tracking Core</span>
              <span className="spec-val">Custom Python 3.12 · NumPy · SciPy · OpenCV</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Backend API</span>
              <span className="spec-val">FastAPI · Uvicorn · ThreadPoolExecutor (2 workers)</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Video Transcoding</span>
              <span className="spec-val">OpenCV Decode + FFmpeg libx264 MP4</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Frontend Client</span>
              <span className="spec-val">React 18 · TypeScript · Vite 5</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Container Stack</span>
              <span className="spec-val">3 Docker Containers (frontend · gateway · tracker)</span>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-kicker">03 / Isolation</div>
          <h3 className="card-title" style={{ marginBottom: 14 }}>
            Configuration Presets
          </h3>
          <ul className="about-list">
            <li>
              <strong><code>TrackerConfig()</code>:</strong> Preserved 1.0 parity baseline.
            </li>
            <li>
              <strong><code>TrackerConfig.v2()</code>:</strong> Frozen MOT17-FRCNN 2.0 benchmark preset
              (Fast CMC, HSV recovery, size freeze, 4.0s retention).
            </li>
            <li>
              <strong><code>TrackerConfig.v2_candidate()</code>:</strong> Research preset adding Stage-1a{" "}
              <code>A6 = 0.65</code> veto (53.02 HOTA on FRCNN 04+11).
            </li>
            <li>
              <strong><code>TrackerConfig.v2_video()</code>:</strong> Promoted web default (Candidate E:
              P1 + P4 + A6 0.65 + NSA &lt; 0.50).
            </li>
          </ul>
        </section>

        <section className="card">
          <div className="section-kicker">04 / Scope</div>
          <h3 className="card-title" style={{ marginBottom: 14 }}>
            Verified Limitations &amp; Roadmap
          </h3>
          <ul className="about-list">
            <li>
              <strong>Similar Dark Clothing:</strong> 72-D HSV histograms struggle when crossing crowds
              wear similar dark garments; selective CPU ONNX ReID embeddings are planned.
            </li>
            <li>
              <strong>3D Depth Parallax:</strong> Planar 4-DOF affine CMC cannot fully model radial
              expansion when walking forward down narrow corridors (MOT17-11).
            </li>
            <li>
              <strong>Fixed Nominal <code>dt = 1.0</code>:</strong> Retention uses wall-clock{" "}
              <code>max_lost_seconds = 4.0s</code>, while Kalman prediction steps nominal frames.
            </li>
            <li>
              <strong>Sustained Occlusions (&gt;4.0s):</strong> Confirmed tracks expire permanently after 4.0s
              without observations.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
