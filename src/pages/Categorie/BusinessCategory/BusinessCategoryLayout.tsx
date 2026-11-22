import { createContext, useEffect, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import type { MainContext } from "../../../layouts/MainScreen/MainScreen";
import type { Category } from "../../../types/typesCategory";
import { getBusinessCategories } from "../../../services/categoryService";

export type BusinessCategoryContextType = {
  businessCategories: Category[];
  setBusinessCategories: React.Dispatch<React.SetStateAction<Category[]>>;
};

export const BusinessCategoryContext =
  createContext<BusinessCategoryContextType | null>(null);

// Quan ly state va cung cap du lieu danh muc doanh nghiep
function BusinessCategoryLayout() {
  const mainContext = useOutletContext<MainContext>();
  const [businessCategories, setBusinessCategories] = useState<Category[]>([]);

  // Tải danh mục doanh nghiệp từ MSW API
  useEffect(() => {
    let active = true;
    const fetchBusinessCategories = async () => {
      try {
        const data = await getBusinessCategories();
        if (active) {
          setBusinessCategories(
            data.map((item, index) => ({
              id: item.code || String(index + 1),
              code: item.code,
              name: item.name,
              description: item.description || "",
            })),
          );
        }
      } catch {
        if (active) setBusinessCategories([]);
      }
    };
    void fetchBusinessCategories();
    return () => {
      active = false;
    };
  }, []);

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
