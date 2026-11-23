import { WILDCARD } from "../types/api";
import type { ActivityRecord } from "../types/typesActivity";
import {
  ActivityBackendDto,
  ActivityMutationDto,
  mapApiToActivity,
} from "../utils/mapper/mapperActivity";
import { handleApiError, withSignal } from "./apiHelper";
import { EventService } from "./generated";

export interface GetListActivityProps {
  from: string;
  to: string;
  pageNumber?: number;
  pageSize?: number;
  searchText?: string;
  signal?: AbortSignal;
}

export interface GetCountActivityProps {
  from: string;
  to: string;
  searchText?: string;
  signal?: AbortSignal;
}

export const getListActivity = async ({
  from,
  to,
  pageNumber = 1,
  pageSize = 6,
  searchText,
  signal,
}: GetListActivityProps): Promise<ActivityRecord[]> => {
  // Lấy danh sách hoạt động sự kiện có phân trang qua EventService
  try {
    const promise = EventService.getApiEventEvents(
      from,
      to,
      pageNumber,
      pageSize,
      searchText?.trim() || WILDCARD,
    );
    const data: ActivityBackendDto[] = await withSignal(promise, signal);
    return Array.isArray(data) ? data.map(mapApiToActivity) : [];
  } catch (error) {
    return handleApiError(error, "Lấy danh sách hoạt động thất bại");
  }
};

export const getCountActivity = async ({
  from,
  to,
  searchText,
  signal,
}: GetCountActivityProps): Promise<number> => {
  // Lấy tổng số lượng hoạt động sự kiện qua EventService
  try {
    const promise = EventService.getApiEventCount(
      from,
      to,
      searchText?.trim() || WILDCARD,
    );
    const data = await withSignal(promise, signal);
    return typeof data === "number" ? data : (data?.count ?? 0);
  } catch (error) {
    return handleApiError(error, "Lấy số lượng hoạt động thất bại");
  }
};

export const getActivityByMemberType = async (
  memberType: string,
): Promise<unknown> => {
  // Lấy hoạt động theo loại thành viên qua EventService
  try {
    return await EventService.getApiEventEventbymembertype(memberType);
  } catch (error) {
    return handleApiError(error, "Lấy hoạt động theo loại thành viên thất bại");
  }
};

export const joinActivity = async (
  payload: Record<string, unknown>,
): Promise<unknown> => {
  // Gửi yêu cầu đăng ký tham gia hoạt động qua EventService
  try {
    return await EventService.postApiEventJoinevent(payload as any);
  } catch (error) {
    return handleApiError(error, "Tham gia hoạt động thất bại");
  }
};

export const addActivity = async (
  payload: ActivityMutationDto,
): Promise<unknown> => {
  // Thêm hoạt động sự kiện mới qua EventService
  try {
    return await EventService.postApiEvent(payload as any);
  } catch (error) {
    return handleApiError(error, "Thêm hoạt động thất bại");
  }
};

export const updateActivity = async (
  eventId: number,
  payload: ActivityMutationDto,
): Promise<unknown> => {
  // Cập nhật thông tin hoạt động sự kiện qua EventService
  try {
    return await EventService.putApiEvent(eventId, payload as any);
  } catch (error) {
    return handleApiError(error, "Cập nhật hoạt động thất bại");
  }
};

export const deleteActivity = async (eventId: number): Promise<unknown> => {
  // Xóa hoạt động sự kiện theo mã ID qua EventService
  try {
    return await EventService.deleteApiEvent(eventId);
  } catch (error) {
    return handleApiError(error, "Xóa hoạt động thất bại");
  }
};
