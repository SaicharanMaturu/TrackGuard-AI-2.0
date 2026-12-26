# Exact 90-Second PowerPoint Speaking Script (`0:00 – 1:30`)

**Slides File:** [`TrackGuard_AI_2.0_Intro.pptx`](TrackGuard_AI_2.0_Intro.pptx) (`16:9`, 2 slides, presenter notes embedded on both slides)  
**Speaking Target:** ~`217` words (`90 seconds` at ~`140–145` words/minute — steady, clear, unhurried engineering delivery)

---

## Slide 1 — Project Introduction (`0:00 – 0:40`)

*Visual on screen: Problem overview cards on the left + 3-panel CV schematic on the right (`A` Naive IoU pan failure, `B` Masked LK/RANSAC state warp, `C` HSV/A6 + P1/NSA + 4.0s retention).*

### `0:00 – 0:18` | Opening & The Moving-Camera Problem (~49 words)

> "Hi, I'm Saicharan Maturu, a final-year B.Tech student, and this is **TrackGuard AI 2.0**, my submission for the RSKD Labs CV-2 task: *'Keep the ID: tracking from a moving camera.'* When a handheld or vessel camera pans or shakes, even stationary targets shift across image pixels between frames, causing overlap-only IoU gates to drop valid matches and spawn false IDs."

### `0:18 – 0:40` | Occlusion Challenge, Solution & Slide Transition (~51 words)

> "At the same time, crossing crowds and partial occlusions cause detection confidence to flicker below threshold, leading active tracks to grab neighboring boxes. In TrackGuard AI 2.0, I built a custom CPU tracker using masked optical-flow camera motion compensation, an 8-D Joseph Kalman filter with low-confidence NSA scaling, dual-region HSV clothing matching, and 4-second retention. **Let's look at the complete end-to-end architecture on Slide 2.**"

---

## Slide 2 — Detailed System Architecture (`0:40 – 1:30`)

*Advance to Slide 2 at `0:40`. Use your cursor smoothly left-to-right across Containers 1–3, then top-to-bottom through Predict -> CMC -> Association -> Lifecycle -> Return MP4.*

### `0:40 – 1:02` | Container Topology & Async API Intake (~44 words)

> "Notice the system uses **three** Docker containers: our React 18 TypeScript SPA, an Nginx gateway on port `8081`, and a single Python container hosting FastAPI, `JobManager`, third-party `YOLOX-Nano` CPU detection, and our custom `TrackGuardTracker`. Uploads validate the 20-second duration limit and queue onto background workers."

### `1:02 – 1:30` | Exact Tracking Execution Order & Desktop Transition (~73 words)

> "On every frame, `YOLOX-Nano` emits detections down to `0.20` with per-class NMS. Crucially, `BoxKalmanFilter.predict()` runs **first**, followed immediately by `CameraMotionEstimator`, which warps predicted states and covariances **before** matching. Association then steps through Stage 1a with the `0.65` A6 appearance veto, Stage 1b coasting rescue, tentative matching, and Stage 3b low-confidence recovery, while keeping misses frozen in size for 4 seconds. `ffmpeg` encodes the annotated H.264 video back to React. **Now let's switch to the live terminal and application.**"

---

## Delivery Cues
- **Slide transition (`0:38–0:40`):** Press `Right Arrow` / `Space` cleanly while finishing *"Let's look at the complete end-to-end architecture on Slide 2."*
- **Desktop transition (`1:28–1:30`):** Exit PowerPoint Presenter/Fullscreen (`Esc` cleanly or `Alt + Tab` directly onto pre-positioned PowerShell window) right after *"Now let's switch to the live terminal and application."*
