import { WILDCARD } from "../types/api";
import type { ActivityRecord } from "../types/typesActivity";
import {
  ActivityBackendDto,
  ActivityMutationDto,
  mapApiToActivity,
} from "../utils/mapper/mapperActivity";

// Tham số lấy danh sách hoạt động.
export interface GetListActivityProps {
  from: string;
  to: string;
  pageNumber?: number;
  pageSize?: number;
  searchText?: string;
  signal?: AbortSignal;
}

// Tham số lấy số lượng hoạt động.
export interface GetCountActivityProps {
  from: string;
  to: string;
  searchText?: string;
  signal?: AbortSignal;
}

// Lấy danh sách hoạt động theo thời gian và phân trang.
export const getListActivity = async ({
  from,
  to,
  pageNumber = 1,
  pageSize = 6,
  searchText,
  signal,
}: GetListActivityProps): Promise<ActivityRecord[]> => {
  const search = searchText?.trim() || WILDCARD;
  const params = new URLSearchParams({ searchText: search });

  const res = await fetch(
    `/api/Event/events/${encodeURIComponent(from)}/${encodeURIComponent(
      to,
    )}/${pageNumber}/${pageSize}?${params.toString()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );

  if (!res.ok) {
    throw new Error("Lấy danh sách hoạt động thất bại");
  }

  const data: ActivityBackendDto[] = await res.json();

  return Array.isArray(data) ? data.map(mapApiToActivity) : [];
};

// Lấy số lượng hoạt động theo thời gian.
export const getCountActivity = async ({
  from,
  to,
  searchText,
  signal,
}: GetCountActivityProps): Promise<number> => {
  const search = searchText?.trim() || WILDCARD;
  const params = new URLSearchParams({ searchText: search });

  const res = await fetch(
    `/api/Event/count/${encodeURIComponent(from)}/${encodeURIComponent(
      to,
    )}?${params.toString()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );

  if (!res.ok) {
    throw new Error("Lấy số lượng hoạt động thất bại");
  }

  const data = await res.json();

  return typeof data === "number" ? data : (data?.count ?? 0);
};

// Lấy hoạt động theo loại thành viên.
export const getActivityByMemberType = async (
  memberType: string,
): Promise<unknown> => {
  const res = await fetch(
    `/api/Event/eventbymembertype/${encodeURIComponent(memberType)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!res.ok) {
    throw new Error("Lấy hoạt động theo loại thành viên thất bại");
  }

  return res.json();
};

// Gửi yêu cầu tham gia hoạt động.
export const joinActivity = async (
  payload: Record<string, unknown>,
): Promise<unknown> => {
  const res = await fetch("/api/Event/joinevent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Tham gia hoạt động thất bại");
  }

  return res.json();
};

// Thêm hoạt động mới.
export const addActivity = async (
  payload: ActivityMutationDto,
): Promise<unknown> => {
  const res = await fetch("/api/Event", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Thêm hoạt động thất bại");
  }

  return res.json().catch(() => null);
};

// Cập nhật thông tin hoạt động.
export const updateActivity = async (
  eventId: number,
  payload: ActivityMutationDto,
): Promise<unknown> => {
  const res = await fetch(`/api/Event/${eventId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Cập nhật hoạt động thất bại");
  }

  return res.json().catch(() => null);
};

// Xóa hoạt động theo ID.
export const deleteActivity = async (eventId: number): Promise<unknown> => {
  const res = await fetch(`/api/Event/${eventId}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error("Xóa hoạt động thất bại");
  }

  return res.status === 204 ? null : res.json();
};
