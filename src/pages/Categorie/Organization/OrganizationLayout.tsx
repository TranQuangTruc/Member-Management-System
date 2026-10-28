
import { createContext, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import type { MainContext } from "../../../layouts/MainScreen/MainScreen";
import type { Organization } from "../../../types/typesOrganization";
import { organizationData } from "../../../data/organization.mock";

export type OrganizationContextType = {
  organizations: Organization[];
  setOrganizations: React.Dispatch<
    React.SetStateAction<Organization[]>
  >;
};

export const OrganizationContext =
  createContext<OrganizationContextType | null>(null);

// Quan ly state va cung cap du lieu to chuc cho cac trang con
function OrganizationLayout() {
  const mainContext = useOutletContext<MainContext>();
  const [organizations, setOrganizations] =
    useState<Organization[]>(organizationData);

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
