# TrackGuard AI 2.0 — ID-Switch Evidence Audit & Before-and-After Analysis

Every frame, track ID, and IoU measurement below is extracted directly from saved TrackEval prediction files (`.txt`) matched against official `MOT17Labels` ground-truth boxes (`gt/gt.txt`, `IoU >= 0.50`) and rendered onto official MOT17 preview frames (`-FRCNN-raw.webm`).

**Visual legend:** **Yellow outline** = ground-truth bounding box; **Green box + white-on-black pill** = preserved or initial track ID; **Orange/Red box + white-on-black pill** = switched track ID; **Gray boxes** = neighboring active tracks.

---

## Part 1 — Three Verified `FIXED` Before-and-After Examples (`0` Remaining Switches)

All three targets below switched identities in the baseline run and stayed **100% switch-free (`0` switches across the entire sequence)** in the improved tracker on the **exact same frame pairs**:

### Example 1 (`MOT17-04-FRCNN` — Held-Out Still Street Camera, `GT 83`) — **FIXED**
- **Comparison:** `TrackGuard 1.0 (+CMC)` vs `TrackGuard 2.0 (v2())` ([`results/v2/heldout_1_0_vs_2_0/`](../../results/v2/heldout_1_0_vs_2_0/heldout_1_0_vs_2_0.json))
- **Frames Compared:** `F543` and `F590` (**gap = 47 frames = `1.57 s`** at `30 FPS`, foreground pedestrian `94x279` px)
- **Before (`mot17_04_gt83_before.png`):** Baseline `1.0` tracked `GT 83` as **`ID 5`** (`F543`, `IoU = 0.945`), missed `46` frames during occlusion (`F544–F589`, exceeding `max_age = 30`), deleted `ID 5`, and assigned **`ID 41`** on reappearance at `F590` (`IoU = 0.642`) — **ID switch (`5 -> 41`)**.
- **After (`mot17_04_gt83_after.png`):** Improved `2.0 (v2())` tracked `GT 83` as **`ID 5`** at `F543` (`IoU = 0.945`), kept `ID 5` alive via **`max_lost_seconds = 4.0 s`** and **`freeze_size_on_miss`**, and re-associated **`ID 5`** via Stage-1b HSV recovery at `F590` (`IoU = 0.641`) — **`0` switches across `1,050` frames**.

### Example 2 (`MOT17-11-FRCNN` — Held-Out Forward-Moving Corridor, `GT 33`) — **FIXED**
- **Comparison:** `TrackGuard 1.0 (+CMC)` vs `TrackGuard 2.0 (v2())` ([`results/v2/heldout_1_0_vs_2_0/`](../../results/v2/heldout_1_0_vs_2_0/heldout_1_0_vs_2_0.json))
- **Frames Compared:** `F719` and `F737` (**gap = 18 frames = `0.60 s`** at `30 FPS`, pedestrian `135x362 -> 155x441` px)
- **Before (`mot17_11_gt33_before.png`):** Baseline `1.0 (+CMC)` suffered `2` switches on `GT 33`, losing **`ID 33`** at `F719` (`IoU = 0.920`) and switching to **`ID 31`** at `F737` (`IoU = 0.895`) and later `ID 38` (`F777`) as the forward-moving corridor camera shifted scale and occluders passed.
- **After (`mot17_11_gt33_after.png`):** Improved `2.0 (v2())` tracked `GT 33` as **`ID 34`** (`F719`, `IoU = 0.918`), bridged the occlusion cleanly with Fast CMC + size freezing, re-acquired at `F736` (`ID 34`, `IoU = 0.840`), and held **`ID 34`** at `F737` (`IoU = 0.841`) — **`0` switches across `900` frames**.

### Example 3 (`MOT17-05-FRCNN` — Moving Panning Street Camera, `GT 52`) — **FIXED**
- **Comparison:** `YOLOX-Nano` Variant A (`v2_video_baseline`) vs Promoted **Candidate E** (`v2_video()`, `A6 = 0.65` + `NSA < 0.50`) ([`results/v2/phase5c_low_conf_nsa/`](../../results/v2/phase5c_low_conf_nsa/phase5c_comparison.json))
- **Frames Compared:** `F515` and `F531` (**gap = 16 frames = `1.14 s`** at `14 FPS`, pedestrian `92x321 -> 96x318` px)
- **Before (`mot17_05_gt52_before.png`):** Baseline Variant A tracked `GT 52` as **`ID 58`** (`F515`, `IoU = 0.526`) during a foreground coat/bag occlusion (`F516–F530`) and re-initialized **`ID 69`** at `F531` (`IoU = 0.919`) — **ID switch (`58 -> 69`)**.
- **After (`mot17_05_gt52_after.png`):** Promoted Candidate E tracked `GT 52` as **`ID 55`** (`F515`, `IoU = 0.526`), protected active IDs from geometric hijack via `A6` + low-conf `NSA (< 0.50)`, re-matched at `F530` (`IoU = 0.836`), and held **`ID 55`** at `F531` (`IoU = 0.951`) — **`0` switches across `837` frames**.

---

## Part 2 — Honest Audit of Earlier Failure Cases (Kept Strictly as Failure Analysis)

The three original failure-case panels ([`evidence/id_switch_summary.md`](../id_switch_summary.md), `case1..case3_*.png`) were audited against raw `gt.txt` and prediction outputs and are explicitly documented below as **remaining failure cases**, **not** as solved examples:

| Audited Case | Baseline IDs | Improved IDs | Audit Classification | Honest Explanation |
|---|---|---|---|---|
| `MOT17-04 GT 85` (`1.0` vs `2.0 v2()`) | `F36: 19 -> F52: 21` | `F36: 19 -> F53: 31` | **C. NOT IMPROVED** | Similar clothing histograms (`sim >= 0.65`) allow geometric Stage 1a to stay locked on neighbor `GT 89`; aggregate `04` IDSW improved (`68->32->29` w/ A6), yet `GT 85` still switches. |
| `MOT17-11 GT 14` (`1.0` vs `2.0 v2()`) | `4` switches (`F83->85: 10->1`, `F314->338`, `F355->356`, `F616->633`) | `2` switches (`F85` kept `10`; `F314->338: 10->24`, `F616->633: 24->33`) | **B. IMPROVED BUT NOT FIXED** | Fast CMC + Stage 1b fixed `F83->85` and `F355->356` (`4 -> 2` switches on `GT 14`), but prolonged `24`-frame foreground shopper occlusion at `F314->338` still caused a switch. |
| `MOT17-05 GT 36` (`1.0 +CMC` vs `2.0 P1+P4`) | `1` switch (`F329->330: 19->11`) | `1` switch (`F305->311: 22->24`; `F330` kept `24`) | **C. NOT IMPROVED** *(prior frame pairing `F329/330` vs `F311/330` was **D. INVALID COMPARISON**)* | Even though `F330` held `ID 24`, a Stage-1a high-conf neighbor steal occurred earlier at `F305->F311` (`1 -> 1` switch on `GT 36`; `YOLOX A -> E` also switched at `F302->F304`). |
