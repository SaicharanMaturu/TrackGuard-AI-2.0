import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AboutView } from "./components/AboutView";
import { AnalyticsWorkbench } from "./components/AnalyticsWorkbench";
import { ArchitectureView } from "./components/ArchitectureView";
import { IdentityExplorerView } from "./components/IdentityExplorerView";
import { FolderOpenIcon } from "./components/Icons";
import { OverviewView } from "./components/OverviewView";
import { ProcessingTracker } from "./components/ProcessingTracker";
import {
  QuickJumpPalette,
  SidebarShell,
  TopUtilityBar,
} from "./components/SidebarNav";
import { UploadStudio } from "./components/UploadStudio";
import { VideoResultsStage } from "./components/VideoResultsStage";
import {
  HealthConnectionState,
  HealthResponse,
  NavSection,
  RecentSessionRecord,
  SampleInfo,
  TrackJobResponse,
} from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) || "";
const SESSIONS_STORAGE_KEY = "trackguard_v2_recent_sessions";
const MAX_RECENT_SESSIONS = 8;

function loadStoredSessions(): RecentSessionRecord[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_RECENT_SESSIONS);
  } catch {
    return [];
  }
}

function saveStoredSessions(sessions: RecentSessionRecord[]) {
  try {
    window.localStorage.setItem(
      SESSIONS_STORAGE_KEY,
      JSON.stringify(sessions.slice(0, MAX_RECENT_SESSIONS))
    );
  } catch {
    /* Ignore quota/storage restrictions */
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [quickJumpQuery, setQuickJumpQuery] = useState("");

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState<boolean>(true);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [samples, setSamples] = useState<SampleInfo[]>([]);
  const [samplesLoading, setSamplesLoading] = useState<boolean>(true);
  const [samplesError, setSamplesError] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSample, setSelectedSample] = useState<string | null>(null);
  const [mode, setMode] = useState<"cmc" | "baseline">("cmc");
  const [showStudioSetupWhenDone, setShowStudioSetupWhenDone] = useState<boolean>(false);

  const [submitting, setSubmitting] = useState(false);
  const [job, setJob] = useState<TrackJobResponse | null>(null);
  const [submittedFilename, setSubmittedFilename] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [recentSessions, setRecentSessions] = useState<RecentSessionRecord[]>(() =>
    loadStoredSessions()
  );
  const [loadingSessionId, setLoadingSessionId] = useState<string | null>(null);
  const [sessionLoadError, setSessionLoadError] = useState<string | null>(null);

  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [classFilter, setClassFilter] = useState<string>("all");

  const pollTimerRef = useRef<number | null>(null);
  const activePollJobRef = useRef<string | null>(null);

  const upsertRecentSession = useCallback(
    (
      jobObj: TrackJobResponse,
      filename: string,
      sessionMode: "cmc" | "baseline"
    ) => {
      const nextItem: RecentSessionRecord = {
        job_id: jobObj.job_id,
        filename,
        mode: sessionMode,
        status: jobObj.status,
        created_at: jobObj.created_at || new Date().toISOString(),
        total_tracks: jobObj.metadata?.total_tracks,
        processing_fps: jobObj.metadata?.processing_fps,
        duration_sec: jobObj.metadata?.duration_sec,
        total_frames: jobObj.metadata?.total_frames ?? jobObj.total_frames,
      };
      setRecentSessions((prev) => {
        const filtered = prev.filter((item) => item.job_id !== jobObj.job_id);
        const merged = [nextItem, ...filtered].slice(0, MAX_RECENT_SESSIONS);
        saveStoredSessions(merged);
        return merged;
      });
    },
    []
  );

  const fetchHealth = useCallback(() => {
    setHealthLoading(true);
    fetch(`${API_BASE}/health`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data: HealthResponse) => {
        setHealth(data);
        setHealthError(null);
      })
      .catch((err) => {
        setHealth(null);
        setHealthError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        setHealthLoading(false);
      });
  }, []);

  const fetchSamples = useCallback(() => {
    setSamplesLoading(true);
    fetch(`${API_BASE}/samples`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => {
        setSamples(Array.isArray(data.samples) ? data.samples : []);
        setSamplesError(null);
      })
      .catch((err) => {
        setSamples([]);
        setSamplesError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        setSamplesLoading(false);
      });
  }, []);

  const stopPolling = useCallback(() => {
    activePollJobRef.current = null;
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    fetchSamples();
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickJumpOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setQuickJumpOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      stopPolling();
    };
  }, [fetchHealth, fetchSamples, stopPolling]);

  const startPolling = useCallback(
    (jobId: string, filename: string, sessionMode: "cmc" | "baseline") => {
      stopPolling();
      activePollJobRef.current = jobId;

      const scheduleNext = () => {
        if (activePollJobRef.current !== jobId) return;
        pollTimerRef.current = window.setTimeout(async () => {
          if (activePollJobRef.current !== jobId) return;
          try {
            const res = await fetch(`${API_BASE}/track/${jobId}`);
            if (!res.ok) {
              throw new Error(`Status check failed (HTTP ${res.status})`);
            }
            const data: TrackJobResponse = await res.json();
            if (activePollJobRef.current !== jobId) return;

            setJob(data);
            if (data.status === "completed") {
              stopPolling();
              setShowStudioSetupWhenDone(false);
              upsertRecentSession(data, filename, sessionMode);
              if (data.tracks && data.tracks.length > 0) {
                setSelectedTrackId(data.tracks[0].track_id);
              }
            } else if (data.status === "failed") {
              stopPolling();
              upsertRecentSession(data, filename, sessionMode);
              setErrorMsg(data.error || "Tracking job failed.");
            } else {
              scheduleNext();
            }
          } catch (err) {
            stopPolling();
            setErrorMsg(
              err instanceof Error ? err.message : "Failed to poll job status."
            );
          }
        }, 500);
      };

      scheduleNext();
    },
    [stopPolling, upsertRecentSession]
  );

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      setErrorMsg("Please choose a video file (up to 20 seconds) before starting.");
      return;
    }
    const targetName = selectedFile.name;
    const runMode = mode;
    setErrorMsg(null);
    setSessionLoadError(null);
    setSelectedTrackId(null);
    setSearchQuery("");
    setClassFilter("all");
    setSubmitting(true);
    stopPolling();

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("mode", runMode);

      const res = await fetch(`${API_BASE}/track`, {
        method: "POST",
        body: formData,
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.detail || `Upload rejected (HTTP ${res.status})`);
      }
      const created: TrackJobResponse = body;
      setSubmittedFilename(targetName);
      setJob(created);
      setShowStudioSetupWhenDone(false);
      upsertRecentSession(created, targetName, runMode);
      startPolling(created.job_id, targetName, runMode);
    } catch (err) {
      setJob(null);
      setSubmittedFilename(null);
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSampleRun = async (sampleName: string) => {
    const runMode = mode;
    setErrorMsg(null);
    setSessionLoadError(null);
    setSelectedTrackId(null);
    setSearchQuery("");
    setClassFilter("all");
    setActiveSection("studio");
    setSubmitting(true);
    stopPolling();

    try {
      const res = await fetch(
        `${API_BASE}/track/sample/${encodeURIComponent(sampleName)}?mode=${runMode}`,
        { method: "POST" }
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.detail || `Sample launch failed (HTTP ${res.status})`);
      }
      const created: TrackJobResponse = body;
      setSubmittedFilename(sampleName);
      setJob(created);
      setShowStudioSetupWhenDone(false);
      upsertRecentSession(created, sampleName, runMode);
      startPolling(created.job_id, sampleName, runMode);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to start sample tracking."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartTracking = async () => {
    if (selectedFile) {
      await handleUploadSubmit();
    } else if (selectedSample) {
      await handleSampleRun(selectedSample);
    } else {
      setErrorMsg(
        "Please choose a video file (up to 20 seconds) or select a sample clip before starting."
      );
    }
  };

  const handleLoadRecentJob = async (jobId: string) => {
    setSessionLoadError(null);
    setLoadingSessionId(jobId);
    const matchingRecord = recentSessions.find((s) => s.job_id === jobId);

    try {
      const res = await fetch(`${API_BASE}/track/${encodeURIComponent(jobId)}`);
      if (!res.ok) {
        if (res.status === 404) {
          setRecentSessions((prev) => {
            const next = prev.filter((item) => item.job_id !== jobId);
            saveStoredSessions(next);
            return next;
          });
          throw new Error(
            `Job ${jobId} is no longer retained by the backend storage pool.`
          );
        }
        throw new Error(`Failed to load job ${jobId} (HTTP ${res.status})`);
      }
      const loaded: TrackJobResponse = await res.json();
      stopPolling();
      setJob(loaded);
      setErrorMsg(loaded.status === "failed" ? loaded.error || "Job failed." : null);
      setSubmittedFilename(matchingRecord?.filename || `job_${jobId}.mp4`);
      setSelectedTrackId(
        loaded.tracks && loaded.tracks.length > 0 ? loaded.tracks[0].track_id : null
      );
      setShowStudioSetupWhenDone(false);
      setActiveSection("studio");

      if (loaded.status === "queued" || loaded.status === "processing") {
        startPolling(
          loaded.job_id,
          matchingRecord?.filename || `job_${jobId}.mp4`,
          matchingRecord?.mode || (loaded.metadata?.cmc_enabled === false ? "baseline" : "cmc")
        );
      }
    } catch (err) {
      setSessionLoadError(
        err instanceof Error ? err.message : "Could not load tracking session."
      );
    } finally {
      setLoadingSessionId(null);
    }
  };

  const tracks = job?.tracks || [];
  const meta = job?.metadata || null;
  const isRunning = job?.status === "queued" || job?.status === "processing";
  const hasCompletedJob = Boolean(job?.status === "completed" && meta);

  const filteredTracks = useMemo(() => {
    const cleanQuery = searchQuery.trim().replace(/^#/, "");
    return tracks.filter((t) => {
      const cls = t.class_name || "target";
      if (classFilter !== "all" && cls !== classFilter) {
        return false;
      }
      if (cleanQuery && !String(t.track_id).includes(cleanQuery)) {
        return false;
      }
      return true;
    });
  }, [tracks, classFilter, searchQuery]);

  const selectedTrack = useMemo(
    () => tracks.find((t) => t.track_id === selectedTrackId) || null,
    [tracks, selectedTrackId]
  );

  const handleSelectTrackToggle = (id: number) => {
    setSelectedTrackId((prev) => (prev === id ? null : id));
  };

  const handleChangeClassFilter = (cls: string) => {
    setClassFilter(cls);
    if (cls !== "all" && selectedTrackId !== null) {
      const match = tracks.find((t) => t.track_id === selectedTrackId);
      if (match && (match.class_name || "target") !== cls) {
        setSelectedTrackId(null);
      }
    }
  };

  const healthState: HealthConnectionState = healthLoading
    ? "connecting"
    : health?.ready
      ? "connected"
      : "disconnected";

  return (
    <div className={`platform-shell ${sidebarCollapsed ? "is-collapsed" : ""}`}>
      <SidebarShell
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileDrawerOpen}
        onToggleMobile={() => setMobileDrawerOpen((p) => !p)}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        health={health}
        healthState={healthState}
        healthError={healthError}
        onRefreshHealth={fetchHealth}
        activeJob={job}
      />

      <div className="main-viewport">
        <TopUtilityBar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onToggleMobile={() => setMobileDrawerOpen((p) => !p)}
          onOpenQuickJump={() => {
            setQuickJumpQuery("");
            setQuickJumpOpen(true);
          }}
          health={health}
          healthState={healthState}
          healthError={healthError}
          onRefreshHealth={fetchHealth}
          activeJob={job}
        />

        <QuickJumpPalette
          open={quickJumpOpen}
          query={quickJumpQuery}
          samples={samples}
          onChangeQuery={setQuickJumpQuery}
          onClose={() => setQuickJumpOpen(false)}
          onNavigate={setActiveSection}
          onRunSample={handleSampleRun}
        />

        <main className="page-canvas">
          {activeSection === "overview" && (
            <OverviewView
              health={health}
              healthState={healthState}
              healthError={healthError}
              samples={samples}
              recentSessions={recentSessions}
              activeJob={job}
              loadingSessionId={loadingSessionId}
              sessionLoadError={sessionLoadError}
              onRefreshHealth={fetchHealth}
              onNavigate={setActiveSection}
              onRunSample={handleSampleRun}
              onLoadRecentJob={handleLoadRecentJob}
            />
          )}

          {activeSection === "studio" && (
            <div className="section-stack">
              {/* Processing stepper / error feedback */}
              <ProcessingTracker
                job={job}
                submittedFilename={submittedFilename}
                errorMsg={errorMsg}
                onDismissError={() => setErrorMsg(null)}
                onResetJob={() => {
                  stopPolling();
                  setJob(null);
                  setErrorMsg(null);
                  setSubmittedFilename(null);
                }}
              />

              {/* Visual centerpiece: Annotated Video & Side-by-Side Sync when completed */}
              {hasCompletedJob && (
                <VideoResultsStage
                  apiBase={API_BASE}
                  job={job!}
                  submittedFilename={submittedFilename}
                  selectedTrackId={selectedTrackId}
                  onSelectTrack={handleSelectTrackToggle}
                  onReturnToWorkspace={() => setShowStudioSetupWhenDone((prev) => !prev)}
                  onOpenAnalytics={() => setActiveSection("analytics")}
                  onOpenIdentities={() => setActiveSection("identities")}
                />
              )}

              {/* Upload & Mode Configuration Panel */}
              {(!hasCompletedJob || showStudioSetupWhenDone) ? (
                <UploadStudio
                  health={health}
                  healthState={healthState}
                  healthError={healthError}
                  onRefreshHealth={fetchHealth}
                  selectedFile={selectedFile}
                  selectedSample={selectedSample}
                  onSelectFile={(f) => {
                    setSelectedFile(f);
                    setErrorMsg(null);
                  }}
                  onSelectSample={(name) => {
                    setSelectedSample(name);
                    setErrorMsg(null);
                  }}
                  mode={mode}
                  onChangeMode={setMode}
                  samples={samples}
                  samplesLoading={samplesLoading}
                  samplesError={samplesError}
                  onRetrySamples={fetchSamples}
                  submitting={submitting}
                  isRunning={isRunning}
                  onStartTracking={handleStartTracking}
                  onRunSampleImmediate={handleSampleRun}
                />
              ) : (
                <div className="panel" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <strong style={{ fontSize: "0.90625rem" }}>Stage Another Clip or Toggle CMC Mode</strong>
                    <p className="card-subtitle" style={{ margin: "2px 0 0" }}>
                      Open Upload &amp; Mode Config below to compare <code>mode=&quot;cmc&quot;</code> vs <code>mode=&quot;baseline&quot;</code> or upload a custom video.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowStudioSetupWhenDone(true)}
                  >
                    <FolderOpenIcon size={14} />
                    <span>Open Upload &amp; Mode Config</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeSection === "analytics" && (
            <AnalyticsWorkbench
              meta={meta}
              jobId={job?.job_id ?? null}
              filename={submittedFilename}
              allTracks={tracks}
              filteredTracks={filteredTracks}
              selectedTrackId={selectedTrackId}
              activeClassFilter={classFilter}
              onSelectClassFilter={handleChangeClassFilter}
              onSelectTrack={handleSelectTrackToggle}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === "identities" && (
            <IdentityExplorerView
              job={job}
              allTracks={tracks}
              filteredTracks={filteredTracks}
              selectedTrackId={selectedTrackId}
              selectedTrack={selectedTrack}
              searchQuery={searchQuery}
              classFilter={classFilter}
              onChangeSearch={setSearchQuery}
              onChangeClassFilter={handleChangeClassFilter}
              onSelectTrack={handleSelectTrackToggle}
              onClearSelection={() => setSelectedTrackId(null)}
              onNavigate={setActiveSection}
              defaultSampleName={samples[0]?.name ?? null}
              onRunSample={handleSampleRun}
            />
          )}

          {activeSection === "architecture" && (
            <ArchitectureView
              health={health}
              healthError={healthError}
              healthState={healthState}
              lastJob={job}
              onRefreshHealth={fetchHealth}
              onReturnToWorkspace={() => setActiveSection("studio")}
            />
          )}

          {activeSection === "about" && (
            <AboutView onNavigate={setActiveSection} />
          )}
        </main>
      </div>
    </div>
  );
}
