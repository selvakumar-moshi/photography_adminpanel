import { useState, type ReactNode } from "react";
import { Image } from "antd";
import { EnvironmentOutlined, ExpandOutlined } from "@ant-design/icons";
import { AwardTag, EntryCodeTag, ThemeTag } from "../common/Tags";
import type { PhotoTheme } from "../../services/types";
import { thumbnailSrc } from "./photoImages";

export interface PhotoCardData {
  /** Full-quality image: opened in the preview / popup only. */
  imageUrl: string;
  /** Small gallery thumbnail shown on the card (Admin, Process Admin, Jury); falls back to imageUrl. */
  thumbnailUrl?: string | null;
  /** Absent in blind-judging views: the entry code is then shown as the name. */
  title?: string | null;
  entryCode?: string | null;
  theme: PhotoTheme;
  location?: string | null;
  country?: string | null;
  hasAward?: boolean;
}

interface PhotoCardProps {
  photo: PhotoCardData;
  /** Extra pills shown under the title (e.g. status, lock). */
  tags?: ReactNode;
  /** Overlay in the top-right corner of the image (score, status, checkbox). */
  badge?: ReactNode;
  /** Quick actions revealed over the bottom of the image on hover. */
  overlayActions?: ReactNode;
  /** Footer action buttons. */
  actions?: ReactNode[];
  children?: ReactNode;
  /** When set, clicking the image calls this (e.g. open scoring) instead of the lightbox. */
  onOpen?: () => void;
  selected?: boolean;
}

const FALLBACK =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='%23ece8de'/></svg>";

/** Gallery tile used by participant, admin, jury and results views. */
const PhotoCard = ({ photo, tags, badge, overlayActions, actions, children, onOpen, selected }: PhotoCardProps) => {
  const place = [photo.location, photo.country].filter(Boolean).join(", ");
  const name = photo.title || photo.entryCode || "Photograph";
  // The card shows the small thumbnail; an empty URL means the judging copy is still being prepared: plain placeholder.
  const src = thumbnailSrc(photo) || FALLBACK;
  // Shimmer placeholder until this tile's image has arrived (reset when the card shows another image).
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loading = src !== FALLBACK && loadedSrc !== src;
  const done = () => setLoadedSrc(src);

  return (
    <article className={`photo-card${selected ? " is-selected" : ""}${onOpen ? " is-clickable" : ""}`}>
      <div className={`photo-card-media${loading ? " is-loading" : ""}`}>
        {onOpen ? (
          <button type="button" className="photo-card-open" onClick={onOpen} aria-label={`Open ${name}`}>
            <img
              src={src}
              alt={name}
              loading="lazy"
              decoding="async"
              onLoad={done}
              onError={(e) => {
                done();
                e.currentTarget.src = FALLBACK;
              }}
            />
          </button>
        ) : (
          <Image
            src={src}
            alt={name}
            loading="lazy"
            decoding="async"
            fallback={FALLBACK}
            onLoad={done}
            onError={done}
            // The preview opens the full-quality image, not the thumbnail.
            preview={{ src: photo.imageUrl || src, cover: <span className="photo-card-zoom"><ExpandOutlined /> View</span> }}
          />
        )}
        <div className="photo-card-shade" />
        <div className="photo-card-theme">
          <ThemeTag theme={photo.theme} variant="glass" />
        </div>
        {badge && <div className="photo-card-badge">{badge}</div>}
        {overlayActions && <div className="photo-card-overlay-actions">{overlayActions}</div>}
      </div>

      <div className="photo-card-body">
        <div className={`photo-card-title${photo.title ? "" : " is-code"}`} title={name}>
          {name}
        </div>
        {photo.title && photo.entryCode && <EntryCodeTag code={photo.entryCode} />}
        {place && (
          <div className="photo-card-place">
            <EnvironmentOutlined /> {place}
          </div>
        )}
        {(photo.hasAward || tags) && (
          <div className="photo-card-tags">
            {photo.hasAward && <AwardTag hasAward />}
            {tags}
          </div>
        )}
        {children}
      </div>

      {actions && actions.length > 0 && <div className="photo-card-actions">{actions}</div>}
    </article>
  );
};

export default PhotoCard;
