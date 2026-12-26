# TrackGuard AI 2.0 — Exact Source-Code Navigation List (Walkthrough Checkpoint D)

Every file, function/method, and line range below is directly verified against the active `trackguard-2.0` source tree (`D:\Documents\TrackGuard AI 2.0`). Keep these open in order from left to right in VS Code before starting OBS.

---

## Chronological Request-to-Result Code Walkthrough (`3:55 – 5:20`, 12 Hops)

| # | Stage | Exact File & Line Range | Key Symbol(s) to Show | What to Point Out Clearly (No Fluff) |
|---:|---|---|---|---|
| **1** | **Frontend Upload & Poll** | [`frontend/src/components/UploadStudio.tsx`](../../frontend/src/components/UploadStudio.tsx#L129-L263) · [`L782-L837`](../../frontend/src/components/UploadStudio.tsx#L782-L837)<br>[`frontend/src/App.tsx`](../../frontend/src/App.tsx#L97-L179) | `UploadStudio`, `handleUploadSubmit`, `startPolling` | Client validates ext/0B/`<=100MB`/`<=20.25s`, posts `FormData(file, mode)` to `POST /track`, polls `GET /track/{job_id}` recursively every `500 ms`. |
| **2** | **Nginx Gateway** | [`gateway/nginx.conf`](../../gateway/nginx.conf#L1-L37) | `client_max_body_size 110M` | Single-origin reverse proxy on `:8081 -> :80`; routes `/` to `frontend:80` and `/health`, `/track`, `/samples` to `tracker:8000` (`180s` proxy timeout). |
| **3** | **API Endpoint & Limits** | [`backend/app/main.py`](../../backend/app/main.py#L43-L55) · [`L85-L157`](../../backend/app/main.py#L85-L157) | `_init_services`, `health`, `create_tracking_job`, `get_tracking_job` | Initializes `YOLOXOnnxDetector(conf_threshold=0.20)`; `POST /track` enforces `MAX_UPLOAD_BYTES = 100 MB` (`413`), checks `mode in {"cmc","baseline"}`, returns `202` `{job_id}`. |
| **4** | **Input Video Validation** | [`trackguard/video/processor.py`](../../trackguard/video/processor.py#L23-L96) | `MAX_VIDEO_DURATION_SEC`, `ALLOWED_VIDEO_EXTENSIONS`, `validate_video_file` | Checks non-empty, `.mp4/.webm/.avi/.mov/.mkv/.m4v`, opens `cv2.VideoCapture`, decodes frame 1, falls back to manual count if header `<=0`, rejects `duration > 20.25s` (`HTTP 400`). |
| **5** | **Async Job Manager** | [`backend/app/job_manager.py`](../../backend/app/job_manager.py#L41-L177) · [`L192-L243`](../../backend/app/job_manager.py#L192-L243) | `JobManager`, `_recover_and_cleanup_storage`, `create_job`, `_run_job`, `_prune_old_jobs_locked` | `ThreadPoolExecutor(max_workers=2)` avoids blocking FastAPI loop; atomic `jobs/*.json` persistence recovers restarts as failed, cleans `.raw.mp4`, prunes `> 50` old jobs. |
| **6** | **3rd-Party CPU Detector** | [`trackguard/detector/yolox_onnx.py`](../../trackguard/detector/yolox_onnx.py#L34-L63) · [`L146-L209`](../../trackguard/detector/yolox_onnx.py#L146-L209) | `per_class_nms`, `YOLOXOnnxDetector.detect` | Letterboxes `416x416`, runs CPU `onnxruntime` (OpenCV DNN fallback), filters `TRACKABLE_COCO_CLASSES` (`8` classes), runs **per-class NMS (`0.45`)** down to `conf >= 0.20`. |
| **7** | **Tracker Entry & Split** | [`trackguard/tracker/tracker.py`](../../trackguard/tracker/tracker.py#L113-L166) | `TrackGuardTracker.step` | Separates valid boxes into `filtered_dets (>= 0.50)` and `low_dets [0.20, 0.50)`; computes `72-D` HSV torso/legs histograms (`extract_clothing_histograms`) for `>= 0.50` only. |
| **8** | **Kalman Predict & NSA** | [`trackguard/tracker/kalman.py`](../../trackguard/tracker/kalman.py#L50-L151) | `BoxKalmanFilter.predict`, `_measurement_cov`, `update` | Predicts **first** on 8-D `[cx, cy, w, h, vx, vy, vw, vh]` (`dt=1.0`, `w,h >= 4`); `_measurement_cov` scales `R` by `1 + 4(1-c)^2` only when `conf < 0.50` (`NSA`); Joseph-form `update()` keeps PSD symmetry. |
| **9** | **CMC After Predict** | [`trackguard/tracker/cmc.py`](../../trackguard/tracker/cmc.py#L78-L317)<br>[`trackguard/tracker/track.py`](../../trackguard/tracker/track.py#L88-L118) | `CameraMotionEstimator.estimate`, `Track.apply_camera_motion` | Runs **after** `predict()` and **before** association (`tracker.py:169-181`): downscales to `640px`, masks `>=0.50` boxes (+`6px`), reuses corners / conditionally skips bwd LK (`fast_mode`), fits 4-DOF RANSAC affine, bypasses on safety/static deadband (`<0.4px`), else warps position, size, velocity, and `8x8` `cov`. |
| **10** | **Cost & Hungarian Assoc** | [`trackguard/tracker/association.py`](../../trackguard/tracker/association.py#L58-L345)<br>[`trackguard/tracker/appearance.py`](../../trackguard/tracker/appearance.py#L50-L142) | `build_cost_matrix`, `associate_tracks_to_detections`, `associate_lost_tracks` | Weighted geometric cost (`0.65 IoU + 0.25 dist + 0.10 scale`), `_class_compatibility_mask`, `linear_sum_assignment`. Stage 1a adds **A6 veto (`sim < 0.65`)**; Stage 1b adds `Pass A (0.75)` + `Pass B (0.85, <=2.0h)`. |
| **11** | **Lifecycle, P1 & P4** | [`trackguard/tracker/tracker.py`](../../trackguard/tracker/tracker.py#L198-L473)<br>[`trackguard/tracker/track.py`](../../trackguard/tracker/track.py#L120-L207) | `Stage 1a -> 1b -> 2 -> 3b -> Step 4`, `Track.update`, `Track.mark_missed` | Stage 3b (`P1`) rescues `[0.20, 0.50)` (`strict_iou >= 0.40, consec < 3, no tsu reset`); Step 4 (`P4`) stops duplicate births (`IoU>=0.38` & `sim>=0.85`/`IoA>=0.80`); `mark_missed` freezes `vw=vh=0` and expires `CONFIRMED` at `lost_seconds > 4.0s`. |
| **12** | **Video Render & Response** | [`trackguard/video/processor.py`](../../trackguard/video/processor.py#L99-L306)<br>[`backend/app/job_manager.py`](../../backend/app/job_manager.py#L263-L282) | `process_video`, `_draw_annotations`, `_transcode_browser_mp4`, `serialize_job` | Draws color boxes, 20-pt trails & HUD, transcodes via `ffmpeg libx264 +faststart`, emits `get_all_tracks_summary(fps)` (`first_seen`/`last_seen`/`trajectory`), served by `/track/{job_id}` & `/track/{job_id}/video`. |

---

## Supporting Preset & Evidence Tabs (Segments E–G, `5:20 – 7:20`)

| File | Key Section | Why It's Open |
|---|---|---|
| [`trackguard/config.py`](../../trackguard/config.py#L140-L222) | `TrackerConfig()`, `v2()`, `v2_video()`, `v2_candidate()` | Proves `1.0`, FRCNN benchmark, research candidate, and app presets stay cleanly separated. |
| [`experiments/sequence_split.md`](../../experiments/sequence_split.md#L1-L19) | Sequence table | Proves split (`02, 05` tune; `04, 11` test) committed (`dc9bdb3`) before tuning. |
| [`README.md`](../../README.md#L75-L120) | Official 4-Row FRCNN + YOLOX Tables | Cleanly compares `1.0` CMC, `2.0` FRCNN progression, and separate `YOLOX-Nano` dev results. |
| [`evidence/id_switch_summary.md`](../../evidence/id_switch_summary.md#L1-L75) | Cases 1–3 + PNGs | Before/after visuals for `MOT17-04 GT 85`, `MOT17-11 GT 14`, and `MOT17-05 GT 36`. |
| [`WORKFLOW_COMPARISON_KEEP_THE_ID_VS_TRACKGUARD.md`](../../WORKFLOW_COMPARISON_KEEP_THE_ID_VS_TRACKGUARD.md#L1-L85) | Sections 2, 3 & 6 | Documents `Claude + Keep the ID` vs `Antigravity + TrackGuard AI` integration. |
| [`docs/scaling_answers.md`](../../docs/scaling_answers.md#L1-L51) | Questions 1–5 | Reference for scaling bottlenecks & `dt = 1.0` / ONNX ReID limitations and next steps. |

---

## Verified Doc-vs-Source Discrepancies (Prepared for Reviewer Q&A)
- **`docs/walkthrough_script.md` (earlier summary) vs. live code:** Cited `49` tests and Track `#2`; actual suite passes **`51` pytest tests** and persistent pedestrian tracks across all `112` frames of `mot17_05_moving_8s.mp4` are **`#1` and `#3`** (`#2` is a `car` exiting at Frame 34). *(Fixed in this updated walkthrough package.)*
- **Older audit snapshots (`TRACKGUARD_CURRENT_ARCHITECTURE.md`, `COMPLETE_FORENSIC_PROJECT_AUDIT_AND_CLAUDE_HANDOVER.md`) vs. current code:** Predate disk persistence (`jobs/*.json` + `50`-job pruning now implemented in `job_manager.py`) and Candidate E default promotion in `config.py :: v2_video()`.
- **`/health` `tracker_mode` vs. per-job `metadata.tracker_mode`:** `/health` returns `"v2_video_cmc_appearance_p1_p4_a6_low_nsa"` while `processor.py:293` writes `cfg.mode_name` (`"improved_cmc"` or `"baseline"`). Both are accurate by design (`README.md` matches both).
- **`cmc.py` fallback gate count:** Summaries cite *"7 safety fallback gates"* (referring to post-flow plausibility checks), while `cmc.py` implements 14 named `_identity_info` fallback/deadband exit reasons.
