# TrackGuard AI 2.0 — Synchronized Click-by-Click Demo Guide (`0:00 – 7:20`)

*Fully aligned with [`TrackGuard_AI_2.0_Intro.pptx`](TrackGuard_AI_2.0_Intro.pptx), [`VIDEO_MASTER_PLAN.md`](VIDEO_MASTER_PLAN.md), [`COMPLETE_SPEAKING_SCRIPT.md`](COMPLETE_SPEAKING_SCRIPT.md), and [`CODE_NAVIGATION_GUIDE.md`](CODE_NAVIGATION_GUIDE.md).*

---

## `0:00 – 1:30` | PowerPoint Opening (Fullscreen)
1. Start OBS recording cleanly on **Slide 1 (`0:00 – 0:40`)**. Point mouse smoothly to Panel A (pan IoU drop), Panel B (masked LK/RANSAC warp), and Panel C (72-D HSV/A6 + P1/NSA + 4.0s retention).
2. At **`0:38`**, press **`Right Arrow`** to advance cleanly to **Slide 2 (`0:40 – 1:30`)**. Sweep cursor left-to-right across **Containers 1–3**, then top-to-bottom through `predict() -> CMC -> Stages 1a..3b -> lifecycle -> Render -> React`.
3. At **`1:28`**, press **`Alt + Tab`** straight into **PowerShell**.

## `1:30 – 2:25` | Segment A: Clean Checkout & Startup (`:8081`)
1. Run (having `docker compose down` in the dev repo + base Docker layers cached first):
   ```powershell
   mkdir D:\temp\tg2_demo -Force | Out-Null; cd D:\temp\tg2_demo
   git clone -b trackguard-2.0 https://github.com/SaicharanMaturu/TrackGuard-AI-2.0.git repo
   cd repo
   docker compose up --build -d
   docker compose ps
   curl.exe http://localhost:8081/health
   ```
2. `Alt + Tab` to Chrome (`http://localhost:8081`) -> hit `F5` if needed -> hover briefly over **`Connected`**, **`v2.0.0`**, and **`Candidate E · A6+NSA`**.

## `2:25 – 3:25` | Segment B: Normal Sample (`mot17_05_moving_8s.mp4`)
1. Under **`2. Sample Video Library`**, select **`mot17_05_moving_8s.mp4`** (or click `Upload Video` and pick `samples\mot17_05_moving_8s.mp4`).
2. Confirm **`TRACKGUARD AI 2.0 — CMC ENABLED` (`mode="cmc"`)** -> click **`Start Tracking`**.
3. Wait ~3–6s while `ProcessingTracker` steps through `Queued -> Detection & Tracking -> Encoding -> Completed`.
4. Click **`Play`** on **`Annotated Hero`**, toggle **`Side-by-Side Sync`** for ~3s of synchronized playback, scroll past **Analytics Workbench**, inspect **`#1` (`person`, `F1..F112`)** and **`#3` (`person`, `F1..F112`)** out of `13` tracks in **Identity Registry**, click row **`#1`** -> watch **`Trajectory Viewer`** highlight and note **MP4 / CSV / JSON** buttons.

## `3:25 – 3:55` | Segment C: Invalid Input Rejection
1. Click **`Back to Upload`**, drop **`samples/invalid_not_a_video.txt`** onto the Upload dropzone.
2. Hold 2 seconds cleanly on **`Unsupported file type (.txt)`** and disabled **`Start Tracking`**, then click **`Remove`**.

## `3:55 – 5:20` | Segment D: Trace One Request in Code (VS Code)
1. `Alt + Tab` to **VS Code** (`12` code tabs open left-to-right per [`CODE_NAVIGATION_GUIDE.md`](CODE_NAVIGATION_GUIDE.md)):
   - `App.tsx` (`handleUploadSubmit`, `startPolling`) -> `nginx.conf` -> `main.py` (`create_tracking_job`, `100 MB` `413`) -> `processor.py` (`validate_video_file` `20.25s` `400`)
   - `job_manager.py` (`ThreadPoolExecutor(2)`, `jobs/*.json`, `50`-job prune) -> `yolox_onnx.py` (`per_class_nms`, `0.20`)
   - `tracker.py :: step()` (split `>=0.50` / `[0.20,0.50)`, `extract_clothing_histograms`) -> `kalman.py` (`predict` 8-D FIRST, `_measurement_cov` NSA `<0.50`, Joseph `update`)
   - `cmc.py` (`estimate` -> mask `>=0.50`, `fast_mode`, `<0.4px` deadband) & `track.py` (`apply_camera_motion` AFTER predict, BEFORE matching)
   - `association.py` (`0.65/0.25/0.10`, `_class_compatibility_mask`, `A6 0.65`, `Stage 1b Pass A/B`, Hungarian) -> `tracker.py` (`Stage 3b P1` no `tsu` reset, `Step 4 P4`) & `track.py` (`freeze_size_on_miss`, `4.0s`)
   - `processor.py` (`_draw_annotations`, `_transcode_browser_mp4`, `get_all_tracks_summary`) & `job_manager.py` (`serialize_job`).

## `5:20 – 6:25` | Segment E: Benchmarks & Three ID Switches
1. Switch to **`experiments/sequence_split.md`** (`dc9bdb3`), then **`README.md` Preview**:
   - Point cleanly to **4-Row FRCNN `1.0`** table (`04` `47.63 -> 47.63`, `11` `39.38 -> 40.60`, `IDF1 41.91 -> 41.36`) + chart PNG.
   - Show separated **`2.0` FRCNN progression** (`guard_c3` rejected, `v2()` `50.92`, `v2_candidate()` `53.02`, multi-round note) vs **`YOLOX-Nano` dev `Candidate E`** (`30.34 -> 32.99`, `175 -> 144` IDSW, not evaluated on `04/11`).
2. Switch to **`evidence/id_switch_summary.md`** and quickly click **`case1_mot17_04_gt85_id19_to_31.png`**, **`case2_mot17_11_gt14_id10_to_24.png`**, **`case3_mot17_05_gt36_id22_to_24.png`**.

## `6:25 – 7:20` | Segments F & G: Workflows, `pytest -q`, Limitations & Close
1. Show **`WORKFLOW_COMPARISON_KEEP_THE_ID_VS_TRACKGUARD.md`** (~8s: `Claude + Keep the ID` vs `Antigravity + TrackGuard AI` integration).
2. `Alt + Tab` to **PowerShell**: `cd "D:\Documents\TrackGuard AI 2.0"; pytest -q` -> show **`51 passed`**.
3. `Alt + Tab` to **VS Code (`README.md` Preview bottom `#2-second-occlusion--limitations`)**: deliver 5 limitations + CPU ONNX ReID & PTS `dt` next steps, pause 1s, stop recording!
