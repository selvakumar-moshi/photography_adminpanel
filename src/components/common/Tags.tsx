import { Tag } from "antd";
import { STATUS_COLORS, THEME_COLORS, THEME_LABELS } from "../../constants/app";
import type { PhotoStatus, PhotoTheme } from "../../services/types";

export const ThemeTag = ({ theme }: { theme: PhotoTheme }) => <Tag color={THEME_COLORS[theme]}>{THEME_LABELS[theme]}</Tag>;

export const StatusTag = ({ status }: { status: PhotoStatus }) => <Tag color={STATUS_COLORS[status]}>{status}</Tag>;

export const AwardTag = ({ hasAward }: { hasAward: boolean }) =>
  hasAward ? <Tag color="gold">Award winner</Tag> : null;
