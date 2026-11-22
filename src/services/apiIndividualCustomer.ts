import { toWildcard, WILDCARD } from "../types/api";
import { IndividualFormValues } from "../types/typesCustomer";
import {
  mapApiToFormIndividual,
  mapFormToApiIndividual,
} from "../utils/mapper/mapperIndividual";
import { toast } from "../utils/toast";

export const addIndividualCustomer = async (customer: IndividualFormValues) => {
  // Thêm mới khách hàng cá nhân
  const data = mapFormToApiIndividual(customer);
  const res = await fetch("/api/Individual", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorText = await res.text().catch(() => res.statusText);
    throw new Error(
      typeof errorText === "string" ? errorText : JSON.stringify(errorText),
    );
  }
  const result = await res.text().catch(() => "Added");
  toast.success(`Đã thêm khách hàng ${data.loginCode} ${data.fullName}`);
  return result;
};

export const getIndividualCustomer = async (loginCode: string) => {
  // Lấy chi tiết thông tin khách hàng cá nhân theo mã
  const res = await fetch(
    `/api/Individual/bylogincode/${encodeURIComponent(loginCode)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  if (!res.ok) {
    throw new Error("Lấy thông tin khách hàng thất bại");
  }
  const data = await res.json();
  return mapApiToFormIndividual(data);
};

export const putIndividualCustomer = async (customer: IndividualFormValues) => {
  // Cập nhật thông tin khách hàng cá nhân
  const data = mapFormToApiIndividual(customer);
  const res = await fetch(
    `/api/Individual/${encodeURIComponent(customer.loginCode)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );
  if (!res.ok) {
    throw new Error("Cập nhật thất bại");
  }
  const result =
    res.status === 204
      ? { msg: "Updated" }
      : await res.json().catch(() => ({ msg: "Updated" }));
  toast.success(`${data.loginCode} ${data.fullName}`, "Đã cập nhập");
  return result;
};

export interface getListIndividualProps {
  pageNumber?: number;
  pageSize?: number;
  industry?: string;
  field?: string;
  boardTitle?: string;
  searchText?: string;
  signal?: AbortSignal;
}

export const getListIndividual = async ({
  pageNumber = 1,
  pageSize = 6,
  industry,
  field,
  boardTitle,
  searchText,
  signal,
}: getListIndividualProps = {}) => {
  // Lấy danh sách khách hàng cá nhân có phân trang và bộ lọc
  const [i, f, b] = [industry, field, boardTitle].map((val) =>
    encodeURIComponent(toWildcard(val)),
  );
  const s = encodeURIComponent(searchText?.trim() || WILDCARD);
  const res = await fetch(
    `/api/Individual/${pageNumber}/${pageSize}` +
      `?industry=${i}&field=${f}&boardTitle=${b}&searchText=${s}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Lấy danh sách khách hàng cá nhân thất bại");
  }
  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data.map(mapApiToFormIndividual) : [];
};

export interface getCountIndividualPros {
  industry?: string;
  field?: string;
  boardTitle?: string;
  searchText?: string;
  signal?: AbortSignal;
}

export const getCountIndividual = async ({
  industry,
  field,
  boardTitle,
  searchText,
  signal,
}: getCountIndividualPros = {}) => {
  // Lấy tổng số lượng khách hàng cá nhân theo bộ lọc
  const [i, f, b] = [industry, field, boardTitle].map((val) =>
    encodeURIComponent(toWildcard(val)),
  );
  const s = encodeURIComponent(searchText?.trim() || WILDCARD);
  const res = await fetch(
    `/api/Individual/count` +
      `?industry=${i}&field=${f}&boardTitle=${b}&searchText=${s}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Lấy số lượng khách hàng cá nhân thất bại");
  }
  const data = await res.json().catch(() => 0);
  if (typeof data === "number") return data;
  return data?.count ?? data?.total ?? 0;
};

export const deleteIndividualCustomer = async (loginCode: string) => {
  // Xóa khách hàng cá nhân theo mã
  const res = await fetch(
    `/api/Individual/${encodeURIComponent(loginCode)}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  if (!res.ok) {
    toast.error("Xóa khách hàng cá nhân thất bại");
    throw new Error("Xóa khách hàng cá nhân thất bại");
  }
  if (res.status === 204) {
    return { success: true };
  }
  return await res.json().catch(() => ({ success: true }));
};
