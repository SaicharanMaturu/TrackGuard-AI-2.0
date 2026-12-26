# TrackGuard AI 2.0 — Complete 5–8 Minute Speaking Script (`0:00 – 7:20`)

**Format:** Continuous, verbatim screen-recording script (~`1,040` words at calm `140–145` words/minute -> `7:20`).  
**Companion Deck:** [`FIRST_90S_SPEAKING_SCRIPT.md`](FIRST_90S_SPEAKING_SCRIPT.md) (`0:00–1:30` matches Slide 1 & Slide 2 presenter notes word-for-word).

---

## PART 1 — PowerPoint Opening (`0:00 – 1:30`)

### `0:00 – 0:40` | Slide 1 — Project Introduction (`TrackGuard_AI_2.0_Intro.pptx`)

> `[0:00 – 0:18]` Hi, I'm Saicharan Maturu, a final-year B.Tech student, and this is **TrackGuard AI 2.0**, my submission for the RSKD Labs CV-2 task: *"Keep the ID: tracking from a moving camera."* When a handheld or vessel camera pans or shakes, even stationary targets shift across image pixels between frames, causing overlap-only IoU gates to drop valid matches and spawn false IDs.
>
> `[0:18 – 0:40]` At the same time, crossing crowds and partial occlusions cause detection confidence to flicker below threshold, leading active tracks to grab neighboring boxes. In TrackGuard AI 2.0, I built a custom CPU tracker using masked optical-flow camera motion compensation, an 8-D Joseph Kalman filter with low-confidence NSA scaling, dual-region HSV clothing matching, and 4-second retention. **Let's look at the complete end-to-end architecture on Slide 2.**

### `0:40 – 1:30` | Slide 2 — Detailed System Architecture (`TrackGuard_AI_2.0_Intro.pptx`)

> `[0:40 – 1:02]` Notice the system uses **three** Docker containers: our React 18 TypeScript SPA, an Nginx gateway on port `8081`, and a single Python container hosting FastAPI, `JobManager`, third-party `YOLOX-Nano` CPU detection, and our custom `TrackGuardTracker`. Uploads validate the 20-second duration limit and queue onto background workers.
>
> `[1:02 – 1:30]` On every frame, `YOLOX-Nano` emits detections down to `0.20` with per-class NMS. Crucially, `BoxKalmanFilter.predict()` runs **first**, followed immediately by `CameraMotionEstimator`, which warps predicted states and covariances **before** matching. Association then steps through Stage 1a with the `0.65` A6 appearance veto, Stage 1b coasting rescue, tentative matching, and Stage 3b low-confidence recovery, while keeping misses frozen in size for 4 seconds. `ffmpeg` encodes the annotated H.264 video back to React. **Now let's switch to the live terminal and application.**

---

## PART 2 — Live Desktop Walkthrough (`1:30 – 7:20`)

### `1:30 – 2:25` | Segment A — Fresh-Clone Startup *(Assignment Point 1: Start It)*

*(Action: Switch to PowerShell in clean temp directory `D:\temp\tg2_demo` where `git clone -b trackguard-2.0 https://github.com/SaicharanMaturu/TrackGuard-AI-2.0.git` runs or just finished -> run `docker compose up --build -d`, `docker compose ps`, `curl.exe http://localhost:8081/health` -> `Alt+Tab` to Chrome `http://localhost:8081`.)*

> "Switching to PowerShell, here is the public repository `SaicharanMaturu/TrackGuard-AI-2.0` with branch `trackguard-2.0` set as default. Starting from a clean checkout of this repository — with Docker's base image layers cached locally so the build completes quickly on camera — one command, `docker compose up --build -d`, builds and launches all three CPU containers.
>
> Checking `docker compose ps`, `trackguard2-tracker` is healthy alongside `gateway` and `frontend`. We expose port `8081` so TrackGuard 2.0 can run safely alongside my preserved 1.0 baseline on `8080`. Hitting `/health` returns `ready: true`, version `2.0.0`, `tracker_mode: v2_video_cmc_appearance_p1_p4_a6_low_nsa`, and `YOLOX-Nano` on `onnxruntime`. In Chrome at `http://localhost:8081`, the top status chip confirms `Connected`."

### `2:25 – 3:25` | Segment B — Normal Moving-Camera Sample *(Assignment Point 2: Use It)*

*(Action: Select `samples/mot17_05_moving_8s.mp4`, verify `TRACKGUARD AI 2.0 — CMC ENABLED`, click `Start Tracking`, watch progress bar -> play `Annotated Hero` -> toggle `Side-by-Side Sync` -> scroll to KPIs & Identity Registry -> click row `#1`.)*

> "Let's test a valid clip first. In `Upload Studio`, I'll pick the bundled 8-second `MOT17-05` street clip — `112` frames at `14 FPS`, filmed from a handheld panning camera. I'll keep **`TRACKGUARD AI 2.0 — CMC ENABLED`** selected, which runs our promoted Candidate E configuration, and click **Start Tracking**.
>
> The upload returns HTTP `202` immediately while FastAPI queues background CPU execution and the page polls `/track/{job_id}` every half second without freezing. Processing finishes cleanly, outputting an H.264 MP4.
>
> Playing **Annotated Hero**, and switching briefly to **Side-by-Side Sync**, you can compare the raw panning footage directly against stabilized bounding boxes and motion trails across multiple classes: pedestrians, cars, and a bicycle. Below, the Analytics Workbench summarizes throughput, CMC compensations vs. fallbacks, and low-confidence `P1` recoveries. In the **Identity Registry**, out of `13` confirmed tracks, pedestrians **`#1`** and **`#3`** keep persistent IDs across all `112` frames from `0.0 s` to `7.93 s`. Clicking `#1` highlights its X/Y path in the zoomable Trajectory Viewer and lets you download MP4, CSV, or JSON results."

### `3:25 – 3:55` | Segment C — Invalid Input Handling *(Assignment Point 2: Bad Input)*

*(Action: Click `Back to Upload`, drag/drop `samples/invalid_not_a_video.txt`, pause 2s on error, then click `Remove`.)*

> "Now let's test invalid input. Dropping `samples/invalid_not_a_video.txt` immediately triggers **`Unsupported file type (.txt)`** in the Upload Studio and disables **Start Tracking**. On the server side, [`validate_video_file`](../../trackguard/video/processor.py) also enforces OpenCV stream decoding, non-empty frames, and the 20-second clip duration limit with clear HTTP `400` JSON errors, separate from the `100 MB` streaming size cap that returns HTTP `413`. Let's click **Remove**."

### `3:55 – 5:20` | Segment D — Tracing One Request Through Code *(Assignment Point 3: How It Works)*

*(Action: Step left-to-right across the pre-opened VS Code tabs listed in [`CODE_NAVIGATION_GUIDE.md`](CODE_NAVIGATION_GUIDE.md).)*

> "Let's trace that exact upload request through the code. In `frontend/src/App.tsx`, `handleUploadSubmit` posts the `FormData` file and `mode` to `/track`, then `startPolling` queries every `500 ms`. Traffic passes through `gateway/nginx.conf` to `backend/app/main.py`, where `create_tracking_job` checks the `100 MB` cap and calls `validate_video_file` in `trackguard/video/processor.py` before calling `JobManager.create_job`.
>
> `JobManager` in `backend/app/job_manager.py` runs two background worker threads, persists atomic JSON metadata under `jobs/` so restarts recover cleanly, and prunes records past `50` jobs. Inside `process_video`, `YOLOXOnnxDetector.detect` runs third-party `YOLOX-Nano` at `416x416` with per-class NMS down to `0.20` confidence.
>
> Passing those detections into `TrackGuardTracker.step` inside `trackguard/tracker/tracker.py`, detections split into `>= 0.50` high-confidence boxes — for which `extract_clothing_histograms` builds `72`-D HSV torso-and-legs vectors — and `[0.20, 0.50)` low-confidence candidates.
>
> Next, `BoxKalmanFilter.predict` in `kalman.py` advances our `8`-D state `[cx, cy, w, h, vx, vy, vw, vh]` first. Crucially, `CameraMotionEstimator.estimate` in `cmc.py` then runs **after** prediction and **before** association: masking foreground boxes, tracking Shi-Tomasi corners with pyramidal optical flow (`fast_mode` corner reuse and selective backward flow checks), fitting a 4-DOF RANSAC partial affine transform, and applying `apply_camera_motion` unless safety gates or the `0.4`-pixel stationary deadband fall back to identity.
>
> In `association.py`, `build_cost_matrix` blends `0.65` IoU loss, `0.25` normalized center distance, and `0.10` scale mismatch with class compatibility and Hungarian assignment (`linear_sum_assignment`). `step()` resolves Stage 1a active tracks with the `0.65` A6 appearance hijack veto, Stage 1b coasting tracks via `Pass A (0.75)` and wide-radius `Pass B (0.85)`, Stage 2 tentative tracks, Stage 3b (`P1`) `[0.20, 0.50)` matching at `IoU >= 0.40` — where `kalman.py` `_measurement_cov` applies NSA noise scaling `< 0.50` without resetting `time_since_update` — and Step 4 (`P4`) duplicate-birth suppression. Missed tracks in `track.py` freeze `vw, vh` to zero and expire after `4.0` seconds. Finally, `_draw_annotations` and `ffmpeg` output H.264 MP4 and `serialize_job` serves URLs and track metadata back to React."

### `5:20 – 6:25` | Segment E — Benchmarks, Splits & Three ID Switches *(Assignment Point 4a: What You Did)*

*(Action: Switch to `experiments/sequence_split.md`, `README.md` Preview tables, and `evidence/id_switch_summary.md` + `case1..3` PNGs.)*

> "To keep evaluation fair, `experiments/sequence_split.md` was committed in `dc9bdb3` before any tuning: `MOT17-02` and `05` for tuning, and `MOT17-04` and `11` held out.
>
> On the official four-row single-variable `-FRCNN` table in `README.md`, measured on my 16-CPU Windows 11 laptop, `1.0` CMC left still `MOT17-04` identically safe at `47.63` HOTA and `68` ID switches, while moving `MOT17-11` gained `+1.22` HOTA (`39.38 -> 40.60`), with a `-0.55` IDF1 trade-off (`41.91 -> 41.36`) due to 3D corridor depth parallax.
>
> Keeping protocols strictly separated: across multi-round FRCNN `04+11` follow-ups, we honestly rejected `guard_c3_unlim` (`46.48` HOTA, `149` IDSW, regressed `MOT17-11`), whereas TrackGuard `2.0` `v2()` lifted FRCNN held-out HOTA to `50.92` (`80` IDSW), and `v2_candidate()` with `A6` reached `53.02` HOTA (`60` IDSW) — noting `04/11` saw four milestone rounds. Separately, using the application's actual CPU `YOLOX-Nano` detector at `0.20` on dev clips `05/09/10`, unrestricted NSA increased ID switches (`175 -> 187`, rejected), while promoting **Candidate E** into `v2_video()` lifted HOTA from `30.34` to `32.99`, IDF1 from `38.20` to `42.65`, and cut ID switches `175 -> 144`. Note `Candidate E` has not been run on held-out `MOT17-04/11`, and `FRCNN` scores must never be mixed with `YOLOX-Nano`.
>
> Finally, `evidence/id_switch_summary.md` verifies three active ground-truth ID switches — `MOT17-04 GT 85` (`ID 19 -> 31`), `MOT17-11 GT 14` (`10 -> 24`), and `MOT17-05 GT 36` (`22 -> 24`), caused by crossing geometry hijacks and Stage 1a stealing before `P1`. While `A6` cut aggregate switches, diagnostic `v2_video()` re-runs confirm those three specific targets still switch."

### `6:25 – 6:55` | Segment F — AI Workflows & Verification Proof *(Assignment Point 4b: AI Tools & Checks)*

*(Action: Show `WORKFLOW_COMPARISON_KEEP_THE_ID_VS_TRACKGUARD.md`, then PowerShell running `pytest -q`.)*

> "For transparent AI usage: I developed this submission across two AI-assisted workflows documented in [`WORKFLOW_COMPARISON_KEEP_THE_ID_VS_TRACKGUARD.md`](../../WORKFLOW_COMPARISON_KEEP_THE_ID_VS_TRACKGUARD.md) — **Workflow A (`Claude + Keep the ID`)** and **Workflow B (`Antigravity + TrackGuard AI`)**. AI tools assisted with modular refactoring, React dashboard engineering, and diagnostics. I evaluated `Claude + Keep the ID`'s `freeze_size`, seconds retention, HSV split, and JSON persistence alongside `TrackGuard AI`'s Joseph Kalman stability and static-safe CMC deadband, integrating the strongest verified pieces into TrackGuard AI 2.0 while rejecting over-fitted FRCNN thresholds (`0.95`). Running `pytest -q` right here confirms all **`51` unit and integration tests pass**, complementing `TrackEval` runs, `tsc`/`vite` builds, and public Docker clone verification."

### `6:55 – 7:20` | Segment G — Limitations, Future Work & Closing *(Assignment Point 5: What Still Fails)*

*(Action: Scroll to `2-Second Occlusion & Limitations` in `README.md` Preview.)*

> "Five honest limitations remain today: first, 72-D HSV histograms struggle when crossing people wear dark coats; second, 4-DOF planar affine CMC leaves 3D depth parallax uncorrected; third, `416x416` `YOLOX-Nano` misses small nighttime pedestrians (`MOT17-10` recall `31.55%`); fourth, occlusions longer than `4.0` seconds expire permanently; and fifth, `process_video()` steps Kalman prediction at fixed `dt = 1.0`. Next, I would add a tiny CPU ONNX ReID head triggered on ambiguous crossings and drive Kalman `dt` directly from frame timestamps. Thank you for reviewing TrackGuard AI 2.0."
