import { Link, useMatches, type RouteObject } from "react-router-dom";

import Activity from "../pages/Activity/Activity";
import ActivityPage from "../pages/Activity/ActivityPage";
import Participants from "../pages/Activity/Participants";
import styles from "../components/Breadcrumb/Breadcrumb.module.css";

// Đọc ID từ route đang khớp vì Breadcrumb được render tại Header của MainScreen.
const ActivityCrumb = () => {
  const id = useMatches().find((match) => match.params.id)?.params.id;
  return id ? <Link to={`/activities/${encodeURIComponent(id)}`} className={styles["breadcrumb-link"]}>Chi tiết hoạt động</Link> : <>Chi tiết hoạt động</>;
};

const rootCrumb = { label: "Hoạt động", to: "/activities" };

export const activityRoutes: RouteObject[] = [
  {
    path: "activities",
    children: [
      { index: true, element: <Activity />, handle: { breadcrumbs: [{ label: "Hoạt động" }] } },
      { path: "new", element: <ActivityPage mode="create" />, handle: { breadcrumbs: [rootCrumb, { label: "Thêm hoạt động" }] } },
      {
        path: ":id",
        children: [
          { index: true, element: <ActivityPage mode="view" />, handle: { breadcrumbs: [rootCrumb, { label: "Chi tiết hoạt động" }] } },
          { path: "edit", element: <ActivityPage mode="edit" />, handle: { breadcrumbs: [rootCrumb, { label: "Cập nhật hoạt động" }] } },
          { path: "participants", element: <Participants />, handle: { breadcrumbs: [rootCrumb, { label: <ActivityCrumb /> }, { label: "Danh sách Khách hàng" }] } },
        ],
      },
    ],
  },
];
