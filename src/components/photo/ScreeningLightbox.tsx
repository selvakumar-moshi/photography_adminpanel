import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, Checkbox, Spin, Tooltip } from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  InfoCircleOutlined,
  LeftOutlined,
  LockOutlined,
  RightOutlined,
  UndoOutlined,
  WarningOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from "@ant-design/icons";
import {
  AwardTag,
  EntryCodeTag,
  Pill,
  StatusTag,
  ThemeTag,
} from "../common/Tags";
import { formatDateTime, formatFileSize, themeLabel } from "../../utils/format";
import { countryDisplayName } from "../../utils/countries";
import type { AdminPhoto, PhotoStatus } from "../../services/types";

const ZOOM_STEPS = [1, 1.5, 2, 3, 4];

interface ScreeningLightboxProps {
  photo: AdminPhoto;
  /** Screening is locked (the selection period is off / not started / closed). */
  locked: boolean;
  /** Why it is locked, shown on the disabled buttons. */
  lockMessage?: string;
  saving: boolean;
  /** Fetching the previous / next photograph. */
  navigating: boolean;
  /** False when the server said there is nothing further in that direction. */
  hasPrevious: boolean;
  hasNext: boolean;
  autoAdvance: boolean;
  onAutoAdvanceChange: (value: boolean) => void;
  onNavigate: (direction: "next" | "previous") => void;
  onDecide: (status: PhotoStatus) => void;
  onClose: () => void;
}

/**
 * Full-screen photograph viewer for the Process Admin: large image (aspect ratio kept, never cropped),
 * zoom, Previous / Next within the current filter, and Select / Reject for the photograph on screen.
 * Closes with the X button, a click on the dark backdrop or Escape; clicks on the image or controls do not close it.
 * A Details panel shows the photograph's information (and, once identities are revealed, the contestant's).
 * Keyboard: ← / → previous / next, + / − zoom, 0 fit, i details, Esc close.
 */
const ScreeningLightbox = ({
  photo,
  locked,
  lockMessage,
  saving,
  navigating,
  hasPrevious,
  hasNext,
  autoAdvance,
  onAutoAdvanceChange,
  onNavigate,
  onDecide,
  onClose,
}: ScreeningLightboxProps) => {
  const [zoomIndex, setZoomIndex] = useState(0);
  const [imageState, setImageState] = useState<"loading" | "loaded" | "error">(
    photo.imageUrl ? "loading" : "error",
  );
  const [shownId, setShownId] = useState(photo.id);
  const [fitWidth, setFitWidth] = useState<number | null>(null);
  // Open beside the image on wide screens; on phones it would cover the photograph, so it starts closed there.
  const [showDetails, setShowDetails] = useState(() => window.innerWidth >= 900);
  const closeRef = useRef<HTMLButtonElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // A different photograph: back to "fit" and show the loader (adjust-state-during-render pattern).
  if (photo.id !== shownId) {
    setShownId(photo.id);
    setZoomIndex(0);
    setFitWidth(null);
    setImageState(photo.imageUrl ? "loading" : "error");
  }

  const zoom = ZOOM_STEPS[zoomIndex];
  const zoomBy = useCallback(
    (delta: number) => {
      // Remember the fitted width before the first zoom step, so zooming scales from what was on screen.
      if (zoomIndex === 0 && delta > 0 && imgRef.current)
        setFitWidth(imgRef.current.clientWidth);
      setZoomIndex((i) =>
        Math.min(ZOOM_STEPS.length - 1, Math.max(0, i + delta)),
      );
    },
    [zoomIndex],
  );

  const decided = photo.status ?? "Pending";
  const finalized = !!photo.selectionFinalized;
  const canDecide = !locked && !finalized && !saving;
  const lockReason = locked
    ? (lockMessage ?? "Screening is locked")
    : finalized
      ? "This decision has been finalized"
      : undefined;

  // Focus the close button on open; restore focus and page scrolling on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Leave keys alone while the user is in a form control (e.g. the auto-advance checkbox has its own Space).
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (tag === "INPUT" || tag === "TEXTAREA") {
        return;
      } else if (e.key === "ArrowRight" && hasNext && !navigating) {
        e.preventDefault();
        onNavigate("next");
      } else if (e.key === "ArrowLeft" && hasPrevious && !navigating) {
        e.preventDefault();
        onNavigate("previous");
      } else if (e.key === "+" || e.key === "=") {
        zoomBy(1);
      } else if (e.key === "-" || e.key === "_") {
        zoomBy(-1);
      } else if (e.key === "0") {
        setZoomIndex(0);
      } else if (e.key === "i" || e.key === "I") {
        setShowDetails((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hasNext, hasPrevious, navigating, onClose, onNavigate, zoomBy]);

  const name = photo.title || photo.entryCode || "Photograph";
  const zoomedStyle =
    zoom > 1 && fitWidth
      ? { width: fitWidth * zoom, maxWidth: "none", maxHeight: "none" }
      : undefined;

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Photograph ${name}`}
      // Only a click on the dark backdrop itself closes; clicks inside the image or controls bubble up with another target.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <header className="lightbox-bar lightbox-top">
        <div className="lightbox-info">
          {photo.entryCode && <EntryCodeTag code={photo.entryCode} />}
          {photo.title && <span className="lightbox-title">{photo.title}</span>}
          <ThemeTag theme={photo.theme} />
          {photo.hasAward && <AwardTag hasAward />}
          <span aria-live="polite">
            <StatusTag status={decided} />
          </span>
          {finalized && (
            <Pill color="#5b5b5b" icon={<LockOutlined />}>
              Finalized
            </Pill>
          )}
        </div>
        <Button
          className="lightbox-details-toggle"
          icon={<InfoCircleOutlined />}
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          aria-controls="lightbox-details"
          title="Photograph details (i)"
        >
          Details
        </Button>
        <button
          ref={closeRef}
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Close (Esc)"
          title="Close (Esc)"
        >
          <CloseOutlined />
        </button>
      </header>

      <div className="lightbox-body">
      <div
        className={`lightbox-stage${zoom > 1 ? " is-zoomed" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {photo.imageUrl && imageState !== "error" && (
          <img
            key={photo.id}
            ref={imgRef}
            src={photo.imageUrl}
            alt={name}
            className="lightbox-image"
            style={zoomedStyle}
            draggable={false}
            onLoad={() => setImageState("loaded")}
            onError={() => setImageState("error")}
          />
        )}
        {(imageState === "loading" || navigating) && (
          <div className="lightbox-loading" aria-live="polite">
            <Spin size="large" />
          </div>
        )}
        {imageState === "error" && !navigating && (
          <div className="lightbox-unavailable" role="status">
            <WarningOutlined />
            <div>
              {photo.imageUrl
                ? "This photograph could not be loaded."
                : "The image is not available yet (its judging copy is still being prepared)."}
            </div>
          </div>
        )}
      </div>
      {showDetails && <PhotoDetails photo={photo} />}
      </div>

      <footer className="lightbox-bar lightbox-bottom">
        <div className="lightbox-group">
          <Button
            icon={<LeftOutlined />}
            onClick={() => onNavigate("previous")}
            disabled={!hasPrevious || navigating}
            aria-label="Previous photograph (←)"
          >
            Previous
          </Button>
          <Tooltip title="Zoom out (−)">
            <Button
              icon={<ZoomOutOutlined />}
              onClick={() => zoomBy(-1)}
              disabled={zoomIndex === 0}
              aria-label="Zoom out"
            />
          </Tooltip>
          <Tooltip title="Fit to screen (0)">
            <Button
              className="lightbox-zoom-level"
              onClick={() => setZoomIndex(0)}
              disabled={zoomIndex === 0}
              aria-label="Fit to screen"
            >
              {Math.round(zoom * 100)}%
            </Button>
          </Tooltip>
          <Tooltip title="Zoom in (+)">
            <Button
              icon={<ZoomInOutlined />}
              onClick={() => zoomBy(1)}
              disabled={
                zoomIndex === ZOOM_STEPS.length - 1 || imageState !== "loaded"
              }
              aria-label="Zoom in"
            />
          </Tooltip>
          <Button
            onClick={() => onNavigate("next")}
            disabled={!hasNext || navigating}
            aria-label="Next photograph (→)"
          >
            Next <RightOutlined />
          </Button>
        </div>

        <div className="lightbox-group">
          <Checkbox
            checked={autoAdvance}
            onChange={(e) => onAutoAdvanceChange(e.target.checked)}
            className="lightbox-auto"
          >
            Go to next after a decision
          </Checkbox>
          <Tooltip title={lockReason}>
            <Button
              icon={<UndoOutlined />}
              disabled={!canDecide || decided === "Pending"}
              onClick={() => onDecide("Pending")}
              aria-label="Return to Pending"
            >
              Pending
            </Button>
          </Tooltip>
          <Tooltip title={lockReason}>
            <Button
              danger
              icon={<CloseOutlined />}
              disabled={!canDecide || decided === "Rejected"}
              loading={saving}
              onClick={() => onDecide("Rejected")}
            >
              Reject
            </Button>
          </Tooltip>
          <Tooltip title={lockReason}>
            <Button
              type="primary"
              className="btn-select"
              icon={<CheckOutlined />}
              disabled={!canDecide || decided === "Selected"}
              loading={saving}
              onClick={() => onDecide("Selected")}
            >
              Select
            </Button>
          </Tooltip>
        </div>
      </footer>
    </div>,
    document.body,
  );
};

/** The photograph's information. Title, description and contestant details exist only once identities are revealed. */
const PhotoDetails = ({ photo }: { photo: AdminPhoto }) => {
  const rows: [string, ReactNode][] = [
    ["Entry code", photo.entryCode ?? "—"],
    ["Theme", themeLabel(photo.theme)],
    ["Award", photo.hasAward ? (photo.awardDetails ? `Yes: ${photo.awardDetails}` : "Yes") : "No"],
    ["Status", photo.status ?? "Pending"],
  ];
  if (photo.reviewedAt) rows.push(["Decided", formatDateTime(photo.reviewedAt)]);
  if (photo.selectionFinalized) rows.push(["Finalized", formatDateTime(photo.selectionFinalizedAt)]);
  if (photo.fileSizeBytes) rows.push(["File size", formatFileSize(photo.fileSizeBytes)]);
  if (photo.identityRevealed) {
    rows.push(
      ["Title", photo.title || "—"],
      ["Location", photo.location || "—"],
      ["Country", photo.country ? countryDisplayName(photo.country) : "—"],
      ["Camera model", photo.cameraModel || "—"],
      ["Description", photo.description || "—"],
      ["Contestant", photo.photographerName || "—"],
      ["Contestant no.", photo.contestantNumber || "—"],
      ["Email", photo.photographerEmail || "—"],
    );
  }
  return (
    <aside id="lightbox-details" className="lightbox-details" aria-label="Photograph details">
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {!photo.identityRevealed && (
        <p className="lightbox-details-note">
          Title, description and contestant details stay hidden while judging is blind (until all three juries have
          submitted their final evaluation).
        </p>
      )}
    </aside>
  );
};

export default ScreeningLightbox;
