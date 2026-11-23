import { Partner, PartnerType } from "../../types/typesPartner";
import {
  CustomerPartner,
  IndividualPartner,
} from "../../services/generated";

export type PartnerApiDto = CustomerPartner | IndividualPartner;
export type PartnerBackendDto = PartnerApiDto;

export const mapFormToApiPartner = (
  dataFe: Partner,
): CustomerPartner | IndividualPartner => {
  // Chuyển dữ liệu form đối tác sang payload API CustomerPartner hoặc IndividualPartner
  const isCompany = dataFe.partnerType === "company";
  if (isCompany) {
    return {
      loginCode: dataFe.loginCode?.trim() ?? "",
      nameVi: dataFe.name?.trim() ?? "",
      headOffice: "",
      leaderEmail: "",
      isInternational: dataFe.category === "intl",
      isOperating: Boolean(dataFe.isActive),
    };
  }
  return {
    loginCode: dataFe.loginCode?.trim() ?? "",
    fullName: dataFe.name?.trim() ?? "",
    email: "",
    isInternational: dataFe.category === "intl",
    isOperating: Boolean(dataFe.isActive),
  };
};

export const mapApiToFormPartner = (dataBe: PartnerApiDto): Partner => {
  // Chuyển dữ liệu phản hồi API CustomerPartner hoặc IndividualPartner sang dữ liệu form
  const isCompany = "nameVi" in dataBe && Boolean(dataBe.nameVi);
  const name = isCompany
    ? (dataBe as CustomerPartner).nameVi
    : (dataBe as IndividualPartner).fullName;
  const partnerType: PartnerType = isCompany ? "company" : "individual";
  const category = dataBe.isInternational ? "intl" : "vn";
  const isActive = Boolean(dataBe.isOperating);

  return {
    loginCode: dataBe.loginCode ?? "",
    cardCode: dataBe.cardCode ?? "",
    name: name ?? "",
    partnerType,
    category,
    isActive,
  };
};

export const getEnterpriseNumber = (type?: number | string): number => {
  // Chuyển loại đối tác sang mã số lọc API (1: doanh nghiệp, 2: cá nhân, 0: tất cả)
  if (typeof type === "number") return type;
  if (type === "company" || type === "1") return 1;
  if (type === "individual" || type === "2") return 2;
  return 0;
};

export const getInternationalNumber = (category?: number | string): number => {
  // Chuyển phân loại đối tác sang mã số lọc API (1: quốc tế, 2: Việt Nam, 0: tất cả)
  if (typeof category === "number") return category;
  if (category === "intl" || category === "1") return 1;
  if (category === "vn" || category === "2") return 2;
  return 0;
};
