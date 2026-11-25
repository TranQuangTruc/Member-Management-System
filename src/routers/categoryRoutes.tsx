import type { ReactElement } from "react";
import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";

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

import ProtectedRoute from "../components/Guard/ProtectedRoute";
import { usePermission } from "../hooks/usePermission";

const breadcrumbs = [
  { label: "Cài đặt", to: "/settings/categories" },
  { label: "Danh mục", to: "/settings/categories" },
];

interface CategoryGuardProps {
  children: ReactElement;
  permision?: string;
  anyPermisions?: string[];
}

// Bỏ qua kiểm tra quyền truy cập danh mục trong môi trường development.
const CategoryGuard = ({
  children,
  permision,
  anyPermisions,
}: CategoryGuardProps) => {
  if (process.env.NODE_ENV === "development") {
    return <>{children}</>;
  }

  return (
    <ProtectedRoute permision={permision} anyPermisions={anyPermisions}>
      {children}
    </ProtectedRoute>
  );
};

// Component tự động chọn tab danh mục đầu tiên mà người dùng có quyền.
const CategoryIndex = () => {
  const { hasPermission, isLoading } = usePermission();

  if (isLoading) {
    return null;
  }

  // Mặc định hiển thị danh mục Ngành trong development.
  if (process.env.NODE_ENV === "development") {
    return <CategoryList kind="industry" />;
  }

  if (hasPermission("15.1")) {
    return <CategoryList kind="industry" />;
  }
  if (hasPermission("16.1")) {
    return <Navigate to="/settings/categories/fields" replace />;
  }
  if (hasPermission("17.1")) {
    return <Navigate to="/settings/categories/markets" replace />;
  }
  if (hasPermission("18.1")) {
    return <Navigate to="/settings/categories/target-customers" replace />;
  }
  if (hasPermission("19.1")) {
    return <Navigate to="/settings/categories/certificates" replace />;
  }
  if (hasPermission("20.1")) {
    return <Navigate to="/settings/categories/organizations" replace />;
  }
  if (hasPermission("21.1")) {
    return <Navigate to="/settings/categories/enterprises" replace />;
  }

  return <Navigate to="/403" replace />;
};

export const categoryRoutes: RouteObject[] = [
  {
    path: "settings/categories",
    element: (
      <CategoryGuard
        anyPermisions={[
          "15.1",
          "16.1",
          "17.1",
          "18.1",
          "19.1",
          "20.1",
          "21.1",
        ]}
      >
        <Categorie />
      </CategoryGuard>
    ),
    handle: {
      breadcrumbs,
    },
    children: [
      // Danh muc nganh
      {
        index: true,
        element: <CategoryIndex />,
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
        element: (
          <CategoryGuard permision="15.4">
            <CategoryPage kind="industry" mode="create" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="15.3">
            <CategoryPage kind="industry" mode="edit" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="15.1">
            <CategoryPage kind="industry" mode="view" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="16.1">
            <FieldList />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="16.4">
            <FieldPage mode="create" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="16.3">
            <FieldPage mode="edit" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="16.1">
            <FieldPage mode="view" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="17.4">
            <CategoryPage kind="market" mode="create" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="17.3">
            <CategoryPage kind="market" mode="edit" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="17.1">
            <CategoryPage kind="market" mode="view" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="17.1">
            <CategoryList key="market" kind="market" />
          </CategoryGuard>
        ),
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
        element: (
          <CategoryGuard permision="18.4">
            <CategoryPage kind="targetCustomer" mode="create" />
          </CategoryGuard>
        ),
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            {
              label: "Khách hàng mục tiêu",
              to: "/settings/categories/target-customers",
            },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: "target-customers/:targetCustomerId/edit",
        element: (
          <CategoryGuard permision="18.3">
            <CategoryPage kind="targetCustomer" mode="edit" />
          </CategoryGuard>
        ),
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            {
              label: "Khách hàng mục tiêu",
              to: "/settings/categories/target-customers",
            },
            { label: "Chỉnh sửa" },
          ],
        },
      },
      {
        path: "target-customers/:targetCustomerId",
        element: (
          <CategoryGuard permision="18.1">
            <CategoryPage kind="targetCustomer" mode="view" />
          </CategoryGuard>
        ),
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            {
              label: "Khách hàng mục tiêu",
              to: "/settings/categories/target-customers",
            },
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: "target-customers",
        element: (
          <CategoryGuard permision="18.1">
            <CategoryList key="targetCustomer" kind="targetCustomer" />
          </CategoryGuard>
        ),
        handle: {
          breadcrumbs: [
            { label: "Cài đặt", to: "/settings/categories" },
            { label: "Danh mục", to: "/settings/categories" },
            {
              label: "Khách hàng mục tiêu",
              to: "/settings/categories/target-customers",
            },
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
            element: (
              <CategoryGuard permision="19.1">
                <CertificatePage />
              </CategoryGuard>
            ),
          },
          {
            path: "create",
            element: (
              <CategoryGuard permision="19.4">
                <CertificateForm mode="create" />
              </CategoryGuard>
            ),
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
            element: (
              <CategoryGuard permision="19.3">
                <CertificateForm mode="edit" />
              </CategoryGuard>
            ),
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
            element: (
              <CategoryGuard permision="19.1">
                <CertificateForm mode="detail" />
              </CategoryGuard>
            ),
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
            element: (
              <CategoryGuard permision="20.1">
                <OrganizationPage />
              </CategoryGuard>
            ),
          },
          {
            path: "create",
            element: (
              <CategoryGuard permision="20.4">
                <OrganizationForm mode="create" />
              </CategoryGuard>
            ),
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
            element: (
              <CategoryGuard permision="20.3">
                <OrganizationForm mode="edit" />
              </CategoryGuard>
            ),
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
            element: (
              <CategoryGuard permision="20.1">
                <OrganizationForm mode="detail" />
              </CategoryGuard>
            ),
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
            element: (
              <CategoryGuard permision="21.1">
                <BusinessCategoryPage />
              </CategoryGuard>
            ),
          },
          {
            path: "create",
            element: (
              <CategoryGuard permision="21.4">
                <BusinessCategoryForm mode="create" />
              </CategoryGuard>
            ),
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
            element: (
              <CategoryGuard permision="21.3">
                <BusinessCategoryForm mode="edit" />
              </CategoryGuard>
            ),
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
            element: (
              <CategoryGuard permision="21.1">
                <BusinessCategoryForm mode="detail" />
              </CategoryGuard>
            ),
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