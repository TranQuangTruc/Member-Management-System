
import { createContext, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import type { MainContext } from "../../../layouts/MainScreen/MainScreen";
import type { BusinessCategory } from "../../../types/typesBusinessCategory";
import { businessCategoryData } from "../../../data/businessCategory.mock";

export type BusinessCategoryContextType = {
  businessCategories: BusinessCategory[];
  setBusinessCategories: React.Dispatch<
    React.SetStateAction<BusinessCategory[]>
  >;
};

export const BusinessCategoryContext =
  createContext<BusinessCategoryContextType | null>(null);

// Quan ly state va cung cap du lieu danh muc doanh nghiep
function BusinessCategoryLayout() {
  const mainContext = useOutletContext<MainContext>();
  const [businessCategories, setBusinessCategories] =
    useState<BusinessCategory[]>(businessCategoryData);

  const categoryContext: BusinessCategoryContextType = {
    businessCategories,
    setBusinessCategories,
  };

  return (
    <BusinessCategoryContext.Provider value={categoryContext}>
      <Outlet context={mainContext} />
    </BusinessCategoryContext.Provider>
  );
}

export default BusinessCategoryLayout;
