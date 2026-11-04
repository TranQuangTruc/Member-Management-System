
import type { RouteObject } from "react-router-dom";

import Categorie, {
  CategoryList,
  CategoryPage,
  FieldList,
  FieldPage,
} from "../pages/Categorie/Categorie";

import CertificateLayout from "../pages/Categorie/Certificate/CertificateLayout";
import CertificatePage from "../pages/Categorie/Certificate/Certificate";
import CertificateForm from "../pages/Categorie/Certificate/CertificateForm";

import OrganizationLayout from "../pages/Categorie/Organization/OrganizationLayout";
import OrganizationPage from "../pages/Categorie/Organization/Organization";
import OrganizationForm from "../pages/Categorie/Organization/OrganizationForm";

import BusinessCategoryLayout from "../pages/Categorie/BusinessCategory/BusinessCategoryLayout";
import BusinessCategoryPage from "../pages/Categorie/BusinessCategory/BusinessCategory";
import BusinessCategoryForm from "../pages/Categorie/BusinessCategory/BusinessCategoryForm";

const breadcrumbs = [
  { label: "Cài đặt", to: "/settings/categories" },
  { label: "Danh mục", to: "/settings/categories" },
];

const categoryPath = "/settings/categories";

export const categoryRoutes: RouteObject[] = [
  {
    path: "settings/categories",
    element: <Categorie />,
    handle: {
      breadcrumbs,
    },
    children: [
      // Danh muc nganh
      {
        index: true,
        element: <CategoryList kind="industry" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Ngành" },
          ],
        },
      },
      {
        path: "new",
        element: <CategoryPage kind="industry" mode="create" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Ngành", to: "/settings/categories" },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: ":industryId/edit",
        element: <CategoryPage kind="industry" mode="edit" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Ngành", to: "/settings/categories" },
            { label: "Chỉnh sửa" },
          ],
        },
      },
      {
        path: ":industryId",
        element: <CategoryPage kind="industry" mode="view" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Ngành", to: "/settings/categories" },
            { label: "Chi tiết" },
          ],
        },
      },
      // Danh muc linh vuc
      {
        path: "fields",
        element: <FieldList />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Lĩnh vực" },
          ],
        },
      },
      {
        path: "fields/new",
        element: <FieldPage mode="create" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Lĩnh vực", to: "/settings/categories/fields" },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: "fields/:fieldId/edit",
        element: <FieldPage mode="edit" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Lĩnh vực", to: "/settings/categories/fields" },
            { label: "Chỉnh sửa" },
          ],
        },
      },
      {
        path: "fields/:fieldId",
        element: <FieldPage mode="view" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Lĩnh vực", to: "/settings/categories/fields" },
            { label: "Chi tiết" },
          ],
        },
      },
      // Danh muc thi truong va khach hang muc tieu
      {
        path: "markets/new",
        element: <CategoryPage kind="market" mode="create" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Thị trường", to: "/settings/categories/markets" },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: "markets/:marketId/edit",
        element: <CategoryPage kind="market" mode="edit" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Thị trường", to: "/settings/categories/markets" },
            { label: "Chỉnh sửa" },
          ],
        },
      },
      {
        path: "markets/:marketId",
        element: <CategoryPage kind="market" mode="view" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Thị trường", to: "/settings/categories/markets" },
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: "markets",
        element: <CategoryList key="market" kind="market" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Thị trường", to: "/settings/categories/markets" },
          ],
        },
      },
      {
        path: "target-customers/new",
        element: <CategoryPage kind="targetCustomer" mode="create" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Khách hàng mục tiêu", to: "/settings/categories/target-customers" },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: "target-customers/:targetCustomerId/edit",
        element: <CategoryPage kind="targetCustomer" mode="edit" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Khách hàng mục tiêu", to: "/settings/categories/target-customers" },
            { label: "Chỉnh sửa" },
          ],
        },
      },
      {
        path: "target-customers/:targetCustomerId",
        element: <CategoryPage kind="targetCustomer" mode="view" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Khách hàng mục tiêu", to: "/settings/categories/target-customers" },
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: "target-customers",
        element: <CategoryList key="targetCustomer" kind="targetCustomer" />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            { label: "Khách hàng mục tiêu", to: "/settings/categories/target-customers" },
          ],
        },
      },
      // Danh muc chung chi
      {
        path: "certificates",
        element: <CertificateLayout />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            {
              label: "Chứng chỉ",
              to: "/settings/categories/certificates",
            },
          ],
        },
        children: [
          {
            index: true,
            element: <CertificatePage />,
          },
          {
            path: "create",
            element: <CertificateForm mode="create" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Chứng chỉ",
                  to: "/settings/categories/certificates",
                },
                { label: "Thêm mới" },
              ],
            },
          },
          {
            path: ":certificateId/edit",
            element: <CertificateForm mode="edit" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Chứng chỉ",
                  to: "/settings/categories/certificates",
                },
                { label: "Chỉnh sửa" },
              ],
            },
          },
          {
            path: ":certificateId",
            element: <CertificateForm mode="detail" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Chứng chỉ",
                  to: "/settings/categories/certificates",
                },
                { label: "Chi tiết" },
              ],
            },
          },
        ],
      },

      // Danh muc to chuc
      {
        path: "organizations",
        element: <OrganizationLayout />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            {
              label: "Tổ chức",
              to: "/settings/categories/organizations",
            },
          ],
        },
        children: [
          {
            index: true,
            element: <OrganizationPage />,
          },
          {
            path: "create",
            element: <OrganizationForm mode="create" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Tổ chức",
                  to: "/settings/categories/organizations",
                },
                { label: "Thêm mới" },
              ],
            },
          },
          {
            path: ":organizationId/edit",
            element: <OrganizationForm mode="edit" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Tổ chức",
                  to: "/settings/categories/organizations",
                },
                { label: "Chỉnh sửa" },
              ],
            },
          },
          {
            path: ":organizationId",
            element: <OrganizationForm mode="detail" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Tổ chức",
                  to: "/settings/categories/organizations",
                },
                { label: "Chi tiết" },
              ],
            },
          },
        ],
      },

      // Danh muc doanh nghiep
      {
        path: "enterprises",
        element: <BusinessCategoryLayout />,
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            {
              label: "Doanh nghiệp",
              to: "/settings/categories/enterprises",
            },
          ],
        },
        children: [
          {
            index: true,
            element: <BusinessCategoryPage />,
          },
          {
            path: "create",
            element: <BusinessCategoryForm mode="create" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Doanh nghiệp",
                  to: "/settings/categories/enterprises",
                },
                { label: "Thêm mới" },
              ],
            },
          },
          {
            path: ":businessCategoryId/edit",
            element: <BusinessCategoryForm mode="edit" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Doanh nghiệp",
                  to: "/settings/categories/enterprises",
                },
                { label: "Chỉnh sửa" },
              ],
            },
          },
          {
            path: ":businessCategoryId",
            element: <BusinessCategoryForm mode="detail" />,
            handle: {
              breadcrumbs: [
                { label: "Cài đặt", to: "/settings/categories" },
                { label: "Danh mục", to: "/settings/categories" },
                {
                  label: "Doanh nghiệp",
                  to: "/settings/categories/enterprises",
                },
                { label: "Chi tiết" },
              ],
            },
          },
        ],
      },
    ],
  },
];
