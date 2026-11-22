import { toWildcard, WILDCARD } from "../types/api";
import { EnterpriseFormValues } from "../types/typesCustomer";
import { mapApiToForm, mapFormToApi } from "../utils/mapper/mapperEnterprise";
import { toast } from "../utils/toast";

export const addEnterpriseCustomer = async (customer: EnterpriseFormValues) => {
  // Thêm mới khách hàng doanh nghiệp
  const data = mapFormToApi(customer);
  const res = await fetch("/api/EnterpriseCustomer", {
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
  const result =
    res.status === 204 ? null : await res.json().catch(() => null);
  if (result?.loginCode) {
    toast.success(
      `Đã thêm khách hàng doanh nghiệp ${result.loginCode} ${result.nameVi}`,
    );
  }
  return result ? mapApiToForm(result) : mapApiToForm(data as any);
};

export const getEnterpriseCustomer = async (loginCode: string) => {
  // Lấy chi tiết thông tin khách hàng doanh nghiệp theo mã
  const res = await fetch(
    `/api/EnterpriseCustomer/bylogincode/${encodeURIComponent(loginCode)}`,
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
  return mapApiToForm(data);
};

export const putEnterpriseCustomer = async (customer: EnterpriseFormValues) => {
  // Cập nhật thông tin khách hàng doanh nghiệp
  const data = mapFormToApi(customer);
  const res = await fetch(
    `/api/EnterpriseCustomer/${encodeURIComponent(customer.loginCode)}`,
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
  toast.success(`${data.loginCode} - ${data.nameVi}`, "Đã cập nhập");
  return result;
};

export interface getListEnterpriseProps {
  pageNumber?: number;
  pageSize?: number;
  field?: string;
  market?: string;
  targetCustomer?: string;
  address?: string;
  searchText?: string;
  signal?: AbortSignal;
}

export const getListEnterprise = async ({
  pageNumber = 1,
  pageSize = 6,
  field,
  market,
  targetCustomer,
  address,
  searchText,
  signal,
}: getListEnterpriseProps = {}) => {
  // Lấy danh sách khách hàng doanh nghiệp có phân trang và bộ lọc
  const [f, m, t, a] = [field, market, targetCustomer, address].map((val) =>
    encodeURIComponent(toWildcard(val)),
  );
  const s = encodeURIComponent(searchText?.trim() || WILDCARD);
  const res = await fetch(
    `/api/EnterpriseCustomer/${pageNumber}/${pageSize}/${f}/${m}` +
      `?targetCustomer=${t}&address=${a}&searchText=${s}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Lấy danh sách khách hàng doanh nghiệp thất bại");
  }
  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data.map(mapApiToForm) : [];
};

export interface getCountEnterprisePros {
  field?: string;
  market?: string;
  targetCustomer?: string;
  address?: string;
  searchText?: string;
  signal?: AbortSignal;
}

export const getCountEnterprise = async ({
  field,
  market,
  targetCustomer,
  address,
  searchText,
  signal,
}: getCountEnterprisePros = {}) => {
  // Lấy tổng số lượng khách hàng doanh nghiệp theo bộ lọc
  const [f, m, t, a] = [field, market, targetCustomer, address].map((val) =>
    encodeURIComponent(toWildcard(val)),
  );
  const s = encodeURIComponent(searchText?.trim() || WILDCARD);
  const res = await fetch(
    `/api/EnterpriseCustomer/count/${f}/${m}` +
      `?targetCustomer=${t}&address=${a}&searchText=${s}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Phân trang thất bại");
  }
  const data = await res.json().catch(() => 0);
  if (typeof data === "number") return data;
  return data?.count ?? data?.total ?? 0;
};

export const deleteEnterpriseCustomer = async (loginCode: string) => {
  // Xóa khách hàng doanh nghiệp theo mã
  const res = await fetch(
    `/api/EnterpriseCustomer/${encodeURIComponent(loginCode)}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  if (!res.ok) {
    toast.error("Xóa khách hàng doanh nghiệp thất bại");
    throw new Error("Xóa khách hàng doanh nghiệp thất bại");
  }
  if (res.status === 204) {
    return { success: true };
  }
  return await res.json().catch(() => ({ success: true }));
};
