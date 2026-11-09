import { Partner } from "../../types/typesPartner";

export const mapFormToApiPartner = (dataFe: Partner) => {
  return {
    loginCode: dataFe.loginCode?.trim() ?? "",
    partnerName: dataFe.name?.trim() ?? "",
    partnerType:
      dataFe.partnerType === "individual"
        ? "Đối tác cá nhân"
        : "Đối tác doanh nghiệp",
    isInternational: dataFe.category === "intl",
    operationalStatus: Boolean(dataFe.isActive),
  };
};

export const mapApiToFormPartner = (dataBe: any): Partner => {
  const handlePartnerType = (type: any): "individual" | "company" => {
    if (type === "individual" || type === "Đối tác cá nhân") return "individual";
    return "company";
  };
  const handleCategory = (isIntl: any): "vn" | "intl" => {
    return isIntl === true ? "intl" : "vn";
  };
  return {
    loginCode: dataBe.loginCode ?? "",
    cardCode: dataBe.cardCode ?? "",
    name: dataBe.partnerName ?? dataBe.name ?? "",
    partnerType: handlePartnerType(dataBe.partnerType),
    category: handleCategory(dataBe.isInternational),
    isActive: Boolean(dataBe.operationalStatus ?? dataBe.isActive),
  };
};

export const getEnterpriseNumber = (type?: number | string): number => {
  if (typeof type === "number") return type;
  if (type === "Đối tác doanh nghiệp" || type === "company") return 1;
  if (type === "Đối tác cá nhân" || type === "individual") return 2;
  return 0;
};

export const getInternationalNumber = (category?: number | string): number => {
  if (typeof category === "number") return category;
  if (category === "Quốc tế" || category === "intl") return 1;
  if (category === "Việt Nam" || category === "vn") return 2;
  return 0;
};

