import type { ReactNode } from "react";
import { Image } from "antd";
import { CrownFilled, EnvironmentOutlined } from "@ant-design/icons";
import { ThemeTag } from "../common/Tags";
import type { PhotoTheme } from "../../services/types";

export interface PhotoDetailsData {
  imageUrl: string;
  title: string;
  theme: PhotoTheme;
  description: string;
  country: string;
  location: string;
  hasAward: boolean;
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
const PhotoDetails = ({ photo, extraItems = [], layout = "stacked", children }: PhotoDetailsProps) => (
  <div className={`photo-details photo-details-${layout}`}>
    <div className="photo-details-mat">
      <Image src={photo.imageUrl} alt={photo.title} />
    </div>

    <div className="photo-details-info">
      <ThemeTag theme={photo.theme} />
      <h3 className="photo-details-title">{photo.title}</h3>
      <div className="photo-details-place">
        <EnvironmentOutlined /> {photo.location}, {photo.country}
      </div>
      <p className="photo-details-desc">{photo.description}</p>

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

export default PhotoDetails;
