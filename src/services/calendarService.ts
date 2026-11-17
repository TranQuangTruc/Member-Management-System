import {
  addMeeting,
  deleteMeeting,
  getListMeeting,
  getListMember,
  putMeeting,
} from "./apiMeeting";
import {
  mapApiToMeeting,
  mapFormToMeetingDto,
  mapMemberToAttendee,
} from "../utils/mapper/mapperMeeting";
import type {
  Attendee,
  EventType,
  Meeting,
  MeetingFormValues,
} from "../types/typesMeeting";

// Số member tối đa lấy về để chọn người tham dự (form lọc phía client).
const ATTENDEE_PAGE_SIZE = 1000;

/** Danh sách khách hàng để chọn người tham dự */
export const getAttendees = async (
  signal?: AbortSignal,
): Promise<Attendee[]> => {
  const list = await getListMember({ pageSize: ATTENDEE_PAGE_SIZE, signal });
  return list.map(mapMemberToAttendee);
};

/** Lịch trong tháng. Không truyền type = cả lịch họp và lịch sự kiện. */
export const getMeetings = async (
  month: number,
  year: number,
  type?: EventType,
  signal?: AbortSignal,
): Promise<Meeting[]> => {
  const types: EventType[] = type ? [type] : ["meeting", "event"];
  const lists = await Promise.all(
    types.map((t) => getListMeeting({ month, year, type: t, signal })),
  );
  return lists.flat().map(mapApiToMeeting);
};

// sessionStorage khi bấm "Chỉnh sửa", trang Edit đọc lại (F5 vẫn còn dữ liệu).
const cacheKey = (id: string) => `calendar:meeting:${id}`;

export const cacheMeeting = (meeting: Meeting): void => {
  try {
    sessionStorage.setItem(cacheKey(meeting.id), JSON.stringify(meeting));
  } catch {
    // sessionStorage bị chặn: bỏ qua
  }
};

/** Chi tiết 1 lịch từ bộ nhớ tạm (null nếu chưa từng mở từ trang Lịch) */
export const getMeetingById = async (id: string): Promise<Meeting | null> => {
  try {
    const raw = sessionStorage.getItem(cacheKey(id));
    return raw ? (JSON.parse(raw) as Meeting) : null;
  } catch {
    return null;
  }
};

/** Thêm lịch họp / lịch sự kiện (mã khách hàng được mời gửi kèm trong meetingOptions) */
export const createMeeting = async (
  values: MeetingFormValues,
  type: EventType,
): Promise<void> => {
  await addMeeting(mapFormToMeetingDto(values, type));
};

/** Cập nhật lịch (danh sách người tham dự gửi lại đầy đủ trong meetingOptions) */
export const updateMeeting = async (
  id: string,
  values: MeetingFormValues,
  prev: Meeting,
): Promise<void> => {
  const meetingId = Number(id);
  await putMeeting(
    meetingId,
    mapFormToMeetingDto(values, prev.type, meetingId),
  );
};

/** Hủy (xóa) lịch */
export const cancelMeeting = async (
  id: string,
  title?: string,
): Promise<void> => {
  await deleteMeeting(Number(id), title);
};
