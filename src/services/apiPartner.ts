import { WILDCARD } from "../types/api";
import { Partner } from "../types/typesPartner";
import {
  getEnterpriseNumber,
  getInternationalNumber,
  mapApiToFormPartner,
  mapFormToApiPartner,
} from "../utils/mapper/mapperPartner";

export interface getListPartnerProps {
  pageNumber?: number;
  pageSize?: number;
  isEnterprise?: number | string;
  isInternational?: number | string;
  searchText?: string;
  signal?: AbortSignal;
}
export const getListPartner = async ({
  pageNumber = 1,
  pageSize = 6,
  isEnterprise = 0,
  isInternational = 0,
  searchText,
  signal,
}: getListPartnerProps = {}): Promise<Partner[]> => {
  const ent = getEnterpriseNumber(isEnterprise);
  const intl = getInternationalNumber(isInternational);
  const s = searchText?.trim() || WILDCARD;
  const res = await fetch(
    `/api/Partner/partners/${pageNumber}/${pageSize}/${ent}/${intl}?searchText=${s}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Lấy danh sách đối tác thất bại");
  }
  const data = await res.json();
  return Array.isArray(data) ? data.map(mapApiToFormPartner) : [];
};

export interface getCountPartnerProps {
  isEnterprise?: number | string;
  isInternational?: number | string;
  searchText?: string;
  signal?: AbortSignal;
}
export const getCountPartner = async ({
  isEnterprise = 0,
  isInternational = 0,
  searchText,
  signal,
}: getCountPartnerProps = {}): Promise<number> => {
  const ent = getEnterpriseNumber(isEnterprise);
  const intl = getInternationalNumber(isInternational);
  const s = searchText?.trim() || WILDCARD;
  const res = await fetch(
    `/api/Partner/partners/count/${ent}/${intl}?searchText=${s}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Lấy số lượng đối tác thất bại");
  }
  const data = await res.json();
  return typeof data === "number" ? data : (data?.count ?? 0);
};

// Thêm mới đối tác qua API MSW
export const addPartnerApi = async (partner: Partner): Promise<Partner> => {
  const payload = mapFormToApiPartner(partner);
  const res = await fetch("/api/Partner", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Thêm đối tác thất bại");
  const data = await res.json();
  return mapApiToFormPartner(data);
};

// Cập nhật đối tác qua API MSW
export const updatePartnerApi = async (
  loginCode: string,
  partner: Partner,
): Promise<Partner> => {
  const payload = mapFormToApiPartner(partner);
  const res = await fetch(`/api/Partner/${encodeURIComponent(loginCode)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Cập nhật đối tác thất bại");
  const data = await res.json();
  return mapApiToFormPartner(data);
};

// Lấy thông tin đối tác theo mã qua API MSW
export const getPartnerByCode = async (loginCode: string): Promise<Partner> => {
  const res = await fetch(`/api/Partner/${encodeURIComponent(loginCode)}`);
  if (!res.ok) throw new Error("Lấy thông tin đối tác thất bại");
  const data = await res.json();
  return mapApiToFormPartner(data);
};
