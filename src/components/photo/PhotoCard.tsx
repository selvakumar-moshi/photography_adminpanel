import type { ReactNode } from "react";
import { Card, Flex, Image, Typography } from "antd";
import { EnvironmentOutlined } from "@ant-design/icons";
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
  /** Extra tags shown next to the theme (e.g. status, score). */
  tags?: ReactNode;
  actions?: ReactNode[];
  children?: ReactNode;
}

/** Photo thumbnail card used in participant, admin and jury views. */
const PhotoCard = ({ photo, tags, actions, children }: PhotoCardProps) => (
  <Card
    className="photo-card"
    cover={
      <Image
        src={photo.imageUrl}
        alt={photo.title}
        height={200}
        style={{ objectFit: "cover", width: "100%" }}
        fallback="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='200'><rect width='100%' height='100%' fill='%23f0f0f0'/></svg>"
      />
    }
    actions={actions}
  >
    <Flex gap={4} wrap style={{ marginBottom: 8 }}>
      <ThemeTag theme={photo.theme} />
      {photo.hasAward !== undefined && <AwardTag hasAward={photo.hasAward} />}
      {tags}
    </Flex>
    <Typography.Text strong ellipsis={{ tooltip: photo.title }} style={{ display: "block" }}>
      {photo.title}
    </Typography.Text>
    {(photo.location || photo.country) && (
      <Typography.Text type="secondary" ellipsis style={{ display: "block", fontSize: 12 }}>
        <EnvironmentOutlined /> {[photo.location, photo.country].filter(Boolean).join(", ")}
      </Typography.Text>
    )}
    {children}
  </Card>
);

export default PhotoCard;
