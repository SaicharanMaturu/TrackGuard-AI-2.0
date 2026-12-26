# TrackGuard AI 2.0 — Three Missing Technical Explanations (RSKD Labs CV-2)

> **Purpose:** Concise, verified reference covering the three sections omitted or incomplete in `RECORDING OF TRACK.mp4`. All file paths, line numbers, parameters, benchmark tables, and before/after examples match the committed `trackguard-2.0` codebase (`88cf5fe`) inside `D:\MOT17_RSKD_Final_Recording\TrackGuard-AI-2.0`.

---

## 1. Complete 6-File Code Walkthrough (Actual Request Flow)

### 1. `frontend/src/components/UploadStudio.tsx`
- **Code Location:** `handleIncomingFile` (`L291–L295`), alongside local validation `useEffect` (`L121–L280`) and the `Start Tracking` CTA (`L775–L790`).
- **What it does:** Runs when the user drops or selects a video file. It clears any selected sample clip, stages the chosen `File` in React state, and triggers browser-side checks on extension (`.mp4`, `.webm`, `.avi`, `.mov`, `.mkv`, `.m4v`), file size (`<= 100 MB`), and `<video>` duration (`<= 20 s`) before enabling **Start Tracking**.
- **Simple spoken explanation:** *"In `UploadStudio.tsx`, `handleIncomingFile` receives the video selected by the user. Before any upload starts, the validation hook above it checks the file extension, 100-megabyte limit, and 20-second duration limit, immediately blocking invalid files like `.txt`."*

### 2. `frontend/src/App.tsx`
- **Code Location:** `handleUploadSubmit` (`L222–L268`), which hands off to `startPolling` (`L176–L220`).
- **What it does:** Triggered when clicking **Start Tracking**. It builds a multipart `FormData` payload containing `file` and the chosen `mode` (`"cmc"` or `"baseline"`), sends `POST ${API_BASE}/track` through Nginx to FastAPI, saves the returned `job_id`, and starts 500 ms polling via `startPolling`.
- **Simple spoken explanation:** *"When I click Start Tracking, `handleUploadSubmit` in `App.tsx` packs the video and selected CMC mode into `FormData` and sends a `POST /track` request to the backend. As soon as it receives the created `job_id`, it calls `startPolling` to check status every 500 milliseconds."*

### 3. `backend/app/main.py`
- **Code Location:** `create_tracking_job` (`L109–L155`, `@app.post("/track", status_code=202)`).
- **What it does:** Validates the `mode` flag, streams the uploaded video safely onto disk up to `100 MB` (`HTTP 413` if exceeded), runs OpenCV `validate_video_file` in FastAPI's thread pool (`HTTP 400` if invalid/corrupt/`> 20 s`), and calls `jm.create_job(...)` (`backend/app/job_manager.py`, `L165–L179`), which creates a 12-character hex `job_id` (`uuid.uuid4().hex[:12]`) and queues background execution so the API returns `HTTP 202` immediately.
- **Simple spoken explanation:** *"On the backend, `create_tracking_job` in `main.py` receives the uploaded video and verifies it with OpenCV so corrupt or oversized streams are rejected. It then calls `JobManager.create_job` to generate a `job_id` and run tracking in a background thread pool, returning HTTP 202 without blocking."*

### 4. `trackguard/video/processor.py`
- **Code Location:** `process_video` (`L194–L306`).
- **What it does:** Loads `TrackerConfig.v2_video()` (Candidate E) with `cmc.enabled = use_cmc`, instantiates `CameraMotionEstimator` and `TrackGuardTracker`, loops through every frame calling CPU `YOLOXOnnxDetector.detect(frame)` (`conf = 0.20`, per-class NMS) and `tracker.step(...)`, renders bounding boxes and trails via `_draw_annotations` (`L106–L161`), transcodes to H.264 MP4 via `_transcode_browser_mp4` (`L164–L191`), and extracts the confirmed JSON trajectory list via `tracker.get_all_tracks_summary`.
- **Simple spoken explanation:** *"`process_video` in `processor.py` runs the video frame by frame using our Candidate E configuration. On each frame, it calls CPU YOLOX-Nano for detections, sends them to the tracker, draws boxes and motion trails, and uses `ffmpeg` to produce a browser-ready H.264 MP4."*

### 5. `trackguard/tracker/tracker.py`
- **Code Location:** `TrackGuardTracker.step` (`L119–L461`).
- **What it does:** Executes the custom per-frame tracking pipeline: (1) filters detections into high-conf (`>= 0.50`) and P1 low-conf (`[0.20, 0.50)`) pools, (2) extracts `72-D` HSV clothing histograms for high-conf boxes, (3) steps Kalman prediction and optional affine `CMC` motion warp, (4) matches confirmed tracks (`Stage 1a` visible with `A6 0.65` veto, then `Stage 1b` coasting up to `4.0 s` with `0.75`/`0.85` HSV checks), tentative tracks (`Stage 2`), and guarded P1 low-conf recoveries (`Stage 3b`), and (5) initializes new tracks while suppressing overlapping duplicates (`Step 4 P4`).
- **Simple spoken explanation:** *"Inside `TrackGuardTracker.step` in `tracker.py`, existing tracks first predict forward with our Kalman filter and adjust for camera movement using CMC. It then matches active, coasting, tentative, and low-confidence detections across separate stages using geometry plus clothing-color similarity."*

### 6. `frontend/src/components/VideoResultsStage.tsx`
- **Code Location:** `VideoResultsStage` (`L81–L1016`, mounted when `job.status === "completed"` at `App.tsx L482`), with interactive overlay rendering in `drawVisionOverlay` (`L153–L345`).
- **What it does:** Displays the **Vision Intelligence Video Showcase** once polling receives `"completed"`, synchronizing **Original / Backend Input MP4** (left) and **Annotated Output** (right), drawing clickable high-contrast track boxes/trails, exposing playback controls (`Play`/`Pause`, `0.5x–2x`, scrubber, `Download MP4`), and displaying clip telemetry (`Total Identities`, `Frames Processed`, `Detected Categories`).
- **Simple spoken explanation:** *"When polling receives status `completed`, `VideoResultsStage.tsx` displays both the original and annotated MP4s side by side. It renders clickable bounding boxes and ID overlays synchronized with the video timeline, plus export controls and track counts."*

---

## 2. Candidate E & 2.0 Benchmarks and Technical Decisions

> **Protocol Separation & Exposure Disclosure:**
> - **FRCNN** (`det.txt >= 0.50`) and **YOLOX-Nano** (`conf = 0.20`) results use different detectors and confidence floors and are **never mixed or compared directly**.
> - **`MOT17-04-FRCNN` and `MOT17-11-FRCNN` Disclosure:** Originally designated as held-out test sequences (`experiments/sequence_split.md`), they were evaluated across multiple milestone rounds (`1.0` -> `guard_c3_unlim` -> `2.0` -> `A6`). Under the project's exposure protocol, they are treated as **regression-only sequences** — **neither tuning data nor untouched blind test validation**.
> - **`Candidate E` (`v2_video()`) Scope:** `v2_video()` has been benchmarked on `YOLOX-Nano` MOT17-dev (`MOT17-05/09/10`) and has **not** been run on `MOT17-04/11`.

### Verified Benchmark Tables (Separated Protocols)

#### A. MOT17-FRCNN Regression-Only Sequences (`MOT17-04-FRCNN` + `MOT17-11-FRCNN`, Detections `>= 0.50`)

| Configuration | Source JSON | HOTA | IDF1 | MOTA | IDSW | Frag | Tracker FPS |
|---|---|---:|---:|---:|---:|---:|---:|
| `1.0 (+CMC)` | [`results/test_comparison.json`](results/test_comparison.json) | 46.54 | 51.56 | 54.08 | 142 | 181 | 40.53 |
| `2.0 Baseline v2()` | [`results/v2/heldout_1_0_vs_2_0/heldout_1_0_vs_2_0.json`](results/v2/heldout_1_0_vs_2_0/heldout_1_0_vs_2_0.json) | 50.92 | 56.87 | 54.31 | 80 | **167** | 38.93 |
| **`2.0 + A6 (0.65) v2_candidate()`** | [`results/v2/final_candidate_heldout_validation.json`](results/v2/final_candidate_heldout_validation.json) | **53.02** | **60.11** | **54.37** | **60** | 168 | 33.55 |

*Per-sequence `2.0 + A6 (0.65)` breakdown:* `MOT17-04-FRCNN`: `53.02` HOTA, `60.65` IDF1, `53.87` MOTA, `29` IDSW (`2.0`: `51.91` / `58.49` / `53.86` / `32`). `MOT17-11-FRCNN` (moving): `52.93` HOTA, `57.52` IDF1, `56.91` MOTA, `31` IDSW (`2.0`: `45.59` / `48.95` / `56.55` / `48`).

#### B. `YOLOX-Nano` MOT17-Dev Benchmark (`MOT17-05 + MOT17-09 + MOT17-10`, `conf = 0.20` — App Detector)

Source: [`results/v2/phase5c_low_conf_nsa/phase5c_comparison.json`](results/v2/phase5c_low_conf_nsa/phase5c_comparison.json) (README / Phase 5F E2E FPS in parentheses).

| Preset | HOTA | IDF1 | MOTA | IDSW | Frag | Trk / E2E FPS | Role |
|---|---:|---:|---:|---:|---:|---:|---|
| `A` `v2_video_baseline()` (`P1 + P4`) | 30.34 | 38.20 | 33.88 | 175 | 348 | 31.86 / 11.21 | Uploaded-video baseline |
| `C` Unrestricted `NSA` | 30.84 | 38.59 | 33.96 | 187 | 359 | 29.49 / 10.90 | Rejected (`+12` IDSW vs baseline) |
| `B` `v2_video_a6()` (`A6 0.65`, NSA off) | 31.96 | 41.49 | 34.25 | **140** | **330** | 29.41 / 10.89 | Preserved fallback preset |
| **`E` `v2_video()` (`A6 0.65 + NSA < 0.50`)** | **32.99** | **42.65** | **34.33** | 144 | 347 | 29.10 / 10.84 | **Promoted uploaded-video default** |

### Core Technical Decisions in Promoted Candidate E (`TrackerConfig.v2_video()`)

1. **Fast Optical-Flow CMC + Stationary Deadband (`trackguard/tracker/cmc.py`):**
   - Tracks background Shi-Tomasi corners (masking out foreground detections) using pyramidal Lucas-Kanade optical flow and 4-DOF RANSAC partial affine estimation.
   - Applies **`static_deadband_px = 0.4`** (plus angle `< 0.05 deg` and scale diff `< 0.002`) so stationary cameras skip identity-warping noise (`0` static regression on `MOT17-02/04`), alongside 7 physical sanity fallbacks and `fast_mode` corner reuse / selective backward-check skipping.
2. **Frozen-Size Joseph Kalman Filter + Low-Confidence-Only `NSA` (`< 0.50`) (`kalman.py`, `track.py`):**
   - **`freeze_size_on_miss = True`** zeros box-dimension velocities `(vw, vh)` when a detection is missed so bounding boxes do not shrink or expand during occlusions.
   - **Low-confidence `NSA` (`use_nsa_conf = True`, `nsa_conf_threshold = 0.50`):** Inflates measurement noise covariance `R` only when `confidence < 0.50`. This keeps crisp high-confidence updates untouched while softening noisy low-confidence updates (`+1.03` HOTA and `+1.16` IDF1 over Variant B `A6`-only).
3. **`4.0 s` Track Retention, `72-D` HSV Clothing Features & `A6 (0.65)` Veto (`config.py`, `appearance.py`, `association.py`):**
   - **`max_lost_seconds = 4.0`** keeps lost confirmed tracks alive for 4 seconds cleanly across both 14 FPS and 30 FPS clips instead of dropping after 30 frames (`1.0 s`).
   - **`72-D` HSV descriptor:** Extracts central upper-torso (`15–50%`) and lower-leg (`50–90%`) quantized HSV histograms (`36` dims per body part, `appearance_v_weight = 0.10`, unit-L2 normalized, Bhattacharyya similarity via dot product).
   - **`A6` (`stage1a_refuse_thresh = 0.65`):** Applies appearance similarity vetoing inside **Stage 1a** active matching as well as Stage 1b (`0.75`/`0.85`), preventing visible tracks from jumping onto passing people in different clothing.
4. **`P1` Guarded Low-Confidence Recovery & `P4` Duplicate Suppression (`config.py`, `tracker.py`):**
   - **`P1` (`Stage 3b`):** Lets remaining unmatched confirmed tracks match `[0.20, 0.50)` detections with strict `IoU >= 0.40`, capped at `<= 3` consecutive updates (`low_pass_max_consecutive = 3`, `low_pass_max_age_since_high = 0`) without resetting `time_since_update`, so tracks bridge momentary confidence dips without living forever on background false positives.
   - **`P4` (`Step 4`):** Suppresses spawning redundant tentative IDs when an unmatched high-confidence detection strongly overlaps (`IoU >= 0.38`) an already-matched confirmed track with matching class and high overlap (`IoA >= 0.80`) or appearance similarity (`>= 0.85`).

---

## 3. Clarification of the Three Verified `FIXED` ID-Switch Examples

> **Key Interpretation Rules:**
> - **Cross-Run Track IDs Differ Naturally:** Track numbers (`ID 33` vs `ID 34`, or `ID 58` vs `ID 55`) are sequential birth counters across separate tracker runs and do **not** need to match numerically between Baseline and Improved. **What matters is that the same ground-truth pedestrian keeps one consistent Track ID across the interval within each experiment.**
> - **`MOT17-05 GT 52` Preset Note:** This pair compares two complete video presets — **Variant A** (`v2_video_baseline()`) vs promoted **Candidate E** (`v2_video()`, combining `P1 + P4 + A6 0.65 + NSA < 0.50`) — so it illustrates full-preset improvement rather than isolating a single parameter.

*(All frame coordinates and IoUs below come verbatim from [`evidence/id_switch_examples/ID_SWITCH_ANALYSIS.md`](evidence/id_switch_examples/ID_SWITCH_ANALYSIS.md).)*

### Example A: `MOT17-11-FRCNN` — `GT 33` (Moving Corridor Camera, `1.0 +CMC` vs `2.0 v2()`)
- **Sequence & Frame Context:** Forward-moving corridor sequence (`30 FPS`), comparing exact frames **`F719 -> F737`** (`gap = 18` frames = `0.60 s`).
- **What Happened in Baseline (`mot17_11_gt33_before.png`):** `TrackGuard 1.0 (+CMC)` tracked `GT 33` as **`ID 33`** at `F719` (`IoU = 0.920`), lost the target during forward camera scale shift/occlusion, and switched to **`ID 31`** by `F737` (`IoU = 0.895`; suffered `2` total switches on `GT 33`).
- **What Changed in Improved (`mot17_11_gt33_after.png`):** `TrackGuard 2.0 (v2())` tracked `GT 33` as **`ID 34`** at `F719` (`IoU = 0.918`), bridged the gap cleanly with Fast CMC + frozen box size, re-acquired at `F736` (`ID 34`, `IoU = 0.840`), and held **`ID 34`** at `F737` (`IoU = 0.841`) — **`0` switches across all `900` frames**.
- **Why It Matters:** Demonstrates stable identity preservation during a moving-camera corridor occlusion without needing `ID 34` to match Baseline's `ID 33`.

### Example B: `MOT17-05-FRCNN` — `GT 52` (Moving Panning Street Camera, `YOLOX-Nano` Variant A vs Candidate E)
- **Sequence & Frame Context:** Lower-frame-rate panning street sequence (`14 FPS`), comparing exact frames **`F515 -> F531`** (`gap = 16` frames = `1.14 s`) under `YOLOX-Nano` (`conf = 0.20`).
- **What Happened in Baseline Variant A (`mot17_05_gt52_before.png`):** `Variant A` (`v2_video_baseline()`) tracked `GT 52` as **`ID 58`** at `F515` (`IoU = 0.526`), lost it behind a foreground pedestrian coat/bag (`F516–F530`), and initialized **`ID 69`** at `F531` (`IoU = 0.919`) — switch **`58 -> 69`**.
- **What Changed in Promoted Candidate E (`mot17_05_gt52_after.png`):** `Candidate E` (`v2_video()`) tracked `GT 52` as **`ID 55`** at `F515` (`IoU = 0.526`), protected active identities from crossing hijacks via `A6` + low-conf `NSA (< 0.50)`, re-matched at `F530` (`IoU = 0.836`), and held **`ID 55`** at `F531` (`IoU = 0.951`) — **`0` switches across all `837` frames**.
- **Why It Matters:** Shows that the promoted production application stack preserves identity on noisy low-confidence moving-camera detections where the earlier video baseline dropped the ID (**preset-to-preset comparison**, not a single isolated parameter).

### Example C: `MOT17-04-FRCNN` — `GT 83` (Still Dense Street Camera, `1.0 +CMC` vs `2.0 v2()`)
- **Sequence & Frame Context:** Still elevated camera (`30 FPS`), comparing exact frames **`F543 -> F590`** (`gap = 47` frames = `1.57 s`).
- **What Happened in Baseline (`mot17_04_gt83_before.png`):** `TrackGuard 1.0 (+CMC)` tracked `GT 83` as **`ID 5`** at `F543` (`IoU = 0.945`), missed `46` frames during occlusion (`> max_age = 30`), deleted `ID 5`, and assigned **`ID 41`** at `F590` (`IoU = 0.642`) — switch **`5 -> 41`**.
- **What Changed in Improved (`mot17_04_gt83_after.png`):** `TrackGuard 2.0 (v2())` tracked `GT 83` as **`ID 5`** at `F543` (`IoU = 0.945`), retained the track via **`max_lost_seconds = 4.0`** and **`freeze_size_on_miss`**, and re-associated **`ID 5`** via Stage-1b HSV recovery at `F590` (`IoU = 0.641`) — **`0` switches across all `1,050` frames**.
- **Why It Matters:** Proves that seconds-based occlusion memory (`4.0 s`), frozen box scale, and `72-D` HSV re-identification recover pedestrians cleanly across multi-second disappearances that broke TrackGuard 1.0's `30`-frame limit.
