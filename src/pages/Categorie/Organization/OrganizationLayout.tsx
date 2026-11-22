import { createContext, useEffect, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";

import type { MainContext } from "../../../layouts/MainScreen/MainScreen";
import type { Category } from "../../../types/typesCategory";
import { getOrganizations } from "../../../services/categoryService";

export type OrganizationContextType = {
  organizations: Category[];
  setOrganizations: React.Dispatch<React.SetStateAction<Category[]>>;
};

export const OrganizationContext =
  createContext<OrganizationContextType | null>(null);

// Quan ly state va cung cap du lieu to chuc cho cac trang con
function OrganizationLayout() {
  const mainContext = useOutletContext<MainContext>();

  const [organizations, setOrganizations] = useState<Category[]>([]);

  // Tải danh sách tổ chức liên kết từ MSW API
  useEffect(() => {
    let active = true;
    const fetchOrgs = async () => {
      try {
        const data = await getOrganizations();
        if (active) {
          setOrganizations(
            data.map((item, index) => ({
              id: item.code || String(index + 1),
              code: item.code,
              name: item.name,
              description: item.description || "",
            })),
          );
        }
      } catch {
        if (active) setOrganizations([]);
      }
    };
    void fetchOrgs();
    return () => {
      active = false;
    };
  }, []);

  const organizationContext: OrganizationContextType = {
    organizations,
    setOrganizations,
  };

  return (
    <OrganizationContext.Provider value={organizationContext}>
      <Outlet context={mainContext} />
    </OrganizationContext.Provider>
  );
}

export default OrganizationLayout;
