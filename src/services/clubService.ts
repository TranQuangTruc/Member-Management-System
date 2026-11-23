import type { ClubRecord, ClubValues } from "../types/typesClub";
import { handleApiError, withSignal } from "./apiHelper";
import { ClubService } from "./generated";

export const getClubs = async (signal?: AbortSignal): Promise<ClubRecord[]> => {
  // Lấy danh sách câu lạc bộ từ API qua ClubService
  try {
    const promise = ClubService.getApiClub();
    const data = await withSignal(promise, signal);
    return (data || []).map((item: any, index: number) => ({
      id: item.code || String(index + 1),
      code: item.code,
      nameVi: item.nameVi || "",
      nameEn: item.nameEn || "",
      shortName: item.shortName || "",
      address: item.address || "",
      taxCode: item.taxCode || "",
      phone: item.phone || "",
      email: item.email || "",
      website: item.website || "",
      fanpage: item.fanpage || "",
      foundedDate: item.foundedDate ? item.foundedDate.split("T")[0] : "",
      decision: item.decision || "",
      industry: item.industry || "",
      field: item.field || "",
      market: item.market || "",
      contacts: item.contacts || [],
      isActive: item.isActive !== undefined ? item.isActive : true,
    }));
  } catch (error) {
    return handleApiError(error, "Lấy danh sách câu lạc bộ thất bại");
  }
};

export const getClubByCode = async (
  code: string,
  signal?: AbortSignal,
): Promise<ClubRecord> => {
  // Lấy chi tiết một câu lạc bộ theo mã
  const res = await fetch(`/api/Club/${encodeURIComponent(code)}`, { signal });
  if (!res.ok) throw new Error("Lấy thông tin câu lạc bộ thất bại");
  const item = await res.json();
  return {
    id: item.code,
    code: item.code,
    nameVi: item.nameVi || "",
    nameEn: item.nameEn || "",
    shortName: item.shortName || "",
    address: item.address || "",
    taxCode: item.taxCode || "",
    phone: item.phone || "",
    email: item.email || "",
    website: item.website || "",
    fanpage: item.fanpage || "",
    foundedDate: item.foundedDate ? item.foundedDate.split("T")[0] : "",
    decision: item.decision || "",
    industry: item.industry || "",
    field: item.field || "",
    market: item.market || "",
    contacts: item.contacts || [],
    isActive: item.isActive !== undefined ? item.isActive : true,
  };
};

export const createClub = async (club: ClubValues): Promise<ClubRecord> => {
  // Tạo mới câu lạc bộ qua ClubService
  try {
    const item = await ClubService.postApiClub(club as any);
    return {
      ...club,
      id: item?.code || club.code,
    };
  } catch (error) {
    return handleApiError(error, "Tạo mới câu lạc bộ thất bại");
  }
};

export const updateClub = async (
  code: string,
  club: Partial<ClubValues>,
): Promise<ClubRecord> => {
  // Cập nhật câu lạc bộ theo mã
  const res = await fetch(`/api/Club/${encodeURIComponent(code)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(club),
  });
  if (!res.ok) throw new Error("Cập nhật câu lạc bộ thất bại");
  const item = await res.json();
  return {
    id: code,
    code: item.code || code,
    nameVi: item.nameVi || "",
    nameEn: item.nameEn || "",
    shortName: item.shortName || "",
    address: item.address || "",
    taxCode: item.taxCode || "",
    phone: item.phone || "",
    email: item.email || "",
    website: item.website || "",
    fanpage: item.fanpage || "",
    foundedDate: item.foundedDate ? item.foundedDate.split("T")[0] : "",
    decision: item.decision || "",
    industry: item.industry || "",
    field: item.field || "",
    market: item.market || "",
    contacts: item.contacts || [],
    isActive: item.isActive !== undefined ? item.isActive : true,
  };
};

export const deleteClub = async (code: string): Promise<boolean> => {
  // Xóa câu lạc bộ theo mã
  const res = await fetch(`/api/Club/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Xóa câu lạc bộ thất bại");
  return true;
};
