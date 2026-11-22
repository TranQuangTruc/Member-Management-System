import { toWildcard, WILDCARD } from "../types/api";
import { toast } from "../utils/toast";

const JSON_HEADERS = { "Content-Type": "application/json" };

// meeting: lịch họp, event: lịch sự kiện
export type MeetingType = "meeting" | "event";

// Dữ liệu cuộc họp / sự kiện theo backend (POST, PUT, GET dùng chung).
export interface MeetingDto {
  meetingId?: number;
  meetingTitle: string;
  meetingStart: string; // ISO
  meetingDuration: number;
  meetingOrganizer: string;
  meetingLocation: string;
  meetingAbstraction: string;
  meetingType: MeetingType;
  meetingOptions: string[];
  joinMeetings?: unknown[];
}

// Dữ liệu đăng ký tham gia cuộc họp.
export interface JoinMeetingDto {
  memberCode: string;
  meetingId: number;
  registerDate: string; // ISO
}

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

// Đọc nội dung lỗi từ phản hồi để đưa vào Error.
const readError = async (res: Response, fallback: string) => {
  const text = await res.text().catch(() => "");
  return text || fallback;
};

//getListMeeting: lịch trong tháng (memberCode = All: tất cả member)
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
  const res = await fetch(
    `/api/Meeting/${month}/${year}/${memberCode}/${type}`,
    {
      method: "GET",
      headers: JSON_HEADERS,
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Lấy danh sách lịch thất bại");
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
};

//addMeeting: thêm lịch họp / lịch sự kiện (meetingId = 0)
export const addMeeting = async (
  meeting: MeetingDto,
): Promise<Partial<MeetingDto> | null> => {
  const res = await fetch("/api/Meeting", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ ...meeting, meetingId: 0 }),
  });
  if (!res.ok) {
    const message = await readError(res, "Thêm lịch thất bại");
    toast.error(message);
    throw new Error(message);
  }
  toast.success(`Đã thêm ${meeting.meetingTitle}`);
  return res.json().catch(() => null);
};

//putMeeting: cập nhật lịch
export const putMeeting = async (meetingId: number, meeting: MeetingDto) => {
  const res = await fetch(`/api/Meeting/${meetingId}`, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify({ ...meeting, meetingId }),
  });
  if (!res.ok) {
    const message = await readError(res, "Cập nhật thất bại");
    toast.error(message);
    throw new Error(message);
  }
  toast.success(meeting.meetingTitle, "Đã cập nhập");
  return res.json().catch(() => null);
};

//deleteMeeting: hủy (xóa) lịch
export const deleteMeeting = async (meetingId: number, title?: string) => {
  const res = await fetch(`/api/Meeting/${meetingId}`, {
    method: "DELETE",
    headers: JSON_HEADERS,
  });
  if (!res.ok) {
    toast.error("Hủy lịch thất bại");
    throw new Error("Hủy lịch thất bại");
  }
  toast.success(title ? `Đã hủy ${title}` : "Đã hủy lịch");
  return res.json().catch(() => null);
};

//joinMeeting: đăng ký 1 member tham gia cuộc họp
export const joinMeeting = async (join: JoinMeetingDto) => {
  const res = await fetch("/api/Meeting/joinmeeting", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(join),
  });
  if (!res.ok) {
    throw new Error(await readError(res, "Đăng ký tham gia thất bại"));
  }
  return res.json().catch(() => null);
};

// Dựng đường dẫn API Search (dùng chung cho list và count).
const buildSearchUrl = (
  {
    memberType = 0,
    field,
    market,
    targetCustomer,
    size,
    pageNumber = 1,
    pageSize = 6,
    searchText,
  }: getListMemberProps,
  count = false,
): string => {
  const [f, m, t, s] = [field, market, targetCustomer, size].map(toWildcard);
  const text = searchText?.trim() || WILDCARD;
  return `/api/Search/${count ? "count/" : ""}${memberType}/${f}/${m}/${t}/${s}/${pageNumber}/${pageSize}?searchText=${text}`;
};

//getListMember: danh sách member để mời (API Search)
export interface getListMemberProps {
  memberType?: number; // 0: tất cả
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
  signal,
  ...params
}: getListMemberProps = {}): Promise<SearchMemberDto[]> => {
  const res = await fetch(buildSearchUrl(params), {
    method: "GET",
    headers: JSON_HEADERS,
    signal,
  });
  if (!res.ok) {
    throw new Error("Lấy danh sách member thất bại");
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
};

//getCountMember: tổng số member khớp bộ lọc (API Search/count)
export const getCountMember = async ({
  signal,
  ...params
}: getListMemberProps = {}): Promise<number> => {
  const res = await fetch(buildSearchUrl(params, true), {
    method: "GET",
    headers: JSON_HEADERS,
    signal,
  });
  if (!res.ok) {
    throw new Error("Lấy số lượng member thất bại");
  }
  const data = await res.json();
  return typeof data === "number" ? data : (data?.count ?? 0);
};
