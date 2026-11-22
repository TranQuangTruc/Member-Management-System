import type { ClubRecord, ClubValues } from "../types/typesClub";

// Lấy danh sách câu lạc bộ từ API
export const getClubs = async (signal?: AbortSignal): Promise<ClubRecord[]> => {
  const res = await fetch("/api/Club", { signal });
  if (!res.ok) throw new Error("Lấy danh sách câu lạc bộ thất bại");
  const data = await res.json();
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
};

// Lấy chi tiết một câu lạc bộ theo mã
export const getClubByCode = async (
  code: string,
  signal?: AbortSignal,
): Promise<ClubRecord> => {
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

// Tạo mới câu lạc bộ
export const createClub = async (club: ClubValues): Promise<ClubRecord> => {
  const res = await fetch("/api/Club", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(club),
  });
  if (!res.ok) throw new Error("Tạo mới câu lạc bộ thất bại");
  const item = await res.json();
  return {
    ...club,
    id: item.code || club.code,
  };
};

// Cập nhật câu lạc bộ theo mã
export const updateClub = async (
  code: string,
  club: Partial<ClubValues>,
): Promise<ClubRecord> => {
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

// Xóa câu lạc bộ theo mã
export const deleteClub = async (code: string): Promise<boolean> => {
  const res = await fetch(`/api/Club/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Xóa câu lạc bộ thất bại");
  return true;
};
