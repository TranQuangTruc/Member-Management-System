import type { RouteObject } from "react-router-dom";
import MembershipLevel from "../pages/MembershipLevel/MembershipLevel";
import LevelPage from "../pages/MembershipLevel/LevelPage";

const levelPath = "/settings/membership-levels";
const breadcrumbs = [
  { label: "Cài đặt", to: levelPath },
  { label: "Hạng thành viên", to: levelPath },
];

export const levelRoutes: RouteObject[] = [
  {
    path: "settings/membership-levels",
    element: <MembershipLevel />,
    handle: {
      breadcrumbs: [{ label: "Cài đặt", to: levelPath }, { label: "Hạng thành viên" }],
    },
  },
  {
    path: "settings/membership-levels/:id",
    element: <LevelPage mode="view" />,
    handle: {
      breadcrumbs: [...breadcrumbs, { label: "Thông tin chi tiết" }],
    },
  },
  {
    path: "settings/membership-levels/:id/edit",
    element: <LevelPage mode="edit" />,
    handle: {
      breadcrumbs: [...breadcrumbs, { label: "Chỉnh sửa thông tin" }],
    },
  },
];
