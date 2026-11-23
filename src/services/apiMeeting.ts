import { toWildcard, WILDCARD } from "../types/api";
import { toast } from "../utils/toast";
import { handleApiError, withSignal } from "./apiHelper";
import {
  MeetingService,
  SearchService,
  type JoinMeeting as ApiJoinMeeting,
  type Meeting as ApiMeeting,
} from "./generated";

// meeting: lịch họp, event: lịch sự kiện
export type MeetingType = "meeting" | "event";

// Dữ liệu cuộc họp / sự kiện theo Swagger OpenAPI
export type MeetingDto = ApiMeeting;

// Dữ liệu đăng ký tham gia cuộc họp theo Swagger OpenAPI
export type JoinMeetingDto = ApiJoinMeeting;

// Một member trả về từ API Search (dùng để chọn người tham dự).
export interface SearchMemberDto {
  loginCode: string;
  memberName: string;
  email: string;
  memberType: string;
  field: string;
  market: string;
  targetCustomers: string;
  size: string;
}

export interface getListMeetingProps {
  month: number;
  year: number;
  type: MeetingType;
  memberCode?: string;
  signal?: AbortSignal;
}

export const getListMeeting = async ({
  month,
  year,
  type,
  memberCode = "All",
  signal,
}: getListMeetingProps): Promise<MeetingDto[]> => {
  // Lấy danh sách lịch họp hoặc sự kiện trong tháng qua service tự sinh
  try {
    const promise = MeetingService.getApiMeeting(
      month,
      year,
      memberCode,
      type,
    );
    const data = await withSignal(promise, signal);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return handleApiError(error, "Lấy danh sách lịch thất bại");
  }
};

export const addMeeting = async (
  meeting: MeetingDto,
): Promise<Partial<MeetingDto> | null> => {
  // Thêm mới lịch họp hoặc sự kiện qua service tự sinh
  try {
    const result = await MeetingService.postApiMeeting({
      ...meeting,
      meetingId: 0,
    });
    toast.success(`Đã thêm ${meeting.meetingTitle}`);
    return result ?? null;
  } catch (error) {
    toast.error("Thêm lịch thất bại");
    return handleApiError(error, "Thêm lịch thất bại");
  }
};

export const putMeeting = async (meetingId: number, meeting: MeetingDto) => {
  // Cập nhật thông tin lịch họp qua service tự sinh
  try {
    const result = await MeetingService.putApiMeeting(meetingId, {
      ...meeting,
      meetingId,
    });
    toast.success(meeting.meetingTitle ?? "", "Đã cập nhập");
    return result ?? null;
  } catch (error) {
    toast.error("Cập nhật thất bại");
    return handleApiError(error, "Cập nhật thất bại");
  }
};

export const deleteMeeting = async (meetingId: number, title?: string) => {
  // Xóa hoặc hủy lịch họp qua service tự sinh
  try {
    const result = await MeetingService.deleteApiMeeting(meetingId);
    toast.success(title ? `Đã hủy ${title}` : "Đã hủy lịch");
    return result ?? null;
  } catch (error) {
    toast.error("Hủy lịch thất bại");
    return handleApiError(error, "Hủy lịch thất bại");
  }
};

export const joinMeeting = async (join: JoinMeetingDto) => {
  // Đăng ký thành viên tham gia cuộc họp qua service tự sinh
  try {
    return await MeetingService.postApiMeetingJoinmeeting(join);
  } catch (error) {
    return handleApiError(error, "Đăng ký tham gia thất bại");
  }
};

export interface getListMemberProps {
  memberType?: number;
  field?: string;
  market?: string;
  targetCustomer?: string;
  size?: string;
  pageNumber?: number;
  pageSize?: number;
  searchText?: string;
  signal?: AbortSignal;
}

export const getListMember = async ({
  memberType = 0,
  field,
  market,
  targetCustomer,
  size,
  pageNumber = 1,
  pageSize = 6,
  searchText,
  signal,
}: getListMemberProps = {}): Promise<SearchMemberDto[]> => {
  // Tìm kiếm danh sách thành viên phục vụ mời họp qua SearchService
  try {
    const promise = SearchService.getApiSearch(
      memberType,
      toWildcard(field),
      toWildcard(market),
      toWildcard(targetCustomer),
      toWildcard(size),
      pageNumber,
      pageSize,
      searchText?.trim() || WILDCARD,
    );
    const data = await withSignal(promise, signal);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return handleApiError(error, "Lấy danh sách member thất bại");
  }
};

export const getCountMember = async ({
  memberType = 0,
  field,
  market,
  targetCustomer,
  size,
  pageNumber = 1,
  pageSize = 6,
  searchText,
  signal,
}: getListMemberProps = {}): Promise<number> => {
  // Đếm tổng số lượng thành viên phù hợp tiêu chí tìm kiếm qua SearchService
  try {
    const promise = SearchService.getApiSearchCount(
      memberType,
      toWildcard(field),
      toWildcard(market),
      toWildcard(targetCustomer),
      toWildcard(size),
      String(pageNumber),
      String(pageSize),
      searchText?.trim() || WILDCARD,
    );
    const data = await withSignal(promise, signal);
    return typeof data === "number" ? data : (data?.count ?? 0);
  } catch (error) {
    return handleApiError(error, "Lấy số lượng member thất bại");
  }
};
