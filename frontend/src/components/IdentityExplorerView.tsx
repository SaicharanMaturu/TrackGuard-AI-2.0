import { NavSection, TrackJobResponse, TrackSummary } from "../types";
import { TrackPresenceTimeline } from "./AnalyticsCharts";
import { IdentityIcon, PlayIcon, VideoIcon } from "./Icons";
import { IdentityRegistry } from "./IdentityRegistry";
import { SelectedTrackPanel } from "./SelectedTrackPanel";
import { TrajectoryViewer } from "./TrajectoryViewer";

interface IdentityExplorerViewProps {
  job: TrackJobResponse | null;
  allTracks: TrackSummary[];
  filteredTracks: TrackSummary[];
  selectedTrackId: number | null;
  selectedTrack: TrackSummary | null;
  searchQuery: string;
  classFilter: string;
  onChangeSearch: (q: string) => void;
  onChangeClassFilter: (cls: string) => void;
  onSelectTrack: (trackId: number) => void;
  onClearSelection: () => void;
  onNavigate: (section: NavSection) => void;
  defaultSampleName: string | null;
  onRunSample: (name: string) => void;
}

export function IdentityExplorerView({
  job,
  allTracks,
  filteredTracks,
  selectedTrackId,
  selectedTrack,
  searchQuery,
  classFilter,
  onChangeSearch,
  onChangeClassFilter,
  onSelectTrack,
  onClearSelection,
  onNavigate,
  defaultSampleName,
  onRunSample,
}: IdentityExplorerViewProps) {
  const meta = job?.metadata || null;

  if (!job || job.status !== "completed" || !meta) {
    return (
      <section className="card">
        <div className="card-header-row">
          <div className="file-row">
            <IdentityIcon size={18} className="text-secondary" />
            <div>
              <h2 className="card-title">Identity Explorer</h2>
              <p className="card-subtitle">
                Inspect confirmed tracking IDs, trajectories, hit spans, and CSV/JSON exports.
              </p>
            </div>
          </div>
        </div>

        <div className="empty-box">
          <p style={{ margin: "0 0 14px" }}>
            No completed tracking job is currently loaded. Process a video in Tracking Studio or launch the bundled sample clip.
          </p>
          <div className="file-row" style={{ justifyContent: "center" }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onNavigate("studio")}
            >
              <VideoIcon size={13} />
              <span>Open Tracking Studio</span>
            </button>
            {defaultSampleName && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onRunSample(defaultSampleName)}
              >
                <PlayIcon size={13} />
                <span>Run {defaultSampleName}</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="section-stack">
      <section className="card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title" style={{ fontSize: "1.0625rem" }}>
              Identity Registry &amp; Spatial Trajectory Analysis
            </h2>
            <p className="card-subtitle">
              Job <span className="mono">{job.job_id}</span> · {allTracks.length} confirmed IDs across {meta.total_frames} frames ({meta.width}&times;{meta.height} px). Click any track row, timeline lane, or trajectory path to inspect.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate("studio")}
          >
            <VideoIcon size={13} />
            <span>Back to Video Player</span>
          </button>
        </div>

        <div className="identity-spatial-grid">
          <IdentityRegistry
            job={job}
            allTracks={allTracks}
            filteredTracks={filteredTracks}
            totalFrames={meta.total_frames}
            selectedTrackId={selectedTrackId}
            searchQuery={searchQuery}
            classFilter={classFilter}
            onChangeSearch={onChangeSearch}
            onChangeClassFilter={onChangeClassFilter}
            onSelectTrack={onSelectTrack}
            onClearSelection={onClearSelection}
          />

          <div className="spatial-inspector-col">
            <TrajectoryViewer
              tracks={filteredTracks}
              width={meta.width}
              height={meta.height}
              selectedTrackId={selectedTrackId}
              onSelectTrack={onSelectTrack}
            />
          </div>
        </div>

        <SelectedTrackPanel
          track={selectedTrack}
          totalFrames={meta.total_frames}
          onClearSelection={onClearSelection}
        />
      </section>

      <section className="card">
        <div className="card-header-row">
          <div>
            <h3 className="card-title">Track Continuity &amp; Lifecycle Intervals</h3>
            <p className="card-subtitle">
              Solid bars mark frames where the track had active detections; dashed gaps indicate occlusion coasting within <code>max_lost_seconds = 4.0s</code>.
            </p>
          </div>
          <span className="badge tabular-nums">{filteredTracks.length} IDs</span>
        </div>

        <TrackPresenceTimeline
          tracks={filteredTracks}
          totalFrames={meta.total_frames}
          selectedTrackId={selectedTrackId}
          onSelectTrack={onSelectTrack}
        />
      </section>
    </div>
  );
}
