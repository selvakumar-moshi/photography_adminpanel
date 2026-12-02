import type { ReactNode } from "react";
import {
  AppstoreOutlined,
  BarChartOutlined,
  CameraOutlined,
  DashboardOutlined,
  FileImageOutlined,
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

/** Sidebar entries per role (keys are route paths). */
export const MENU_BY_ROLE: Record<UserRole, MenuEntry[]> = {
  User: [
    { key: ROUTES.dashboard, label: "Dashboard", icon: <DashboardOutlined /> },
    { key: ROUTES.myPhotos, label: "My Photographs", icon: <CameraOutlined /> },
    { key: ROUTES.profile, label: "My Profile", icon: <UserOutlined /> },
    { key: ROUTES.results, label: "Results", icon: <TrophyOutlined /> },
  ],
  Admin: [
    { key: ROUTES.adminDashboard, label: "Dashboard", icon: <DashboardOutlined /> },
    { key: ROUTES.adminUsers, label: "Users", icon: <TeamOutlined /> },
    { key: ROUTES.adminPhotos, label: "Photographs", icon: <FileImageOutlined /> },
    { key: ROUTES.adminEvaluation, label: "Jury Evaluation", icon: <BarChartOutlined /> },
    { key: ROUTES.adminSettings, label: "Contest Settings", icon: <SettingOutlined /> },
    { key: ROUTES.results, label: "Results", icon: <TrophyOutlined /> },
  ],
  Jury: [
    { key: ROUTES.juryDashboard, label: "My Progress", icon: <AppstoreOutlined /> },
    { key: ROUTES.juryEvaluate, label: "Evaluate Photos", icon: <StarOutlined /> },
  ],
};
