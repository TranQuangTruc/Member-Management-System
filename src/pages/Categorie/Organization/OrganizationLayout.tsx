
import { useCallback } from "react";
import { Outlet, useOutletContext } from "react-router-dom";

import type { MainContext } from "../../../layouts/MainScreen/MainScreen";
import type { Category } from "../../../types/typesCategory";
import {
  getOrganizations,
  createOrganization,
  updateOrganization,
  deleteOrganization,
} from "../../../services/categoryService";
import { useCategoryResource } from "../../../hooks/useCategoryResource";

// Du lieu tao moi to chuc
type CreateOrganizationPayload = {
  code: string;
  name: string;
  description?: string;
};

// Du lieu cap nhat to chuc
type UpdateOrganizationPayload = {
  name: string;
  description?: string;
};

// Context du lieu to chuc cho cac trang con
export type OrganizationContextType = {
  organizations: Category[];
  items: Category[];
  loading: boolean;
  error: string | null;
  actionError: string | null;
  submitting: boolean;
  reload: () => Promise<void>;
  createItem: (data: CreateOrganizationPayload) => Promise<boolean>;
  updateItem: (
    code: string,
    data: UpdateOrganizationPayload,
  ) => Promise<boolean>;
  deleteItem: (code: string) => Promise<boolean>;
};

// Quan ly state va cung cap du lieu to chuc cho cac trang con
function OrganizationLayout() {
  const mainContext = useOutletContext<MainContext>();

  // Giu on dinh ham lay danh sach to chuc
  const listOrganizations = useCallback(
    (signal?: AbortSignal) => getOrganizations(undefined, signal),
    [],
  );

  // Giu on dinh ham chuyen doi du lieu to chuc
  const mapOrganization = useCallback(
    (item: any, index: number): Category => ({
      id: item.code || String(index + 1),
      code: item.code,
      name: item.name,
      description: item.description || "",
    }),
    [],
  );

  const {
    items,
    loading,
    error,
    actionError,
    submitting,
    reload,
    createItem,
    updateItem,
    deleteItem,
  } = useCategoryResource<
    Category,
    CreateOrganizationPayload,
    UpdateOrganizationPayload
  >({
    resourceLabel: "tổ chức",
    list: listOrganizations,
    mapItem: mapOrganization,
    create: createOrganization,
    update: updateOrganization,
    remove: deleteOrganization,
  });

  const organizationContext: OrganizationContextType = {
    organizations: items,
    items,
    loading,
    error,
    actionError,
    submitting,
    reload,
    createItem,
    updateItem,
    deleteItem,
  };

  return <Outlet context={{ ...mainContext, ...organizationContext }} />;
}

export default OrganizationLayout;
