import type { Level, LevelValues } from "../types/typesLevel";

// Lấy danh sách hạng thành viên từ API
export const getMembershipLevels = async (
  signal?: AbortSignal,
): Promise<Level[]> => {
  const res = await fetch("/api/MembershipLevel", { signal });
  if (!res.ok) throw new Error("Lấy danh sách hạng thành viên thất bại");
  return res.json();
};

// Lấy chi tiết hạng thành viên theo mã từ API
export const getMembershipLevelById = async (
  id: string,
  signal?: AbortSignal,
): Promise<Level> => {
  const res = await fetch(`/api/MembershipLevel/${encodeURIComponent(id)}`, {
    signal,
  });
  if (!res.ok) throw new Error("Lấy chi tiết hạng thành viên thất bại");
  return res.json();
};

// Cập nhật hạng thành viên theo mã qua API
export const updateMembershipLevel = async (
  id: string,
  values: LevelValues,
): Promise<Level> => {
  const res = await fetch(`/api/MembershipLevel/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  if (!res.ok) throw new Error("Cập nhật hạng thành viên thất bại");
  return res.json();
};
