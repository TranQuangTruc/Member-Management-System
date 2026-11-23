import { WILDCARD } from "../types/api";
import { Partner } from "../types/typesPartner";
import {
  getEnterpriseNumber,
  getInternationalNumber,
  mapApiToFormPartner,
  mapFormToApiPartner,
} from "../utils/mapper/mapperPartner";
import { handleApiError, withSignal } from "./apiHelper";
import { PartnerService } from "./generated";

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
  // Lấy danh sách đối tác có phân trang và bộ lọc qua service tự sinh
  try {
    const promise = PartnerService.getApiPartnerPartners(
      pageNumber,
      pageSize,
      getEnterpriseNumber(isEnterprise),
      getInternationalNumber(isInternational),
      searchText?.trim() || WILDCARD,
    );
    const data = await withSignal(promise, signal);
    return Array.isArray(data) ? data.map(mapApiToFormPartner) : [];
  } catch (error) {
    return handleApiError(error, "Lấy danh sách đối tác thất bại");
  }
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
  // Lấy tổng số lượng đối tác theo bộ lọc qua service tự sinh
  try {
    const promise = PartnerService.getApiPartnerPartnersCount(
      getEnterpriseNumber(isEnterprise),
      getInternationalNumber(isInternational),
      searchText?.trim() || WILDCARD,
    );
    const data = await withSignal(promise, signal);
    if (typeof data === "number") return data;
    return data?.count ?? data?.total ?? 0;
  } catch (error) {
    return handleApiError(error, "Lấy số lượng đối tác thất bại");
  }
};

export const addPartnerApi = async (partner: Partner): Promise<Partner> => {
  // Thêm mới đối tác vào hệ thống
  const payload = mapFormToApiPartner(partner);
  const res = await fetch("/api/Partner", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Thêm đối tác thất bại");
  const dataResult =
    res.status === 204 ? null : await res.json().catch(() => null);
  return dataResult ? mapApiToFormPartner(dataResult) : partner;
};

export const updatePartnerApi = async (
  loginCode: string,
  partner: Partner,
): Promise<Partner> => {
  // Cập nhật thông tin đối tác theo mã
  const payload = mapFormToApiPartner(partner);
  const res = await fetch(`/api/Partner/${encodeURIComponent(loginCode)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Cập nhật đối tác thất bại");
  if (res.status === 204) return partner;
  const data = await res.json().catch(() => null);
  return data ? mapApiToFormPartner(data) : partner;
};

export const getPartnerByCode = async (loginCode: string): Promise<Partner> => {
  // Lấy chi tiết thông tin đối tác theo mã
  const res = await fetch(`/api/Partner/${encodeURIComponent(loginCode)}`);
  if (!res.ok) throw new Error("Lấy thông tin đối tác thất bại");
  const data = await res.json();
  return mapApiToFormPartner(data);
};
