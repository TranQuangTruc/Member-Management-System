import {
  buildNotificationPayload,
  validateNotificationForm,
} from "../utils/notification";
import type {
  NotificationDto,
  NotificationFormValues,
  NotificationItem,
} from "../types/typesNotification";

const PAGE_SIZE = 100;

const request = async (
  path: string,
  init: RequestInit = {},
): Promise<unknown> => {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  const token = localStorage.getItem("accessToken");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(path, { ...init, headers });
  if (!response.ok) {
    throw new Error("Không thể xử lý thông báo. Vui lòng thử lại.");
  }
  return response.json();
};

const fromDto = (item: NotificationDto): NotificationItem => ({
  id: String(item.id),
  title: item.title,
  programCode: item.programCode ?? undefined,
  channel: item.channel,
  sendAt: item.sendAt,
  content: item.content,
  recipientIds: item.recipientIds ?? [],
  extraEmails: [],
  creator: item.creator,
  createdAt: item.createdAt,
  status: item.status.toLowerCase() === "sent" ? "sent" : "unsent",
});

export const getNotifications = async (
  signal?: AbortSignal,
): Promise<NotificationItem[]> => {
  const items = new Map<string, NotificationItem>();
  // API chỉ trả từng trang, không có tổng số; tải hết để giữ bộ lọc theo ngày gửi của giao diện.
  for (let page = 1; ; page += 1) {
    const query = new URLSearchParams({
      fromDate: "0001-01-01T00:00:00Z",
      toDate: "9999-12-31T23:59:59Z",
      // Wildcard của Notification khác wildcard dùng trong API Search.
      searchText: "__@_@__",
    });
    const data = await request(
      `/api/Notification/${page}/${PAGE_SIZE}?${query}`,
      { signal },
    );
    if (!Array.isArray(data))
      throw new Error("Danh sách thông báo không hợp lệ.");
    const size = items.size;
    for (const item of data as NotificationDto[])
      items.set(String(item.id), fromDto(item));
    if (data.length < PAGE_SIZE) return Array.from(items.values());
    if (items.size === size)
      throw new Error("Không thể tải tiếp trang thông báo.");
  }
};

export const getNotificationById = async (
  id: string,
  signal?: AbortSignal,
): Promise<NotificationItem | null> => {
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId <= 0) return null;
  const items = await getNotifications(signal);
  return items.find((item) => item.id === String(numericId)) ?? null;
};

export const createNotification = async (
  values: NotificationFormValues,
  creator: string,
): Promise<NotificationItem> => {
  const errors = validateNotificationForm(values, "create");
  const message = Object.values(errors)[0];
  if (message) throw new Error(message);
  if (!creator.trim())
    throw new Error("Vui lòng đăng nhập lại trước khi tạo thông báo.");
  const data = (await request("/api/Notification", {
    method: "POST",
    body: JSON.stringify(buildNotificationPayload(values, creator)),
  })) as NotificationDto;
  if (!data || !Number.isSafeInteger(data.id) || data.id <= 0) {
    throw new Error("Không thể xác nhận thông báo đã được lưu.");
  }
  return fromDto(data);
};

export const deleteNotification = async (id: string): Promise<boolean> => {
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId <= 0) {
    throw new Error("Mã thông báo không hợp lệ.");
  }
  const deleted = await request(`/api/Notification/${numericId}`, {
    method: "DELETE",
  });
  if (deleted !== true)
    throw new Error("Không thể xóa thông báo. Vui lòng tải lại danh sách.");
  return true;
};
