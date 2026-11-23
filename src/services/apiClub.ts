import type { ClubDto, ClubPayload } from "../types/typesClub";

// Lấy toàn bộ câu lạc bộ; backend hiện chưa cung cấp tham số phân trang.
export const getClubs = async (signal?: AbortSignal): Promise<ClubDto[]> => {
  const response = await fetch("/api/Club", { method: "GET", signal });
  if (!response.ok) {
    throw new Error(`Lấy danh sách câu lạc bộ thất bại (HTTP ${response.status}).`);
  }
  return response.json();
};

// Gửi dữ liệu Club; kết quả lưu được kiểm tra lại bằng GET tại form.
export const createClub = async (club: ClubPayload): Promise<void> => {
  const response = await fetch("/api/Club", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(club),
  });
  if (!response.ok) {
    throw new Error(`Thêm câu lạc bộ thất bại (HTTP ${response.status}).`);
  }
};
