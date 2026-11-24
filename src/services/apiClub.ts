import type { ClubDto, ClubPayload } from "../types/typesClub";
import { handleApiError, withSignal } from "./apiHelper";
import { ClubService } from "./generated";

// Lấy toàn bộ câu lạc bộ; backend hiện chưa cung cấp tham số phân trang.
export const getClubs = async (signal?: AbortSignal): Promise<ClubDto[]> => {
  try {
    return await withSignal(ClubService.getApiClub(), signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách câu lạc bộ thất bại.");
  }
};

// Gửi dữ liệu Club; kết quả lưu được kiểm tra lại bằng GET tại form.
export const createClub = async (club: ClubPayload): Promise<void> => {
  try {
    await ClubService.postApiClub(club);
  } catch (error) {
    return handleApiError(error, "Thêm câu lạc bộ thất bại.");
  }
};
