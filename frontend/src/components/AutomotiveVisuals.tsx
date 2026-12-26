import React, { useState } from "react";

export type VehicleType =
  | "sedan"
  | "suv"
  | "hatchback"
  | "bus"
  | "truck"
  | "motorcycle"
  | "bicycle"
  | "person";

interface VehicleSilhouetteProps {
  type: VehicleType | string;
  size?: number;
  className?: string;
}

/**
 * Crisp neon-contour vector silhouettes for vehicles & traffic classes.
 * Lightweight pure SVG (no raster assets), tuned for midnight navy dark surfaces.
 */
export function VehicleSilhouetteIcon({
  type,
  size = 20,
  className,
}: VehicleSilhouetteProps) {
  const normalized = (type || "sedan").toLowerCase();

  if (normalized === "person" || normalized === "pedestrian") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="14" cy="6.5" r="2.75" />
        <path d="M9.5 14.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4v3.2h-2l-.8 6.8h-3.4l-.8-6.8h-2v-3.2Z" />
      </svg>
    );
  }

  if (normalized === "suv") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M3 16.5v-4.2c0-.9.5-1.7 1.3-2l3.8-1.2 3.2-4.1c.5-.6 1.2-1 2-1h11.6c1 0 1.9.5 2.4 1.3l3.1 4.6 1.8.8c.5.3.8.8.8 1.4v4.4h-3.1" />
        <path d="M12.5 16.5h11M3 16.5h3.5M12.5 6.5h9.5l2.2 3.2H10.2l2.3-3.2Z" />
        <circle cx="9.5" cy="17" r="2.75" />
        <circle cx="26.5" cy="17" r="2.75" />
      </svg>
    );
  }

  if (normalized === "hatchback") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M3.5 16.5v-3.6c0-.8.5-1.6 1.3-1.9l4.2-1.4 3.5-4.3c.6-.7 1.4-1.1 2.3-1.1h7.6c1.2 0 2.3.7 2.8 1.8l2.1 4.1 3.5 1.1c.7.2 1.2.9 1.2 1.7v3.6h-2.9" />
        <path d="M12.2 16.5h11.6M3.5 16.5h3.2M13.5 6.5h7.8l1.6 3.2h-11l1.6-3.2Z" />
        <circle cx="9.5" cy="17" r="2.65" />
        <circle cx="26.5" cy="17" r="2.65" />
      </svg>
    );
  }

  if (normalized === "bus") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <rect x="3" y="4.5" width="30" height="12" rx="2.4" />
        <path d="M3 11.5h30M9 4.5v7M16.5 4.5v7M24 4.5v7" />
        <circle cx="9.5" cy="17.5" r="2.4" />
        <circle cx="26.5" cy="17.5" r="2.4" />
      </svg>
    );
  }

  if (normalized === "truck") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M2.5 5.5h20v11h-20z" />
        <path d="M22.5 8.5h6.2c.8 0 1.6.4 2 1.1l2.8 3.6v3.3h-11v-8Z" />
        <circle cx="8.5" cy="17.3" r="2.5" />
        <circle cx="27.5" cy="17.3" r="2.5" />
      </svg>
    );
  }

  if (normalized === "motorcycle") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="8.5" cy="16.5" r="3.4" />
        <circle cx="27.5" cy="16.5" r="3.4" />
        <path d="M8.5 16.5 14 10h6.5l4.2 3.2 2.8 3.3M20.5 10l2.2-3.5H26" />
        <path d="M13 13.5h8.5" />
      </svg>
    );
  }

  if (normalized === "bicycle") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="8.5" cy="16.5" r="3.5" />
        <circle cx="27.5" cy="16.5" r="3.5" />
        <path d="M8.5 16.5 15 9.5h7l-4.5 7h-9ZM22 9.5l5.5 7M13.5 7.5h3.2M21 7.5h3" />
      </svg>
    );
  }

  // Default: sleek futuristic Sedan silhouette (also used for generic "car")
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 16.5v-3c0-.9.5-1.7 1.3-2.1l4.4-1.5 3.6-4.1c.6-.7 1.5-1.1 2.4-1.1h7.8c1 0 2 .5 2.6 1.3l3.1 3.9 3.6 1.2c.8.3 1.2 1 1.2 1.8v3.6h-3" />
      <path d="M12.2 16.5h11.6M3 16.5h3.6M13.2 6.8h8.6l2.1 2.9H10.6l2.6-2.9Z" />
      <circle cx="9.4" cy="17" r="2.65" />
      <circle cx="26.6" cy="17" r="2.65" />
    </svg>
  );
}

type CockpitScene = "highway" | "crossing" | "harbor";

const SCENE_PRESETS: Record<
  CockpitScene,
  {
    badge: string;
    cmcDelta: string;
    inliers: string;
    caption: string;
    targets: {
      id: string;
      label: string;
      type: VehicleType;
      color: string;
      x: number;
      y: number;
      w: number;
      h: number;
      path: string;
    }[];
  }
> = {
  highway: {
    badge: "CMC: PAN +14.2px · A6 ACTIVE",
    cmcDelta: "dx +14.2  dy -1.8 px",
    inliers: "194 RANSAC inliers · 0.21 px",
    caption: "Multi-lane moving dashcam · SUV, Sedan & Moto ID lock",
    targets: [
      {
        id: "#01",
        label: "SUV",
        type: "suv",
        color: "#00E5FF",
        x: 42,
        y: 88,
        w: 112,
        h: 70,
        path: "M 22 152 Q 60 132 98 122",
      },
      {
        id: "#04",
        label: "SEDAN",
        type: "sedan",
        color: "#10E3B2",
        x: 194,
        y: 94,
        w: 108,
        h: 64,
        path: "M 176 154 Q 214 134 248 124",
      },
      {
        id: "#07",
        label: "MOTO",
        type: "motorcycle",
        color: "#8B5CF6",
        x: 318,
        y: 110,
        w: 84,
        h: 58,
        path: "M 304 166 Q 332 146 358 136",
      },
    ],
  },
  crossing: {
    badge: "HSV VETO 0.65 · NSA < 0.50",
    cmcDelta: "dx -9.6  dy +0.9 px",
    inliers: "162 RANSAC inliers · 0.28 px",
    caption: "Crowded crossing · Hatch, Bus & Pedestrian occluded recovery",
    targets: [
      {
        id: "#02",
        label: "BUS",
        type: "bus",
        color: "#FF5B77",
        x: 36,
        y: 78,
        w: 122,
        h: 74,
        path: "M 24 148 C 52 132, 74 124, 96 116",
      },
      {
        id: "#05",
        label: "PERSON",
        type: "person",
        color: "#00E5FF",
        x: 196,
        y: 92,
        w: 72,
        h: 74,
        path: "M 192 162 C 210 144, 224 136, 234 126",
      },
      {
        id: "#09",
        label: "HATCH",
        type: "hatchback",
        color: "#FFB020",
        x: 288,
        y: 98,
        w: 112,
        h: 64,
        path: "M 278 158 Q 312 138 346 128",
      },
    ],
  },
  harbor: {
    badge: "4.0S COAST · P1 + P4 GUARD",
    cmcDelta: "dx +6.4  dy +2.1 px",
    inliers: "148 RANSAC inliers · 0.31 px",
    caption: "Mixed corridor telemetry · Truck, Bicycle & Fleet class gates",
    targets: [
      {
        id: "#03",
        label: "TRUCK",
        type: "truck",
        color: "#3B82F6",
        x: 40,
        y: 82,
        w: 124,
        h: 72,
        path: "M 28 150 Q 68 128 102 118",
      },
      {
        id: "#06",
        label: "BICYCLE",
        type: "bicycle",
        color: "#FFB020",
        x: 192,
        y: 102,
        w: 92,
        h: 60,
        path: "M 182 158 Q 214 140 240 132",
      },
      {
        id: "#11",
        label: "SEDAN",
        type: "sedan",
        color: "#10E3B2",
        x: 300,
        y: 92,
        w: 104,
        h: 64,
        path: "M 290 152 Q 324 134 352 124",
      },
    ],
  },
};

/**
 * Interactive Automotive AI Vision Cockpit widget for the Overview Hero stage.
 * Uses pure vector vehicle silhouettes, radar rings, motion paths, and corner reticles.
 */
export function HeroCockpitRadarStage() {
  const [scene, setScene] = useState<CockpitScene>("highway");
  const current = SCENE_PRESETS[scene];

  return (
    <div className="cockpit-widget" aria-label="Automotive AI Tracking Visualization">
      <div className="cockpit-widget-head">
        <div className="cockpit-scene-tabs" role="tablist" aria-label="Preview tracking scenario">
          <button
            type="button"
            role="tab"
            aria-selected={scene === "highway"}
            className={`cockpit-tab ${scene === "highway" ? "active" : ""}`}
            onClick={() => setScene("highway")}
          >
            Highway Pan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scene === "crossing"}
            className={`cockpit-tab ${scene === "crossing" ? "active" : ""}`}
            onClick={() => setScene("crossing")}
          >
            Crossing
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scene === "harbor"}
            className={`cockpit-tab ${scene === "harbor" ? "active" : ""}`}
            onClick={() => setScene("harbor")}
          >
            Mixed Fleet
          </button>
        </div>

        <span className="cockpit-live-badge mono">CANDIDATE E</span>
      </div>

      <div className="cockpit-canvas-well">
        <svg
          viewBox="0 0 436 218"
          width="100%"
          className="cockpit-svg"
          role="img"
          aria-label={current.caption}
        >
          <defs>
            <radialGradient id="radarAura" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="rgba(0, 229, 255, 0.14)" />
              <stop offset="70%" stopColor="rgba(59, 130, 246, 0.04)" />
              <stop offset="100%" stopColor="rgba(5, 9, 20, 0)" />
            </radialGradient>
            <linearGradient id="sweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(0, 229, 255, 0)" />
              <stop offset="50%" stopColor="rgba(0, 229, 255, 0.25)" />
              <stop offset="100%" stopColor="rgba(0, 229, 255, 0)" />
            </linearGradient>
          </defs>

          {/* Deep cockpit backdrop + technical coordinate grid */}
          <rect width="436" height="218" rx="10" fill="#050914" />
          <rect width="436" height="218" rx="10" fill="url(#radarAura)" />

          {[72, 144, 218, 292, 364].map((x) => (
            <line
              key={`gx-${x}`}
              x1={x}
              y1="10"
              x2={x}
              y2="208"
              stroke="rgba(160, 185, 225, 0.06)"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
          ))}
          {[54, 108, 162].map((y) => (
            <line
              key={`gy-${y}`}
              x1="10"
              y1={y}
              x2="426"
              y2={y}
              stroke="rgba(160, 185, 225, 0.06)"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
          ))}

          {/* Radar range circles */}
          <circle
            cx="218"
            cy="118"
            r="46"
            fill="none"
            stroke="rgba(0, 229, 255, 0.14)"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          <circle
            cx="218"
            cy="118"
            r="92"
            fill="none"
            stroke="rgba(59, 130, 246, 0.12)"
            strokeWidth="1"
          />

          {/* Top optical telemetry badge inside canvas */}
          <rect
            x="14"
            y="14"
            width="210"
            height="24"
            rx="6"
            fill="rgba(12, 20, 38, 0.9)"
            stroke="rgba(0, 229, 255, 0.35)"
            strokeWidth="1"
          />
          <circle cx="26" cy="26" r="3" fill="#10E3B2" />
          <text
            x="35"
            y="30"
            fill="#E2ECFF"
            fontSize="9.5"
            fontFamily="ui-monospace, Consolas, monospace"
            fontWeight="600"
          >
            {current.badge}
          </text>

          {/* Animated scanning beam */}
          <rect x="0" y="54" width="436" height="2" fill="url(#sweepGrad)" className="cockpit-scanline" />

          {/* Road horizon perspective guide */}
          <path
            d="M 18 190 L 160 156 L 276 156 L 418 190"
            fill="none"
            stroke="rgba(160, 185, 225, 0.14)"
            strokeWidth="1"
          />

          {/* Tracked vehicle / pedestrian targets with glowing corner brackets & trails */}
          {current.targets.map((tgt) => {
            const c = 8;
            return (
              <g key={tgt.id}>
                {/* Motion trail */}
                <path
                  d={tgt.path}
                  fill="none"
                  stroke={tgt.color}
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                  opacity="0.7"
                  className="cockpit-motion-trail"
                />

                {/* Bounding box fill */}
                <rect
                  x={tgt.x}
                  y={tgt.y}
                  width={tgt.w}
                  height={tgt.h}
                  rx="4"
                  fill={tgt.color}
                  fillOpacity="0.06"
                  stroke={tgt.color}
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />

                {/* Precision corner reticles */}
                <path
                  d={`M ${tgt.x} ${tgt.y + c} L ${tgt.x} ${tgt.y} L ${tgt.x + c} ${tgt.y}
                      M ${tgt.x + tgt.w - c} ${tgt.y} L ${tgt.x + tgt.w} ${tgt.y} L ${tgt.x + tgt.w} ${tgt.y + c}
                      M ${tgt.x} ${tgt.y + tgt.h - c} L ${tgt.x} ${tgt.y + tgt.h} L ${tgt.x + c} ${tgt.y + tgt.h}
                      M ${tgt.x + tgt.w - c} ${tgt.y + tgt.h} L ${tgt.x + tgt.w} ${tgt.y + tgt.h} L ${tgt.x + tgt.w} ${tgt.y + tgt.h - c}`}
                  fill="none"
                  stroke={tgt.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Target label tag */}
                <rect
                  x={tgt.x}
                  y={tgt.y - 18}
                  width={tgt.w}
                  height="16"
                  rx="4"
                  fill={tgt.color}
                />
                <text
                  x={tgt.x + 6}
                  y={tgt.y - 6.5}
                  fill="#050914"
                  fontSize="9"
                  fontFamily="ui-monospace, Consolas, monospace"
                  fontWeight="800"
                >
                  {tgt.id} · {tgt.label}
                </text>

                {/* Embedded neon contour vehicle or person silhouette */}
                <g
                  transform={`translate(${tgt.x + tgt.w / 2 - 22}, ${tgt.y + tgt.h / 2 - 14}) scale(1.25)`}
                  style={{ color: tgt.color }}
                >
                  {tgt.type === "suv" && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 16.5v-4.2c0-.9.5-1.7 1.3-2l3.8-1.2 3.2-4.1c.5-.6 1.2-1 2-1h11.6c1 0 1.9.5 2.4 1.3l3.1 4.6 1.8.8c.5.3.8.8.8 1.4v4.4h-3.1" />
                      <path d="M12.5 16.5h11M3 16.5h3.5" />
                      <circle cx="9.5" cy="17" r="2.6" />
                      <circle cx="26.5" cy="17" r="2.6" />
                    </g>
                  )}
                  {tgt.type === "sedan" && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 16.5v-3c0-.9.5-1.7 1.3-2.1l4.4-1.5 3.6-4.1c.6-.7 1.5-1.1 2.4-1.1h7.8c1 0 2 .5 2.6 1.3l3.1 3.9 3.6 1.2c.8.3 1.2 1 1.2 1.8v3.6h-3" />
                      <path d="M12.2 16.5h11.6M3 16.5h3.6" />
                      <circle cx="9.4" cy="17" r="2.55" />
                      <circle cx="26.6" cy="17" r="2.55" />
                    </g>
                  )}
                  {tgt.type === "hatchback" && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 16.5v-3.6c0-.8.5-1.6 1.3-1.9l4.2-1.4 3.5-4.3c.6-.7 1.4-1.1 2.3-1.1h7.6c1.2 0 2.3.7 2.8 1.8l2.1 4.1 3.5 1.1c.7.2 1.2.9 1.2 1.7v3.6h-2.9" />
                      <path d="M12.2 16.5h11.6M3.5 16.5h3.2" />
                      <circle cx="9.5" cy="17" r="2.5" />
                      <circle cx="26.5" cy="17" r="2.5" />
                    </g>
                  )}
                  {tgt.type === "bus" && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4.5" width="30" height="12" rx="2.4" />
                      <path d="M3 11.5h30M9 4.5v7M16.5 4.5v7M24 4.5v7" />
                      <circle cx="9.5" cy="17.5" r="2.3" />
                      <circle cx="26.5" cy="17.5" r="2.3" />
                    </g>
                  )}
                  {tgt.type === "truck" && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 5.5h20v11h-20z" />
                      <path d="M22.5 8.5h6.2c.8 0 1.6.4 2 1.1l2.8 3.6v3.3h-11v-8Z" />
                      <circle cx="8.5" cy="17.3" r="2.4" />
                      <circle cx="27.5" cy="17.3" r="2.4" />
                    </g>
                  )}
                  {tgt.type === "motorcycle" && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="8.5" cy="16.5" r="3.2" />
                      <circle cx="27.5" cy="16.5" r="3.2" />
                      <path d="M8.5 16.5 14 10h6.5l4.2 3.2 2.8 3.3M20.5 10l2.2-3.5H26" />
                    </g>
                  )}
                  {tgt.type === "bicycle" && (
                    <g fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="8.5" cy="16.5" r="3.3" />
                      <circle cx="27.5" cy="16.5" r="3.3" />
                      <path d="M8.5 16.5 15 9.5h7l-4.5 7h-9ZM22 9.5l5.5 7" />
                    </g>
                  )}
                  {tgt.type === "person" && (
                    <g transform="translate(4,-2)" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="14" cy="6.5" r="2.6" />
                      <path d="M9.5 14.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4v3.2h-2l-.8 6.8h-3.4l-.8-6.8h-2v-3.2Z" />
                    </g>
                  )}
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="cockpit-widget-foot mono tabular-nums">
        <span>{current.cmcDelta}</span>
        <span className="cockpit-foot-cyan">{current.inliers}</span>
      </div>
    </div>
  );
}

/**
 * Compact decorative fleet contour bar used sparingly in Studio/Architecture headers.
 */
export function FleetClassStrip() {
  const fleet: { type: VehicleType; label: string; color: string }[] = [
    { type: "person", label: "Person", color: "#00E5FF" },
    { type: "sedan", label: "Sedan", color: "#10E3B2" },
    { type: "suv", label: "SUV", color: "#3B82F6" },
    { type: "hatchback", label: "Hatchback", color: "#38BDF8" },
    { type: "motorcycle", label: "Moto", color: "#8B5CF6" },
    { type: "bicycle", label: "Bicycle", color: "#FFB020" },
    { type: "bus", label: "Bus", color: "#FF5B77" },
    { type: "truck", label: "Truck", color: "#60A5FA" },
  ];

  return (
    <div className="fleet-contour-strip" aria-label="Supported object & vehicle contours">
      {fleet.map((item) => (
        <span key={item.label} className="fleet-chip" style={{ color: item.color }}>
          <VehicleSilhouetteIcon type={item.type} size={18} />
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  );
}
