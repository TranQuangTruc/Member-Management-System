import type { RouteObject } from "react-router-dom";
import Categorie, { categorieTabs, CategoryList, CategoryPage, FieldList, FieldPage, simpleCategoryConfig } from "../pages/Categorie/Categorie";

const breadcrumbs = [
  { label: "Cài đặt", to: "/settings/categories" },
  { label: "Danh mục", to: "/settings/categories" },
];

export const categoryRoutes: RouteObject[] = [
  {
    path: "settings/categories",
    element: <Categorie />,
    children: [
      {
        index: true,
        element: <CategoryList kind="industry" />,
        handle: { breadcrumbs: [...breadcrumbs, { label: "Ngành" }] },
      },
      {
        path: "new",
        element: <CategoryPage kind="industry" mode="create" />,
        handle: {
          breadcrumbs: [...breadcrumbs, { label: "Ngành", to: "/settings/categories" }, { label: "Thêm mới" }],
        },
      },
      {
        path: "fields/new",
        element: <FieldPage mode="create" />,
        handle: {
          breadcrumbs: [...breadcrumbs, { label: "Lĩnh vực", to: "/settings/categories/fields" }, { label: "Thêm mới" }],
        },
      },
      {
        path: "fields/:fieldId",
        element: <FieldPage mode="view" />,
        handle: {
          breadcrumbs: [...breadcrumbs, { label: "Lĩnh vực", to: "/settings/categories/fields" }, { label: "Chi tiết" }],
        },
      },
      {
        path: "fields/:fieldId/edit",
        element: <FieldPage mode="edit" />,
        handle: {
          breadcrumbs: [...breadcrumbs, { label: "Lĩnh vực", to: "/settings/categories/fields" }, { label: "Chỉnh sửa" }],
        },
      },
      ...(["market", "targetCustomer"] as const).flatMap((kind): RouteObject[] => {
        const { path, param, label } = simpleCategoryConfig[kind];
        const segment = path.split("/").pop();
        const categoryBreadcrumbs = [...breadcrumbs, { label: categorieTabs.find((tab) => tab.path === path)?.label ?? label, to: path }];
        return [
          {
            path: `${segment}/new`,
            element: <CategoryPage kind={kind} mode="create" />,
            handle: { breadcrumbs: [...categoryBreadcrumbs, { label: "Thêm mới" }] },
          },
          {
            path: `${segment}/:${param}`,
            element: <CategoryPage kind={kind} mode="view" />,
            handle: { breadcrumbs: [...categoryBreadcrumbs, { label: "Chi tiết" }] },
          },
          {
            path: `${segment}/:${param}/edit`,
            element: <CategoryPage kind={kind} mode="edit" />,
            handle: { breadcrumbs: [...categoryBreadcrumbs, { label: "Chỉnh sửa" }] },
          },
        ];
      }),
      {
        path: ":industryId",
        element: <CategoryPage kind="industry" mode="view" />,
        handle: {
          breadcrumbs: [...breadcrumbs, { label: "Ngành", to: "/settings/categories" }, { label: "Chi tiết" }],
        },
      },
      {
        path: ":industryId/edit",
        element: <CategoryPage kind="industry" mode="edit" />,
        handle: {
          breadcrumbs: [...breadcrumbs, { label: "Ngành", to: "/settings/categories" }, { label: "Chỉnh sửa" }],
        },
      },
      ...categorieTabs.slice(1).map((tab): RouteObject => {
        const kind = (Object.keys(simpleCategoryConfig) as (keyof typeof simpleCategoryConfig)[])
          .find((key) => simpleCategoryConfig[key].path === tab.path);
        return {
          path: tab.path.split("/").pop(),
          element: tab.path === "/settings/categories/fields"
            ? <FieldList />
            : kind ? <CategoryList key={kind} kind={kind} /> : null,
          handle: { breadcrumbs: [...breadcrumbs, { label: tab.label }] },
        };
      }),
    ],
  },
];
