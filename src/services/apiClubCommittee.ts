import type { BoardRecord, BoardValues } from "../types/typesClub";
import { handleApiError, withSignal } from "./apiHelper";

export const getClubCommittees = async (
  clubId: string,
  signal?: AbortSignal,
): Promise<BoardRecord[]> => {
  // Lấy danh sách thành viên ban điều hành theo mã câu lạc bộ
  try {
    const promise = fetch(`/api/Club/${encodeURIComponent(clubId)}/committee`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }).then(async (res) => {
      if (!res.ok) throw new Error("Lấy danh sách ban điều hành thất bại");
      return (await res.json()) as BoardRecord[];
    });
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách ban điều hành thất bại");
  }
};

export const getClubCommitteeById = async (
  clubId: string,
  id: string,
  signal?: AbortSignal,
): Promise<BoardRecord> => {
  // Lấy chi tiết một thành viên ban điều hành theo mã
  try {
    const promise = fetch(
      `/api/Club/${encodeURIComponent(clubId)}/committee/${encodeURIComponent(id)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      },
    ).then(async (res) => {
      if (!res.ok) throw new Error("Không tìm thấy thông tin ban điều hành");
      return (await res.json()) as BoardRecord;
    });
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy chi tiết ban điều hành thất bại");
  }
};

export const addClubCommittee = async (
  clubId: string,
  data: BoardValues,
): Promise<BoardRecord> => {
  // Thêm mới thành viên ban điều hành vào câu lạc bộ
  try {
    const res = await fetch(
      `/api/Club/${encodeURIComponent(clubId)}/committee`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    if (!res.ok) throw new Error("Thêm ban điều hành thất bại");
    return (await res.json()) as BoardRecord;
  } catch (error) {
    return handleApiError(error, "Thêm ban điều hành thất bại");
  }
};

export const updateClubCommittee = async (
  clubId: string,
  id: string,
  data: Partial<BoardValues>,
): Promise<BoardRecord> => {
  // Cập nhật thông tin thành viên ban điều hành
  try {
    const res = await fetch(
      `/api/Club/${encodeURIComponent(clubId)}/committee/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    if (!res.ok) throw new Error("Cập nhật ban điều hành thất bại");
    return (await res.json()) as BoardRecord;
  } catch (error) {
    return handleApiError(error, "Cập nhật ban điều hành thất bại");
  }
};

export const deleteClubCommittee = async (
  clubId: string,
  id: string,
): Promise<boolean> => {
  // Xóa thành viên ban điều hành khỏi câu lạc bộ
  try {
    const res = await fetch(
      `/api/Club/${encodeURIComponent(clubId)}/committee/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    );
    if (!res.ok) throw new Error("Xóa ban điều hành thất bại");
    return true;
  } catch (error) {
    return handleApiError(error, "Xóa ban điều hành thất bại");
  }
};

