import { Partner, PartnerType } from "../../types/typesPartner";
import {
  CustomerPartner,
  IndividualPartner,
  Gender as ApiGender,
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
      cardCode: dataFe.cardCode?.trim() ?? "",
      nameVi: (dataFe.name || (dataFe as any).companyNameVi)?.trim() ?? "",
      nameEn: dataFe.nameEn?.trim() || null,
      shortName: dataFe.shortName?.trim() || null,
      headOffice: dataFe.headOffice?.trim() || "",
      transactionOffice: dataFe.transactionOffice?.trim() || null,
      taxCode: dataFe.taxCode?.trim() || null,
      phone: dataFe.phone?.trim() || null,
      website: dataFe.website?.trim() || null,
      fanpage: dataFe.fanpage?.trim() || null,
      leaderEmail: dataFe.leaderEmail?.trim() || "",
      leaderName: dataFe.leaderName?.trim() || null,
      leaderPhone: dataFe.leaderPhone?.trim() || null,
      leaderPosition: dataFe.leaderPosition?.trim() || null,
      leaderGender:
        dataFe.leaderGender !== undefined
          ? typeof dataFe.leaderGender === "boolean"
            ? dataFe.leaderGender
            : dataFe.leaderGender === "male" || dataFe.leaderGender === "true"
          : null,
      isInternational: dataFe.category === "intl",
      isOperating: Boolean(dataFe.isActive),
      contacts: (dataFe.contacts || []).map((c) => ({
        fullName: c.fullName || null,
        position: c.position || null,
        phone: c.phone || null,
        gender:
          c.gender === true || c.gender === "male"
            ? ApiGender._0
            : c.gender === false || c.gender === "female"
              ? ApiGender._1
              : undefined,
        email: c.email || "",
      })),
    };
  }
  return {
    loginCode: dataFe.loginCode?.trim() ?? "",
    cardCode: dataFe.cardCode?.trim() ?? "",
    fullName: (dataFe.name || (dataFe as any).fullName)?.trim() ?? "",
    position: dataFe.position?.trim() || null,
    phone: dataFe.phone?.trim() || null,
    email: dataFe.email?.trim() || "",
    unit: dataFe.unit?.trim() || null,
    industry: dataFe.industry?.trim() || null,
    field: dataFe.field?.trim() || null,
    isInternational: dataFe.category === "intl",
    isOperating: Boolean(dataFe.isActive),
  };
};

export const mapApiToFormPartner = (dataBe: PartnerApiDto): Partner => {
  // Chuyển dữ liệu phản hồi API CustomerPartner hoặc IndividualPartner sang dữ liệu form
  const raw = dataBe as any;
  const isCompany =
    raw.partnerType === "company" ||
    raw.partnerType === "Đối tác doanh nghiệp" ||
    "nameVi" in raw ||
    "headOffice" in raw ||
    "leaderEmail" in raw;
  const name =
    (isCompany ? raw.nameVi : raw.fullName) ||
    raw.nameVi ||
    raw.fullName ||
    raw.partnerName ||
    raw.name ||
    "";
  const partnerType: PartnerType = isCompany ? "company" : "individual";
  const category = raw.isInternational ? "intl" : "vn";
  const isActive = Boolean(
    raw.isOperating !== undefined
      ? raw.isOperating
      : raw.operationalStatus !== undefined
        ? raw.operationalStatus
        : raw.isActive,
  );

  return {
    loginCode: raw.loginCode ?? "",
    cardCode: raw.cardCode ?? "",
    name: name ?? "",
    partnerType,
    category,
    isActive,
    nameEn: raw.nameEn ?? "",
    shortName: raw.shortName ?? "",
    headOffice: raw.headOffice ?? "",
    transactionOffice: raw.transactionOffice ?? "",
    taxCode: raw.taxCode ?? "",
    phone: raw.phone ?? "",
    website: raw.website ?? "",
    fanpage: raw.fanpage ?? "",
    leaderEmail: raw.leaderEmail ?? "",
    leaderName: raw.leaderName ?? "",
    leaderPhone: raw.leaderPhone ?? "",
    leaderPosition: raw.leaderPosition ?? "",
    leaderGender: raw.leaderGender,
    contacts: raw.contacts ?? [],
    position: raw.position ?? "",
    unit: raw.unit ?? "",
    industry: raw.industry ?? "",
    field: raw.field ?? "",
    email: raw.email ?? "",
    gender: raw.gender ?? (raw.leaderGender ? "male" : "female"),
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
