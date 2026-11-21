import { WILDCARD } from "../types/api";
import type { SearchMemberDto } from "./apiMeeting";
import type { Attendee } from "../types/typesMeeting";
import { mapNotificationRecipient } from "../utils/notificationRecipients";

export interface NotificationRecipientQuery {
  memberType: number;
  field: string;
  market: string;
  targetCustomer: string;
  size: string;
  searchText: string;
  pageNumber: number;
  pageSize: number;
}
// Tạo URL cho hai API và mã hóa ký tự đặc biệt trong tham số
const searchPath = (
  query: NotificationRecipientQuery,
  count: boolean,
): string => {
  const segments = [
    query.memberType,
    query.field,
    query.market,
    query.targetCustomer,
    query.size,
    query.pageNumber,
    query.pageSize,
  ].map((value) => encodeURIComponent(String(value)));
  const search = new URLSearchParams({ searchText: query.searchText });
  return `/api/Search/${count ? "count/" : ""}${segments.join("/")}?${search}`;
};

const request = async (
  query: NotificationRecipientQuery,
  count: boolean,
  signal?: AbortSignal,
): Promise<unknown> => {
  const response = await fetch(searchPath(query, count), {
    headers: { "Content-Type": "application/json" },
    signal,
  });
  if (!response.ok)
    throw new Error("Không thể tải danh sách người nhận. Vui lòng thử lại.");
  return response.json();
};

export const getNotificationRecipientPage = async (
  query: NotificationRecipientQuery,
  signal?: AbortSignal,
): Promise<Attendee[]> => {
  const data = await request(query, false, signal);
  if (!Array.isArray(data))
    throw new Error("Danh sách người nhận không hợp lệ.");
  return (data as SearchMemberDto[]).map((member) =>
    mapNotificationRecipient(member, query.memberType),
  );
};

export const getNotificationRecipientCount = async (
  query: NotificationRecipientQuery,
  signal?: AbortSignal,
): Promise<number> => {
  const data = (await request(query, true, signal)) as {
    count?: unknown;
  } | null;
  if (
    !data ||
    typeof data.count !== "number" ||
    !Number.isSafeInteger(data.count) ||
    data.count < 0
  ) {
    // khi count sai báo lỗi
    throw new Error("Tổng số người nhận không hợp lệ.");
  }
  return data.count;
};

// Trang chi tiết vẫn cần ghép mọi mã người nhận đã lưu; giữ luồng tải đầy đủ cho nơi gọi này.
export const getNotificationRecipients = async (
  signal?: AbortSignal,
): Promise<Attendee[]> => {
  const recipients = new Map<string, Attendee>();
  const query: NotificationRecipientQuery = {
    memberType: 0,
    field: WILDCARD,
    market: WILDCARD,
    targetCustomer: WILDCARD,
    size: WILDCARD,
    searchText: WILDCARD,
    pageNumber: 1,
    pageSize: 100,
  };
  for (;;) {
    const batch = await getNotificationRecipientPage(query, signal);
    const previousSize = recipients.size;
    for (const member of batch)
      if (member.id) recipients.set(member.id, member);
    if (batch.length < query.pageSize) return Array.from(recipients.values());
    if (recipients.size === previousSize)
      throw new Error("Không thể tải tiếp danh sách người nhận.");
    query.pageNumber += 1;
  }
};
