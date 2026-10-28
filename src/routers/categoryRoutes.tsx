
import type { RouteObject } from "react-router-dom";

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
