# TrackGuard AI 2.0 — Three Ground-Truth Verified ID-Switch Before-and-After Analyses

Every frame and trajectory ID below is extracted directly from real TrackEval prediction outputs (`.txt`) matched against official `MOT17Labels` ground-truth boxes (`IoU >= 0.50`) and rendered onto official MOT17 preview frames (`-FRCNN-raw.webm`).

**Visual legend:** **Yellow outline** = ground-truth bounding box (`gt/gt.txt`); **Green box + white-on-black pill** = preserved or pre-switch track ID; **Orange/Red box + white-on-black pill** = reassigned track ID after a switch; **Gray boxes** = neighboring tracks.

---

## Example 1 — `MOT17-04-FRCNN` (Held-Out Still Street Camera, `GT 85`)

- **Before (`mot17_04_gt85_before.png`):** `TrackGuard 1.0 (+CMC)` — `F36 (ID 19) -> F52 (ID 21)`, **gap = 16 frames (`0.53 s`)**.
- **After (`mot17_04_gt85_after.png`):** `TrackGuard 2.0 (v2())` — `F36 (ID 19) -> F53 (ID 31)`, **gap = 17 frames (`0.57 s`)**.
- **Outcome Classification:** **REMAINED on `GT 85` (Aggregate Sequence IDSW Reduced `68 -> 32 -> 29`)**.

### What Happened & Technical Root Cause
1. At `F36`, pedestrian `GT 85` (`[410, 66, 51, 165]`) was tracked by `ID 19` (`IoU = 0.58`), overlapping nearby pedestrian `GT 89` (`IoU(ID 19, GT 89) = 0.52`).
2. Between `F37` and `F51`, `GT 85` became partially occluded behind `GT 89` while `GT 89` retained clean detections. Because `TrackGuard 1.0` and `2.0 v2()` Stage-1a association uses purely geometric cost (`0.65 IoU + 0.25 dist + 0.10 scale`), active `ID 19` stayed attached to `GT 89` (`IoU = 0.89`).
3. When `GT 85` regained a strong detection at `F52–F53` (`conf = 0.991`), it spawned a new track (`ID 21` in `1.0`; `ID 31` in `2.0`).
4. **Effect of Improvement:** Enabling Stage-1a HSV crossing vetoing (`A6`, `stage1a_refuse_thresh = 0.65` in `v2_candidate()`) cuts total `MOT17-04` ID switches from `68` (`1.0`) to `32` (`v2()`) and `29` (`v2_candidate()`), though `GT 85` itself still switches when crossing histograms stay close (`sim >= 0.65`) or under `v2_video()`.

---

## Example 2 — `MOT17-11-FRCNN` (Held-Out Forward-Moving Corridor, `GT 14`)

- **Before (`mot17_11_gt14_before.png`):** `TrackGuard 1.0 (+CMC)` — `GT 14` suffered **4 ID switches**: `F83 (ID 10) -> F85 (ID 1)`, `F314 (ID 1) -> F338 (ID 28)`, `F355 (ID 28) -> F356 (ID 19)`, and `F616 (ID 19) -> F633 (ID 36)`.
- **After (`mot17_11_gt14_after.png`):** `TrackGuard 2.0 (v2())` — **`F83->F85` and `F355->F356` PREVENTED** (`ID 10` held across `F80–F314`); `F314 (ID 10) -> F338 (ID 24)` **REMAINED** under prolonged foreground occlusion (4 -> 2 switches on `GT 14`).
- **Outcome Classification:** **REDUCED (`4 -> 2` switches on `GT 14`; `F83->F85` PREVENTED; sequence IDSW `74 -> 48 -> 31` with A6)**.

### What Happened & Technical Root Cause
1. At `F84`, `GT 14` missed one frame during forward camera motion. Under `TrackGuard 1.0 (+CMC)`, geometric prediction/association reassigned `GT 14` at `F85` from `ID 10` to `ID 1`.
2. In `TrackGuard 2.0 (v2())`, **Fast CMC + `freeze_size_on_miss` + Stage-1b HSV coasting recovery** held `ID 10` cleanly across `F84` (`F85: ID 10`), and also eliminated the `F355->F356` switch.
3. At `F315–F337`, a dark-clothed shopper occluded `GT 14` for `24` frames (`0.80 s`). Because `GT 14` dropped below `min_det_confidence = 0.50` while active `ID 10` matched the passerby without Stage-1a HSV checking in `v2()`, `GT 14` spawned `ID 24` at `F338` (`A6 = 0.65` cuts total `MOT17-11` IDSW further to `31`, HOTA `45.59 -> 52.93`).

---

## Example 3 — `MOT17-05-FRCNN` (Moving Panning Street Camera, `GT 36`)

- **Before (`mot17_05_gt36_before.png`):** `TrackGuard 1.0 (+CMC)` — `F329 (ID 19) -> F330 (ID 11)` (**1-frame panning crowd switch**; `1.0` without CMC also flipped twice at `F318->321`).
- **After (`mot17_05_gt36_after.png`):** `TrackGuard 2.0 (P1 + P4)` — **`F329->F330` HELD cleanly (`ID 24` kept across `F311–F331`)**, whereas an earlier crossing hijack at `F305 (ID 22) -> F311 (ID 24)` **REMAINED** (`YOLOX-Nano` Candidate E also switches `ID 45 -> ID 46` at `F302->F304`).
- **Outcome Classification:** **REDUCED late panning switch at `F329–F330` (PREVENTED vs `1.0 +CMC`); `F305->F311` Stage-1a switch REMAINED**.

### What Happened & Technical Root Cause
1. Between `F329` and `F330` (`MOT17-05` panning street crowd), `TrackGuard 1.0 (+CMC)` lost continuity on `GT 36` and swapped `ID 19 -> ID 11`. Under `TrackGuard 2.0`, Fast CMC (`94–107` RANSAC inliers), `freeze_size_on_miss`, and guarded `P1` low-confidence recovery maintained `ID 24` steadily across `F311–F331`.
2. Earlier at `F306`, `GT 36` dipped below `0.50` confidence (`0.79`-IoU detection existed in `[0.20, 0.50)`), while adjacent pedestrian `GT 33` matched active `ID 22` in **Stage 1a** (`IoU = 0.82`) before **Stage 3b (`P1`)** could run. `GT 36` then initialized `ID 24` (`F307–F311`).
3. Promoting `A6` (`stage1a_refuse_thresh = 0.65`) + low-conf `NSA` (`< 0.50`) into **Candidate E (`v2_video()`)** cuts combined MOT17-dev `YOLOX-Nano` IDSW from `175` to `144` (`HOTA 30.34 -> 32.99`), though high-confidence neighbor steals in Stage 1a with similar appearance remain a documented limitation.
