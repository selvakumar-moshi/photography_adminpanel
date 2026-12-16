import { Avatar } from "antd";

interface UserAvatarProps {
  name?: string | null;
  size?: number;
}

const GRADIENTS = [
  "linear-gradient(135deg, #e7c977, #a9802f)",
  "linear-gradient(135deg, #7fb59a, #2f7d5b)",
  "linear-gradient(135deg, #e3a273, #b5652b)",
  "linear-gradient(135deg, #8fb3d1, #2f6690)",
  "linear-gradient(135deg, #b9a5d6, #6b4fa0)",
];

const initialsOf = (name?: string | null) =>
  (name ?? "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "?";

/** Initials avatar with a stable colour per name (header, user tables, jury list). */
const UserAvatar = ({ name, size = 36 }: UserAvatarProps) => {
  const hash = [...(name ?? "")].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return (
    <Avatar
      size={size}
      style={{ background: GRADIENTS[hash % GRADIENTS.length], fontWeight: 600, fontSize: size * 0.38, flexShrink: 0 }}
    >
      {initialsOf(name)}
    </Avatar>
  );
};

export default UserAvatar;
