/**
 * Service Lịch (lịch họp + lịch sự kiện) - gọi API thật qua apiMeeting.
 * Các trang Calendar dùng file này; meetingService (mock) giữ lại cho module Thông báo.
 */
import {
  addMeeting,
  deleteMeeting,
  getListMeeting,
  getListMember,
  joinMeeting,
  putMeeting,
} from "./apiMeeting";
import {
  mapApiToMeeting,
  mapFormToMeetingDto,
  mapMemberToAttendee,
} from "../utils/mapper/mapperMeeting";
import { toast } from "../utils/toast";
import type {
  Attendee,
  EventType,
  Meeting,
  MeetingFormValues,
} from "../types/typesMeeting";

// Số member tối đa lấy về để chọn người tham dự (form lọc phía client).
const ATTENDEE_PAGE_SIZE = 1000;

// Mời các member vào cuộc họp; báo lỗi nếu có người đăng ký thất bại.
const inviteMembers = async (meetingId: number, memberCodes: string[]) => {
  if (memberCodes.length === 0) return;
  const registerDate = new Date().toISOString();
  const results = await Promise.allSettled(
    memberCodes.map((memberCode) =>
      joinMeeting({ memberCode, meetingId, registerDate }),
    ),
  );
  const failed = results.filter((r) => r.status === "rejected").length;
  if (failed > 0) {
    toast.warning(
      `Có ${failed}/${memberCodes.length} người tham dự chưa được thêm`,
    );
  }
};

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

// Backend chưa có API lấy 1 lịch theo id: trang Calendar lưu lịch vừa chọn vào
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

/** Thêm lịch họp / lịch sự kiện, sau đó mời người tham dự */
export const createMeeting = async (
  values: MeetingFormValues,
  type: EventType,
): Promise<void> => {
  const created = await addMeeting(mapFormToMeetingDto(values, type));
  const meetingId = Number(created?.meetingId);
  if (!meetingId) {
    toast.warning("Đã thêm lịch nhưng chưa thêm được người tham dự");
    return;
  }
  await inviteMembers(meetingId, values.attendeeIds);
};

/**
 * Cập nhật lịch. Chỉ thêm được người tham dự mới;
 * backend chưa có API gỡ người đã đăng ký.
 */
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
  const added = values.attendeeIds.filter((a) => !prev.attendeeIds.includes(a));
  await inviteMembers(meetingId, added);
};

/** Hủy (xóa) lịch */
export const cancelMeeting = async (
  id: string,
  title?: string,
): Promise<void> => {
  await deleteMeeting(Number(id), title);
};
