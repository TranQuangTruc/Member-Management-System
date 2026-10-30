import { generatePath, Link, useLocation, useMatches, type RouteObject } from "react-router-dom";

import Club from "../pages/Club/Club";
import ClubForm from "../pages/Club/ClubForm";
import CommitteeList from "../pages/Club/Committee/CommitteeList";
import CommitteeForm from "../pages/Club/Committee/CommitteeForm";
import Customers from "../pages/Club/Customers/Customers";
import CustomerForm from "../pages/Club/Customers/CustomerForm";
import type { CustomerKind } from "../types/typesClub";
import crumbStyles from "../components/Breadcrumb/Breadcrumb.module.css";

const customerBase = "clubs/:clubId/customers";
// Dùng nhãn React như router Activity để liên kết đúng Club mà không sửa Breadcrumb chung.
const CustomerCrumb = () => {
  const clubId = useMatches().find((match) => match.params.clubId)?.params.clubId;
  const { pathname } = useLocation();
  if (!clubId) return <>Danh sách khách hàng</>;
  const current = /\/customers\/(enterprise|individual|partner)\/?$/.test(pathname);
  return (
    <Link
      to={generatePath(`/${customerBase}/enterprise`, { clubId: encodeURIComponent(clubId) })}
      className={`${crumbStyles["breadcrumb-link"]} ${current ? crumbStyles["breadcrumb-current"] : ""}`}
    >
      Danh sách khách hàng
    </Link>
  );
};

const root = { label: "Câu lạc bộ", to: "/clubs" };
const customers = { label: <CustomerCrumb /> };
// Cùng cấu trúc route cho ba tab, chỉ mở các chế độ có căn cứ từ frame/menu Figma.
const customerRoutes = (["enterprise", "individual", "partner"] as CustomerKind[]).flatMap(
  (kind): RouteObject[] => [
    {
      path: `${customerBase}/${kind}`,
      element: <Customers kind={kind} />,
      handle: { breadcrumbs: [root, customers] },
    },
    {
      path: `${customerBase}/${kind}/new`,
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
      path: `${customerBase}/${kind}/:id`,
      element: <CustomerForm kind={kind} mode="view" />,
      handle: { breadcrumbs: [root, customers, { label: "Chi tiết" }] },
    },
    ...(kind === "partner" || kind === "individual"
      ? [
          {
            path: `${customerBase}/${kind}/:id/edit`,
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
    path: "clubs/:clubId/committee",
    element: <CommitteeList />,
    handle: { breadcrumbs: [root, { label: "Danh sách ban điều hành" }] },
  },
  {
    path: "clubs/:clubId/committee/new",
    element: <CommitteeForm mode="create" />,
    handle: { breadcrumbs: [root, { label: "Thêm ban điều hành" }] },
  },
  {
    path: "clubs/:clubId/committee/:id",
    element: <CommitteeForm mode="view" />,
    handle: { breadcrumbs: [root, { label: "Chi tiết ban điều hành" }] },
  },
  {
    path: "clubs/:clubId/committee/:id/edit",
    element: <CommitteeForm mode="edit" />,
    handle: { breadcrumbs: [root, { label: "Chỉnh sửa ban điều hành" }] },
  },
  ...customerRoutes,
];
