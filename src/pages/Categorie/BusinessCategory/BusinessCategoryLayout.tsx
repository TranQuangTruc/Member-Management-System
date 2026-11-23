import { createContext, useEffect, useRef, useState } from "react";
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

// Quản lý state và cung cấp dữ liệu danh mục doanh nghiệp
function BusinessCategoryLayout() {
  const mainContext = useOutletContext<MainContext>();
  const [businessCategories, setBusinessCategories] = useState<Category[]>([]);
  const fetchedRef = useRef(false);

  // Tải danh mục doanh nghiệp từ API
  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchBusinessCategories = async () => {
      try {
        const data = await getBusinessCategories();
        setBusinessCategories(
          data.map((item, index) => ({
            id: item.code || String(index + 1),
            code: item.code,
            name: item.name,
            description: item.description || "",
          })),
        );
      } catch {
        setBusinessCategories([]);
      }
    };

    void fetchBusinessCategories();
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