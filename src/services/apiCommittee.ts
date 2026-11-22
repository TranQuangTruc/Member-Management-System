import { WILDCARD } from "../types/api";
import { CommitteeMemberFormState } from "../types/typesCommittee";
import {
  appendFormData,
  getStatusNumber,
  mapApiToFormCommittee,
  mapFormToApiCommittee,
} from "../utils/mapper/mapperCommittee";
import { toast } from "../utils/toast";

export const getCommittee = async (loginCode: string) => {
  // Lấy chi tiết thông tin ban chấp hành theo mã
  const res = await fetch(
    `/api/Member/member/${encodeURIComponent(loginCode)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  if (!res.ok) {
    throw new Error("Lấy thông tin BCH thất bại");
  }
  const data = await res.json();
  return mapApiToFormCommittee(data);
};

export const addCommittee = async (
  committe: CommitteeMemberFormState,
  avatarFile: File | null,
) => {
  // Thêm mới ban chấp hành kèm tệp ảnh đại diện nếu có
  const committeFormData = mapFormToApiCommittee(committe);
  const formData = new FormData();
  appendFormData(formData, committeFormData);
  if (avatarFile) {
    formData.append("avatarImage", avatarFile);
  }
  const res = await fetch("/api/Member", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    toast.error(
      `Thêm ban chấp hành thất bại ${committe.loginCode} - ${committe.fullName}`,
    );
    throw new Error("Thêm khách hàng thất bại");
  }
  const result = await res.text().catch(() => "added");
  toast.success(
    `Đã thêm ban chấp hành ${committe.loginCode} - ${committe.fullName}`,
  );
  return result;
};

export const updateCommittee = async (
  committee: CommitteeMemberFormState,
  avatarFile: File | null,
) => {
  // Cập nhật thông tin ban chấp hành
  const committeeUpdate = mapFormToApiCommittee(committee);
  const formData = new FormData();
  appendFormData(formData, committeeUpdate);
  if (avatarFile) {
    formData.append("avatarImage", avatarFile);
  }
  const res = await fetch(
    `/api/Member/${encodeURIComponent(committee.loginCode)}`,
    {
      method: "PUT",
      body: formData,
    },
  );
  if (!res.ok) {
    toast.error(
      `${committeeUpdate.loginCode} - ${committeeUpdate.fullName}`,
      "Cập nhập thất bại",
    );
    throw new Error("Cập nhập khách hàng thất bại");
  }
  if (res.status === 204) {
    toast.success(
      `${committee.loginCode} - ${committee.fullName}`,
      "Đã cập nhập",
    );
    return committee;
  }
  const data = await res.json().catch(() => null);
  toast.success(
    `${committee.loginCode} - ${committee.fullName}`,
    "Đã cập nhập",
  );
  return data ? mapApiToFormCommittee(data) : committee;
};

export interface getListCommitteeProps {
  status?: number | string;
  searchText?: string;
  pageNumber?: number;
  pageSize?: number;
  signal?: AbortSignal;
}

export const getListCommittee = async ({
  status = 0,
  searchText,
  pageNumber = 1,
  pageSize = 6,
  signal,
}: getListCommitteeProps = {}): Promise<CommitteeMemberFormState[]> => {
  // Lấy danh sách ban chấp hành có phân trang và tìm kiếm
  const memberType = 0;
  const s = encodeURIComponent(searchText?.trim() || WILDCARD);
  const statusParam = getStatusNumber(status);
  const res = await fetch(
    `/api/Member/members/${memberType}/${statusParam}?searchText=${s}&pageNumber=${pageNumber}&pageSize=${pageSize}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Lấy danh sách ban chấp hành thất bại");
  }
  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data.map(mapApiToFormCommittee) : [];
};

export interface getCountCommitteeProps {
  status?: number | string;
  searchText?: string;
  signal?: AbortSignal;
}

export const getCountCommittee = async ({
  status = 0,
  searchText,
  signal,
}: getCountCommitteeProps = {}): Promise<number> => {
  // Lấy tổng số lượng ban chấp hành theo tiêu chí tìm kiếm
  const memberType = 0;
  const s = encodeURIComponent(searchText?.trim() || WILDCARD);
  const statusParam = getStatusNumber(status);
  const res = await fetch(
    `/api/Member/count/bch/${memberType}/${statusParam}?searchText=${s}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Lấy số lượng ban chấp hành thất bại");
  }
  const data = await res.json().catch(() => 0);
  if (typeof data === "number") return data;
  return data?.count ?? data?.total ?? 0;
};
