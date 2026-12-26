# TrackGuard AI 2.0 — Final Pre-Recording Checklist & Window Setup

---

## 1. Pre-Recording Environment Checks (Do Before Hitting Record)
- [ ] **Start Docker Desktop** on Windows (`Docker Engine` Linux pipe must be active — during our session check it was stopped, so launch Docker Desktop first and wait until green).
- [ ] **Verify Public Clone & Cache (`Option A — True Fresh Clone Demo` OR `Option B — Cached Checkout`):**
  - *Recommended:* Pre-pull/build `docker compose build` once beforehand in `D:\Documents\TrackGuard AI 2.0` so Docker base layers (`python:3.12-slim`, `node:22-alpine`, `nginx:1.27`) are warm locally, then `rm -rf D:\temp\tg2_demo` before recording so cloning `D:\temp\tg2_demo` and running `docker compose up --build -d` on screen executes fast (~`15–25 s`) and is 100% truthful! *(Also run `docker compose down` inside `D:\Documents\TrackGuard AI 2.0` first if running from `tg2_demo`, so container names `trackguard2-*` and port `:8081` don't conflict!)*
- [ ] **Warm up `pytest -q` once** beforehand (`51 passed`) so runtime imports/cache are fast when run live at `6:40`.
- [ ] **Turn ON Windows Do Not Disturb**, close unrelated apps/notifications, mute OBS Desktop Audio, test microphone (`-12` to `-6 dB`), set `1920x1080`, `110%` Chrome zoom (`Ctrl + Shift + B` hides bookmarks), `15 pt` PowerShell (`cls`), `15 pt` VS Code with Left Explorer collapsed (`Ctrl + B`).

---

## 2. Windows & Tabs to Have Ready (Exact Opening Order)

1. **PowerPoint (`TrackGuard_AI_2.0_Intro.pptx`):**
   - Open [`docs/video_preparation/TrackGuard_AI_2.0_Intro.pptx`](TrackGuard_AI_2.0_Intro.pptx) on Slide 1 in Slideshow / Fullscreen mode (or Presenter View on a second monitor — speaker notes are embedded in both slides!).
2. **PowerShell Terminal:**
   - Positioned right under PowerPoint (`Alt+Tab` target #1), working directory `D:\temp` (ready to `mkdir tg2_demo` + `git clone` or check `D:\Documents\TrackGuard AI 2.0` after `pytest`). Keep exact commands in notepad/clipboard or ready to run:
     ```powershell
     mkdir D:\temp\tg2_demo -Force | Out-Null; cd D:\temp\tg2_demo
     git clone -b trackguard-2.0 https://github.com/SaicharanMaturu/TrackGuard-AI-2.0.git repo
     cd repo
     docker compose up --build -d
     docker compose ps
     curl.exe http://localhost:8081/health
     ```
     And for Segment F (`6:40`):
     ```powershell
     cd "D:\Documents\TrackGuard AI 2.0"
     pytest -q
     ```
3. **Browser Tabs (`Google Chrome` or `Microsoft Edge`):**
   - **Tab 1:** `http://localhost:8081` (TrackGuard AI 2.0 dashboard — wait to refresh/load once `docker compose up` succeeds!).
   - *(Optional Tab 2 if needed)*: `http://localhost:8081/docs` (FastAPI Swagger UI).
   - Have File Explorer quick-access or upload picker pointed to `D:\Documents\TrackGuard AI 2.0\samples\` containing `mot17_05_moving_8s.mp4` and `invalid_not_a_video.txt`.
4. **VS Code Workspace (`D:\Documents\TrackGuard AI 2.0`) — Open Exact Tabs Left-to-Right:**
   1. `frontend/src/App.tsx` (lines `97–179`)
   2. `frontend/src/components/UploadStudio.tsx` (lines `129–263`, `782–837`)
   3. `gateway/nginx.conf` (`1–37`)
   4. `backend/app/main.py` (`43–55`, `85–157`)
   5. `backend/app/job_manager.py` (`134–243`, `263–282`)
   6. `trackguard/detector/yolox_onnx.py` (`34–63`, `146–209`)
   7. `trackguard/tracker/tracker.py` (`113–473`)
   8. `trackguard/tracker/kalman.py` (`50–151`)
   9. `trackguard/tracker/cmc.py` (`78–317`)
   10. `trackguard/tracker/association.py` (`58–345`)
   11. `trackguard/tracker/track.py` (`88–207`)
   12. `trackguard/video/processor.py` (`47–96`, `99–306`)
   13. `experiments/sequence_split.md`
   14. `README.md` (Rendered Markdown Preview: `Ctrl + Shift + V`, showing official 4-row table, `results/mot17_comparison_chart.png`, FRCNN vs YOLOX tables, and Limitations)
   15. `evidence/id_switch_summary.md` + `evidence/id_switch_examples/case1_mot17_04_gt85_id19_to_31.png`, `case2_mot17_11_gt14_id10_to_24.png`, `case3_mot17_05_gt36_id22_to_24.png`
   16. `WORKFLOW_COMPARISON_KEEP_THE_ID_VS_TRACKGUARD.md`

---

## 3. Clean Slide-to-Desktop Transition (`1:28 – 1:32`)
- Finish speaking the last words of Slide 2 (*"Now let's switch to the live terminal and application"*).
- Press **`Alt + Tab`** directly from fullscreen PowerPoint to **PowerShell** (do NOT waste time clicking minimize buttons while on camera!).
- Press `Esc` quietly later only when recording ends.

---

## 4. What to Avoid Showing (Critical Traps)
- **Never touch or display `D:\Documents\Trackguard AI` (`1.0`)** unless explaining `:8080` vs `:8081` — do not accidentally open `localhost:8080`!
- **Never claim `D:\Documents\TrackGuard AI 2.0` is a fresh clone** — if you run from an existing folder or cached build layers, say so explicitly and truthfully.
- **Never present `FRCNN` (`50.92` / `53.02`), `YOLOX-Nano` (`32.99`), and `Claude + Keep the ID` metrics in the same table or imply Candidate E was run on `MOT17-04/11`.**
- **Never claim `case1..3` (`GT 85`, `GT 14`, `GT 36`) are completely solved** — state clearly that `A6` cut overall ID switches while those 3 specific targets still switch under diagnostic `v2_video()` runs.
- **Never expose secrets, API keys, personal chats, notification popups, or `node_modules`/`.venv`/dataset bloat folders.**

---

## 5. How to Finish Confidently (`6:55 – 7:20`)
- Keep eye line/voice calm and steady through Segment G: state the **5 concrete limitations** like a research engineer owning known edge cases (dark clothing HSV collapse, 2D affine 3D parallax, `416x416` night recall, `>4.0 s` deletion, fixed `dt=1.0`), name the **2 sharpest next improvements** (lightweight CPU ONNX ReID on ambiguous crossings + timestamp `dt`), hold cleanly on the bottom of `README.md` or the architecture visual for 1 second after *"Thank you for reviewing TrackGuard AI 2.0."*, then stop recording cleanly (target total `7:15 – 7:30`).
- Verify audio sync and full readability on the exported `.mp4` playback before uploading as an unlisted public link (no sign-in required).
