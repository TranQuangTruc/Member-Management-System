import { createContext, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";

import type { MainContext } from "../../../layouts/MainScreen/MainScreen";
import type { Certificate } from "../../../types/typesCertificate";
import { certificateData } from "../../../data/certificate.mock";

export type CertificateContextType = {
  certificates: Certificate[];
  setCertificates: React.Dispatch<React.SetStateAction<Certificate[]>>;
};

export const CertificateContext =
  createContext<CertificateContextType | null>(null);

function CertificateLayout() {
  const mainContext = useOutletContext<MainContext>();

  const [certificates, setCertificates] =
    useState<Certificate[]>(certificateData);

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