import type { ReactNode } from "react";
import { Descriptions, Flex, Image } from "antd";
import { AwardTag, ThemeTag } from "../common/Tags";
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
  /** Extra Descriptions rows (e.g. photographer, status) appended after the standard ones. */
  extraItems?: { key: string; label: string; children: ReactNode }[];
}

/** Large image + description list. Used in admin review drawer and jury scoring modal. */
const PhotoDetails = ({ photo, extraItems = [] }: PhotoDetailsProps) => (
  <Flex vertical gap={16}>
    <Image src={photo.imageUrl} alt={photo.title} style={{ maxHeight: 420, objectFit: "contain", width: "100%" }} />
    <Descriptions
      column={1}
      size="small"
      bordered
      items={[
        { key: "title", label: "Title", children: photo.title },
        { key: "theme", label: "Theme", children: <ThemeTag theme={photo.theme} /> },
        { key: "description", label: "Description", children: photo.description },
        { key: "location", label: "Location", children: `${photo.location}, ${photo.country}` },
        {
          key: "award",
          label: "Award",
          children: photo.hasAward ? (
            <>
              <AwardTag hasAward /> {photo.awardDetails}
            </>
          ) : (
            "No"
          ),
        },
        ...extraItems,
      ]}
    />
  </Flex>
);

export default PhotoDetails;
