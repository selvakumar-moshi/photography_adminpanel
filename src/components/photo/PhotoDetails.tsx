import type { ReactNode } from "react";
import { Image } from "antd";
import { CrownFilled, EnvironmentOutlined } from "@ant-design/icons";
import { EntryCodeTag, ThemeTag } from "../common/Tags";
import type { PhotoTheme } from "../../services/types";

/** Contestant-written fields are absent in blind-judging views; the entry code is then the heading. */
export interface PhotoDetailsData {
  imageUrl: string;
  title?: string | null;
  entryCode?: string | null;
  theme: PhotoTheme;
  description?: string | null;
  country?: string | null;
  location?: string | null;
  hasAward?: boolean;
  awardDetails?: string | null;
}

interface PhotoDetailsProps {
  photo: PhotoDetailsData;
  /** Extra label/value rows (e.g. photographer, status) appended after the standard ones. */
  extraItems?: { key: string; label: string; children: ReactNode }[];
  /** "stacked" = image on top (drawers); "split" = image left, details right (wide modals). */
  layout?: "stacked" | "split";
  /** Content rendered below the details column (e.g. scoring form). */
  children?: ReactNode;
}

/** Large image on a dark mat plus an editorial caption. Used in the admin review drawer and jury scoring. */
const PhotoDetails = ({ photo, extraItems = [], layout = "stacked", children }: PhotoDetailsProps) => {
  const name = photo.title || photo.entryCode || "Photograph";
  const place = [photo.location, photo.country].filter(Boolean).join(", ");
  return (
    <div className={`photo-details photo-details-${layout}`}>
      <div className="photo-details-mat">
        {photo.imageUrl ? (
          <Image src={photo.imageUrl} alt={name} />
        ) : (
          <div className="photo-details-pending">Judging copy is being prepared…</div>
        )}
      </div>

      <div className="photo-details-info">
        <ThemeTag theme={photo.theme} />
        <h3 className={`photo-details-title${photo.title ? "" : " is-code"}`}>{name}</h3>
        {photo.title && photo.entryCode && <EntryCodeTag code={photo.entryCode} />}
        {place && (
          <div className="photo-details-place">
            <EnvironmentOutlined /> {place}
          </div>
        )}
        {photo.description && <p className="photo-details-desc">{photo.description}</p>}

        {photo.hasAward && (
          <div className="photo-details-award">
            <CrownFilled />
            <div>
              <strong>Previously awarded</strong>
              {photo.awardDetails && <span>{photo.awardDetails}</span>}
            </div>
          </div>
        )}

        {extraItems.length > 0 && (
          <dl className="meta-list">
            {extraItems.map((i) => (
              <div key={i.key} className="meta-row">
                <dt>{i.label}</dt>
                <dd>{i.children}</dd>
              </div>
            ))}
          </dl>
        )}

        {children}
      </div>
    </div>
  );
};

export default PhotoDetails;
