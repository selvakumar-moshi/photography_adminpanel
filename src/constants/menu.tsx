import type { ReactNode } from "react";
import {
  AppstoreOutlined,
  BarChartOutlined,
  CameraOutlined,
  FileImageOutlined,
  HomeOutlined,
  SettingOutlined,
  StarOutlined,
  TeamOutlined,
  TrophyOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { ROUTES } from "./routes";
import type { UserRole } from "../services/types";

export interface MenuEntry {
  key: string;
  label: string;
  icon: ReactNode;
}

/**
 * Top navigation per role (keys are route paths). Each entry is a distinct job:
 * participants get an overview, a place to manage photographs and their profile. They have no
 * Results entry: DJMPC 2027 results are sent to contestants by email and phone.
 */
export const MENU_BY_ROLE: Record<UserRole, MenuEntry[]> = {
  User: [
    { key: ROUTES.dashboard, label: "Overview", icon: <HomeOutlined /> },
    { key: ROUTES.myPhotos, label: "My Photographs", icon: <CameraOutlined /> },
    { key: ROUTES.profile, label: "Profile", icon: <UserOutlined /> },
  ],
  Admin: [
    { key: ROUTES.adminDashboard, label: "Overview", icon: <HomeOutlined /> },
    { key: ROUTES.adminPhotos, label: "Photographs", icon: <FileImageOutlined /> },
    { key: ROUTES.adminUsers, label: "People", icon: <TeamOutlined /> },
    { key: ROUTES.adminEvaluation, label: "Judging", icon: <BarChartOutlined /> },
    { key: ROUTES.adminSettings, label: "Settings", icon: <SettingOutlined /> },
    { key: ROUTES.results, label: "Results", icon: <TrophyOutlined /> },
  ],
  Jury: [
    { key: ROUTES.juryDashboard, label: "Overview", icon: <AppstoreOutlined /> },
    { key: ROUTES.juryEvaluate, label: "Evaluate", icon: <StarOutlined /> },
    { key: ROUTES.results, label: "Results", icon: <TrophyOutlined /> },
  ],
};
