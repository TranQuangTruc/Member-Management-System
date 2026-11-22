import { createContext, useEffect, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";

import type { MainContext } from "../../../layouts/MainScreen/MainScreen";
import type { Category } from "../../../types/typesCategory";
import { getCertificates } from "../../../services/categoryService";

export type CertificateContextType = {
  certificates: Category[];
  setCertificates: React.Dispatch<React.SetStateAction<Category[]>>;
};

export const CertificateContext = createContext<CertificateContextType | null>(
  null,
);

// Quan ly state va cung cap du lieu danh muc chung chi
function CertificateLayout() {
  const mainContext = useOutletContext<MainContext>();

  const [certificates, setCertificates] = useState<Category[]>([]);

  // Tải danh sách chứng chỉ từ MSW API
  useEffect(() => {
    let active = true;
    const fetchCertificates = async () => {
      try {
        const data = await getCertificates();
        if (active) {
          setCertificates(
            data.map((item, index) => ({
              id: item.code || String(index + 1),
              code: item.code,
              name: item.name,
              description: item.description || "",
            })),
          );
        }
      } catch {
        if (active) setCertificates([]);
      }
    };
    void fetchCertificates();
    return () => {
      active = false;
    };
  }, []);

  const certificateContext: CertificateContextType = {
    certificates,
    setCertificates,
  };

  return (
    <CertificateContext.Provider value={certificateContext}>
      <Outlet context={mainContext} />
    </CertificateContext.Provider>
  );
}

export default CertificateLayout;
