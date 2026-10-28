import type { RouteObject } from "react-router-dom";

import Club from "../pages/Club/Club";
import ClubForm from "../pages/Club/ClubForm";
import Board from "../pages/Club/Board/Board";
import BoardForm from "../pages/Club/Board/BoardForm";
import Customers from "../pages/Club/Customers/Customers";
import CustomerForm from "../pages/Club/Customers/CustomerForm";
import type { CustomerKind } from "../types/typesClub";

const root = { label: "Câu lạc bộ", to: "/clubs" };
const customers = { label: "Danh sách Khách hàng" };
// Cùng cấu trúc route cho ba tab, chỉ mở các chế độ có căn cứ từ frame/menu Figma.
const customerRoutes = (["enterprise", "individual", "partner"] as CustomerKind[]).flatMap(
  (kind): RouteObject[] => [
    {
      path: `clubs/:clubId/customers/${kind}`,
      element: <Customers kind={kind} />,
      handle: { breadcrumbs: [root, customers] },
    },
    {
      path: `clubs/:clubId/customers/${kind}/new`,
      element: <CustomerForm kind={kind} mode="create" />,
      handle: {
        breadcrumbs: [
          root,
          customers,
          { label: kind === "partner" ? "Thêm đối tác" : "Thêm Khách hàng" },
        ],
      },
    },
    {
      path: `clubs/:clubId/customers/${kind}/:id`,
      element: <CustomerForm kind={kind} mode="view" />,
      handle: { breadcrumbs: [root, customers, { label: "Chi tiết" }] },
    },
    ...(kind === "partner"
      ? [
          {
            path: `clubs/:clubId/customers/${kind}/:id/edit`,
            element: <CustomerForm kind={kind} mode="edit" />,
            handle: { breadcrumbs: [root, customers, { label: "Chỉnh sửa" }] },
          },
        ]
      : []),
  ],
);

export const clubRoutes: RouteObject[] = [
  {
    path: "clubs",
    element: <Club />,
    handle: { breadcrumbs: [{ label: "Câu lạc bộ" }] },
  },
  {
    path: "clubs/new",
    element: <ClubForm mode="create" />,
    handle: { breadcrumbs: [root, { label: "Thêm mới" }] },
  },
  {
    path: "clubs/:clubId",
    element: <ClubForm mode="view" />,
    handle: { breadcrumbs: [root, { label: "Chi tiết câu lạc bộ" }] },
  },
  {
    path: "clubs/:clubId/board",
    element: <Board />,
    handle: { breadcrumbs: [root, { label: "Danh sách ban điều hành" }] },
  },
  {
    path: "clubs/:clubId/board/new",
    element: <BoardForm mode="create" />,
    handle: { breadcrumbs: [root, { label: "Thêm ban điều hành" }] },
  },
  {
    path: "clubs/:clubId/board/:id",
    element: <BoardForm mode="view" />,
    handle: { breadcrumbs: [root, { label: "Chi tiết ban điều hành" }] },
  },
  {
    path: "clubs/:clubId/board/:id/edit",
    element: <BoardForm mode="edit" />,
    handle: { breadcrumbs: [root, { label: "Chỉnh sửa ban điều hành" }] },
  },
  ...customerRoutes,
];
