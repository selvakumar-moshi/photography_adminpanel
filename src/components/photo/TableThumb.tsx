import { Image } from "antd";
import { thumbnailSrc, type PhotoImageUrls } from "./photoImages";

interface TableThumbProps {
  photo: PhotoImageUrls;
  alt: string;
}

/** Small table-row thumbnail (lazy); its click-to-preview opens the full-quality image. */
const TableThumb = ({ photo, alt }: TableThumbProps) => {
  const src = thumbnailSrc(photo) || undefined;
  return (
    <Image
      src={src}
      alt={alt}
      width={72}
      height={52}
      loading="lazy"
      decoding="async"
      className="table-thumb"
      preview={src ? { src: photo.imageUrl || src } : false}
    />
  );
};

export default TableThumb;
