import type {
  ClubCustomer,
  ClubCustomerValues,
  CustomerKind,
  PartnerKind,
} from "../types/typesClub";
import { handleApiError, withSignal } from "./apiHelper";

export const getClubCustomers = async (
  clubId: string,
  kind: CustomerKind,
  signal?: AbortSignal,
): Promise<ClubCustomer[]> => {
  // Lấy danh sách khách hàng thuộc câu lạc bộ theo phân loại
  try {
    const promise = fetch(
      `/api/Club/${encodeURIComponent(clubId)}/customers/${encodeURIComponent(kind)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      },
    ).then(async (res) => {
      if (!res.ok) throw new Error("Lấy danh sách khách hàng CLB thất bại");
      return (await res.json()) as ClubCustomer[];
    });
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách khách hàng CLB thất bại");
  }
};

export const getClubCustomerById = async (
  clubId: string,
  kind: CustomerKind,
  id: string,
  signal?: AbortSignal,
): Promise<ClubCustomer> => {
  // Lấy chi tiết một khách hàng trong câu lạc bộ
  try {
    const promise = fetch(
      `/api/Club/${encodeURIComponent(clubId)}/customers/${encodeURIComponent(kind)}/${encodeURIComponent(id)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      },
    ).then(async (res) => {
      if (!res.ok) throw new Error("Không tìm thấy thông tin khách hàng");
      return (await res.json()) as ClubCustomer;
    });
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy thông tin khách hàng thất bại");
  }
};

export const addClubCustomer = async (
  clubId: string,
  kind: CustomerKind,
  partnerType: PartnerKind,
  values: ClubCustomerValues,
): Promise<ClubCustomer> => {
  // Thêm mới một khách hàng vào câu lạc bộ
  try {
    const res = await fetch(
      `/api/Club/${encodeURIComponent(clubId)}/customers/${encodeURIComponent(kind)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerType, values }),
      },
    );
    if (!res.ok) throw new Error("Thêm khách hàng vào CLB thất bại");
    return (await res.json()) as ClubCustomer;
  } catch (error) {
    return handleApiError(error, "Thêm khách hàng vào CLB thất bại");
  }
};

export const updateClubCustomer = async (
  clubId: string,
  kind: CustomerKind,
  id: string,
  values: Partial<ClubCustomerValues>,
): Promise<ClubCustomer> => {
  // Cập nhật thông tin khách hàng trong câu lạc bộ
  try {
    const res = await fetch(
      `/api/Club/${encodeURIComponent(clubId)}/customers/${encodeURIComponent(kind)}/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      },
    );
    if (!res.ok) throw new Error("Cập nhật khách hàng trong CLB thất bại");
    return (await res.json()) as ClubCustomer;
  } catch (error) {
    return handleApiError(error, "Cập nhật khách hàng trong CLB thất bại");
  }
};

export const deleteClubCustomer = async (
  clubId: string,
  kind: CustomerKind,
  id: string,
): Promise<boolean> => {
  // Xóa khách hàng khỏi câu lạc bộ
  try {
    const res = await fetch(
      `/api/Club/${encodeURIComponent(clubId)}/customers/${encodeURIComponent(kind)}/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    );
    if (!res.ok) throw new Error("Xóa khách hàng khỏi CLB thất bại");
    return true;
  } catch (error) {
    return handleApiError(error, "Xóa khách hàng khỏi CLB thất bại");
  }
};

