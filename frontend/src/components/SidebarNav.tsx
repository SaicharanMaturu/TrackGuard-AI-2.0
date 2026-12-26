import {
  HealthConnectionState,
  HealthResponse,
  NavSection,
  SampleInfo,
  TrackJobResponse,
} from "../types";
import {
  AnalyticsIcon,
  ArchitectureIcon,
  BookIcon,
  CloseIcon,
  IdentityIcon,
  MenuIcon,
  PanelCollapseIcon,
  PlayIcon,
  RefreshIcon,
  SearchIcon,
  TrackGuardLogo,
  VideoIcon,
  WorkspaceIcon,
} from "./Icons";

interface SidebarNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onCloseMobile: () => void;
  health: HealthResponse | null;
  healthState: HealthConnectionState;
  healthError: string | null;
  onRefreshHealth: () => void;
  activeJob: TrackJobResponse | null;
}

export const NAV_ITEMS: {
  id: NavSection;
  label: string;
  desc: string;
  group: "workspace" | "analysis" | "specification";
  renderIcon: () => JSX.Element;
}[] = [
  {
    id: "overview",
    label: "Overview",
    desc: "System cockpit, benchmark highlights, and runtime envelope",
    group: "workspace",
    renderIcon: () => <WorkspaceIcon size={16} />,
  },
  {
    id: "studio",
    label: "Tracking Studio",
    desc: "Upload video, configure CMC mode, and inspect tracking output",
    group: "workspace",
    renderIcon: () => <VideoIcon size={16} />,
  },
  {
    id: "analytics",
    label: "Analytics & Metrics",
    desc: "Live session telemetry, timelines, and MOT17 benchmarks",
    group: "analysis",
    renderIcon: () => <AnalyticsIcon size={16} />,
  },
  {
    id: "identities",
    label: "Identity Explorer",
    desc: "Track registry, 2D trajectories, and JSON/CSV exports",
    group: "analysis",
    renderIcon: () => <IdentityIcon size={16} />,
  },
  {
    id: "architecture",
    label: "System Architecture",
    desc: "7-stage pipeline, 3-container Docker stack, and /track APIs",
    group: "specification",
    renderIcon: () => <ArchitectureIcon size={16} />,
  },
  {
    id: "about",
    label: "About TrackGuard",
    desc: "Algorithms, stack, preset isolation, and known limitations",
    group: "specification",
    renderIcon: () => <BookIcon size={16} />,
  },
];

export const SECTION_TITLES: Record<NavSection, string> = {
  overview: "Overview",
  studio: "Tracking Studio",
  analytics: "Analytics & Performance",
  identities: "Identity Explorer",
  architecture: "System Architecture",
  about: "About TrackGuard AI 2.0",
};

export function SidebarShell({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  health,
  healthState,
  activeJob,
}: SidebarNavProps) {
  const versionTag = health?.version ? `v${health.version}` : "v2.0.0";
  const trackCount = activeJob?.tracks?.length ?? 0;
  const isJobRunning =
    activeJob?.status === "queued" || activeJob?.status === "processing";

  const renderNavButton = (item: (typeof NAV_ITEMS)[number]) => {
    const isActive = activeSection === item.id;
    let badge: string | null = null;
    let badgeLive = false;

    if (item.id === "studio" && isJobRunning) {
      badge = `${activeJob?.progress ?? 0}%`;
      badgeLive = true;
    } else if (item.id === "studio" && activeJob?.status === "completed") {
      badge = "Ready";
    } else if (item.id === "identities" && trackCount > 0) {
      badge = String(trackCount);
    }

    return (
      <button
        key={item.id}
        type="button"
        title={collapsed ? item.label : undefined}
        className={`sidebar-link ${isActive ? "active" : ""}`}
        aria-current={isActive ? "page" : undefined}
        onClick={() => {
          onSelectSection(item.id);
          onCloseMobile();
        }}
      >
        <span className="sidebar-link-left">
          <span className="sidebar-link-icon">{item.renderIcon()}</span>
          <span className="sidebar-link-label">{item.label}</span>
        </span>
        <span className="sidebar-link-right">
          {badge && (
            <span className={`sidebar-link-badge tabular-nums ${badgeLive ? "live" : ""}`}>
              {badge}
            </span>
          )}
          {isActive && <span className="sidebar-active-dot" aria-hidden="true" />}
        </span>
      </button>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "open" : ""}`} aria-label="Primary Sidebar Navigation">
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <TrackGuardLogo size={34} />
            <div className="brand-text">
              <div className="brand-title-line">
                <h1 className="brand-name">TrackGuard AI</h1>
                <span className="brand-ver">{versionTag}</span>
              </div>
              <span className="brand-sub">Vision Cockpit</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close navigation drawer"
            onClick={onCloseMobile}
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <nav className="sidebar-nav-scroll">
          <div>
            <div className="sidebar-group-label">Workspace</div>
            <div className="sidebar-nav-list">
              {NAV_ITEMS.filter((i) => i.group === "workspace").map(renderNavButton)}
            </div>
          </div>

          <div>
            <div className="sidebar-group-label">Analysis</div>
            <div className="sidebar-nav-list">
              {NAV_ITEMS.filter((i) => i.group === "analysis").map(renderNavButton)}
            </div>
          </div>

          <div>
            <div className="sidebar-group-label">Specification</div>
            <div className="sidebar-nav-list">
              {NAV_ITEMS.filter((i) => i.group === "specification").map(renderNavButton)}
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-runtime-box">
            <div className="sidebar-runtime-k">Inference Engine</div>
            <div className="sidebar-runtime-v">
              {health
                ? health.tracker_mode === "v2_video_cmc_appearance_p1_p4_a6_low_nsa"
                  ? "Candidate E · A6 + NSA"
                  : health.tracker_mode
                : healthState === "connecting"
                  ? "Checking backend..."
                  : "Engine Offline"}
            </div>
            <div className="sidebar-runtime-sub">
              {health
                ? `YOLOX-Nano · ${health.detector_backend}`
                : "CPU ONNX Runtime"}
            </div>
          </div>

          <button
            type="button"
            className="rail-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar navigation" : "Collapse sidebar navigation"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <PanelCollapseIcon size={14} collapsed={collapsed} />
            {!collapsed && <span>Collapse Rail</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

interface TopUtilityBarProps
  extends Omit<
    SidebarNavProps,
    "collapsed" | "onToggleCollapse" | "mobileOpen" | "onCloseMobile"
  > {
  onOpenQuickJump: () => void;
}

export function TopUtilityBar({
  activeSection,
  onToggleMobile,
  onSelectSection,
  onOpenQuickJump,
  health,
  healthState,
  healthError,
  onRefreshHealth,
  activeJob,
}: TopUtilityBarProps) {
  const healthLabel =
    healthState === "connected"
      ? "API READY"
      : healthState === "connecting"
        ? "CONNECTING"
        : "OFFLINE";

  const healthTitle =
    healthState === "connected" && health
      ? `Ready · ${health.tracker} v${health.version} · ${health.tracker_mode}`
      : healthError || "Check /health status";

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-drawer-trigger"
          aria-label="Open navigation menu"
          onClick={onToggleMobile}
        >
          <MenuIcon size={17} />
        </button>

        <div className="topbar-breadcrumb">
          <span className="topbar-root-label">TrackGuard 2.0</span>
          <span className="topbar-sep" aria-hidden="true">
            /
          </span>
          <h2 className="topbar-section-title">{SECTION_TITLES[activeSection]}</h2>
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="quick-jump-btn"
          onClick={onOpenQuickJump}
          title="Quick jump between workspace views (Ctrl+K)"
        >
          <SearchIcon size={13} />
          <span>Quick Jump</span>
          <span className="kbd-chip">Ctrl K</span>
        </button>

        {activeJob && (
          <button
            type="button"
            className="topbar-session-chip mono tabular-nums"
            onClick={() => onSelectSection("studio")}
            title="Jump to active session in Tracking Studio"
          >
            <span
              className={`status-dot ${
                activeJob.status === "completed"
                  ? "ok"
                  : activeJob.status === "failed"
                    ? "err"
                    : "live"
              }`}
            />
            <span>JOB {activeJob.job_id}</span>
            {activeJob.metadata && (
              <span className="text-muted">({activeJob.metadata.total_tracks} IDs)</span>
            )}
          </button>
        )}

        <div className={`health-pill ${healthState}`} role="status" title={healthTitle}>
          <span
            className={`status-dot ${
              healthState === "connected"
                ? "ok"
                : healthState === "disconnected"
                  ? "err"
                  : ""
            }`}
          />
          <span>{healthLabel}</span>
          {healthState === "disconnected" && (
            <button
              type="button"
              className="health-retry-btn"
              aria-label="Retry /health connection"
              onClick={onRefreshHealth}
            >
              <RefreshIcon size={12} />
            </button>
          )}
        </div>

        {activeSection !== "studio" && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onSelectSection("studio")}
          >
            <PlayIcon size={12} />
            <span>Open Studio</span>
          </button>
        )}
      </div>
    </header>
  );
}

export function QuickJumpPalette({
  open,
  query,
  samples,
  onChangeQuery,
  onClose,
  onNavigate,
  onRunSample,
}: {
  open: boolean;
  query: string;
  samples: SampleInfo[];
  onChangeQuery: (val: string) => void;
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
  onRunSample: (sampleName: string) => void;
}) {
  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filteredNav = NAV_ITEMS.filter(
    (item) =>
      !q ||
      item.label.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q)
  );
  const defaultSample = samples[0] ?? null;

  return (
    <div
      className="palette-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation palette"
      onClick={onClose}
    >
      <div className="palette-modal" onClick={(e) => e.stopPropagation()}>
        <div className="palette-head">
          <SearchIcon size={16} />
          <input
            autoFocus
            type="text"
            className="palette-input"
            placeholder="Jump to view (Overview, Studio, Analytics, Identities, Architecture)..."
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
          >
            ESC
          </button>
        </div>

        <div className="palette-list">
          {filteredNav.map((item) => (
            <button
              key={item.id}
              type="button"
              className="palette-item"
              onClick={() => {
                onNavigate(item.id);
                onClose();
              }}
            >
              <div className="file-row" style={{ gap: 10 }}>
                {item.renderIcon()}
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{item.label}</div>
                  <div className="palette-item-meta">{item.desc}</div>
                </div>
              </div>
              <span className="kbd-chip">{item.group}</span>
            </button>
          ))}

          {defaultSample && (
            <button
              type="button"
              className="palette-item"
              onClick={() => {
                onRunSample(defaultSample.name);
                onClose();
              }}
            >
              <div className="file-row" style={{ gap: 10 }}>
                <PlayIcon size={15} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>
                    Run Bundled Sample ({defaultSample.name})
                  </div>
                  <div className="palette-item-meta">
                    Launches Candidate E + CMC immediately in Tracking Studio
                  </div>
                </div>
              </div>
              <span className="badge badge-cyan">Sample</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
