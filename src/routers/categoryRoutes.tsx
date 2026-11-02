
import type { RouteObject } from "react-router-dom";
import Categorie, { categorieTabs, CategoryList, CategoryPage, FieldList, FieldPage, simpleCategoryConfig } from "../pages/Categorie/Categorie";

const breadcrumbs = [
  { label: "Cài đặt", to: "/settings/categories" },
  { label: "Danh mục", to: "/settings/categories" },
];

import Categorie from "../pages/Categorie/Categorie";

import CertificateLayout from "../pages/Categorie/Certificate/CertificateLayout";
import CertificatePage from "../pages/Categorie/Certificate/Certificate";
import CertificateForm from "../pages/Categorie/Certificate/CertificateForm";

import OrganizationLayout from "../pages/Categorie/Organization/OrganizationLayout";
import OrganizationPage from "../pages/Categorie/Organization/Organization";
import OrganizationForm from "../pages/Categorie/Organization/OrganizationForm";

import BusinessCategoryLayout from "../pages/Categorie/BusinessCategory/BusinessCategoryLayout";
import BusinessCategoryPage from "../pages/Categorie/BusinessCategory/BusinessCategory";
import BusinessCategoryForm from "../pages/Categorie/BusinessCategory/BusinessCategoryForm";

const CATEGORY_BREADCRUMBS = [
  { label: "Cài đặt", to: "/settings" },
  { label: "Danh mục", to: "/5" },
];

const CERTIFICATE_BREADCRUMBS = [
  ...CATEGORY_BREADCRUMBS,
  { label: "Chứng chỉ", to: "/5" },
];

const ORGANIZATION_BREADCRUMBS = [
  ...CATEGORY_BREADCRUMBS,
  { label: "Tổ chức", to: "/6" },
];

const BUSINESS_CATEGORY_BREADCRUMBS = [
  ...CATEGORY_BREADCRUMBS,
  { label: "Doanh nghiệp", to: "/7" },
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
    handle: {
      breadcrumbs: CATEGORY_BREADCRUMBS,
    },
  },

  // Danh muc chung chi
  {
    path: "5",
    element: <CertificateLayout />,
    handle: {
      breadcrumbs: CERTIFICATE_BREADCRUMBS,
    },
    children: [
      {
        element: <Categorie />,
        children: [
          {
            index: true,
            element: <CertificatePage />,
          },
        ],
      },
      {
        path: "create",
        element: <CertificateForm mode="create" />,
        handle: {
          breadcrumbs: [
            ...CERTIFICATE_BREADCRUMBS,
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: ":certificateId",
        element: <CertificateForm mode="detail" />,
        handle: {
          breadcrumbs: [
            ...CERTIFICATE_BREADCRUMBS,
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: ":certificateId/edit",
        element: <CertificateForm mode="edit" />,
        handle: {
          breadcrumbs: [
            ...CERTIFICATE_BREADCRUMBS,
            { label: "Chỉnh sửa" },
          ],
        },
      },
    ],
  },

  // Danh muc to chuc
  {
    path: "6",
    element: <OrganizationLayout />,
    handle: {
      breadcrumbs: ORGANIZATION_BREADCRUMBS,
    },
    children: [
      {
        element: <Categorie />,
        children: [
          {
            index: true,
            element: <OrganizationPage />,
          },
        ],
      },
      {
        path: "create",
        element: <OrganizationForm mode="create" />,
        handle: {
          breadcrumbs: [
            ...ORGANIZATION_BREADCRUMBS,
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: ":organizationId",
        element: <OrganizationForm mode="detail" />,
        handle: {
          breadcrumbs: [
            ...ORGANIZATION_BREADCRUMBS,
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: ":organizationId/edit",
        element: <OrganizationForm mode="edit" />,
        handle: {
          breadcrumbs: [
            ...ORGANIZATION_BREADCRUMBS,
            { label: "Chỉnh sửa" },
          ],
        },
      },
    ],
  },

  // Danh muc doanh nghiep
  {
    path: "7",
    element: <BusinessCategoryLayout />,
    handle: {
      breadcrumbs: BUSINESS_CATEGORY_BREADCRUMBS,
    },
    children: [
      {
        element: <Categorie />,
        children: [
          {
            index: true,
            element: <BusinessCategoryPage />,
          },
        ],
      },
      {
        path: "create",
        element: <BusinessCategoryForm mode="create" />,
        handle: {
          breadcrumbs: [
            ...BUSINESS_CATEGORY_BREADCRUMBS,
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: ":businessCategoryId",
        element: <BusinessCategoryForm mode="detail" />,
        handle: {
          breadcrumbs: [
            ...BUSINESS_CATEGORY_BREADCRUMBS,
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: ":businessCategoryId/edit",
        element: <BusinessCategoryForm mode="edit" />,
        handle: {
          breadcrumbs: [
            ...BUSINESS_CATEGORY_BREADCRUMBS,
            { label: "Chỉnh sửa" },
          ],
        },
      },
    ],
  },
];
