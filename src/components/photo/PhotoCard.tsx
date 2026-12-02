import type { ReactNode } from "react";
import { Image } from "antd";
import { EnvironmentOutlined, ExpandOutlined } from "@ant-design/icons";
import { AwardTag, ThemeTag } from "../common/Tags";
import type { PhotoTheme } from "../../services/types";

export interface PhotoCardData {
  imageUrl: string;
  title: string;
  theme: PhotoTheme;
  location?: string;
  country?: string;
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

  return (
    <article className={`photo-card${selected ? " is-selected" : ""}${onOpen ? " is-clickable" : ""}`}>
      <div className="photo-card-media">
        {onOpen ? (
          <button type="button" className="photo-card-open" onClick={onOpen} aria-label={`Open ${photo.title}`}>
            <img src={photo.imageUrl} alt={photo.title} loading="lazy" decoding="async" onError={(e) => (e.currentTarget.src = FALLBACK)} />
          </button>
        ) : (
          <Image
            src={photo.imageUrl}
            alt={photo.title}
            loading="lazy"
            decoding="async"
            fallback={FALLBACK}
            preview={{ cover: <span className="photo-card-zoom"><ExpandOutlined /> View</span> }}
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
        <div className="photo-card-title" title={photo.title}>
          {photo.title}
        </div>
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
