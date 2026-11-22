import {
  addActivity,
  deleteActivity,
  getCountActivity,
  getListActivity,
  updateActivity,
} from "./apiActivity";
import { mapFormToApiActivity } from "../utils/mapper/mapperActivity";
import { toast } from "../utils/toast";
import type { ActivityRecord, ActivityValues } from "../types/typesActivity";

// Khoảng ngày rộng dùng khi không lọc theo thời gian.
export const ALL_FROM = "1900-01-01";
export const ALL_TO = "2999-12-31";

// Số hoạt động tối đa lấy về khi tìm chi tiết theo ID.
const LOOKUP_PAGE_SIZE = 1000;

export interface ActivityPageResult {
  items: ActivityRecord[];
  total: number;
}

interface GetActivitiesProps {
  from?: string; // yyyy-mm-dd, bỏ trống = không giới hạn
  to?: string;
  pageNumber?: number;
  pageSize?: number;
  searchText?: string;
  signal?: AbortSignal;
}

/** Một trang hoạt động và tổng số bản ghi (cho phân trang) */
export const getActivities = async ({
  from,
  to,
  pageNumber = 1,
  pageSize = 6,
  searchText,
  signal,
}: GetActivitiesProps = {}): Promise<ActivityPageResult> => {
  const range = {
    from: from || ALL_FROM,
    to: to || ALL_TO,
    searchText,
    signal,
  };
  const [items, total] = await Promise.all([
    getListActivity({ ...range, pageNumber, pageSize }),
    getCountActivity(range),
  ]);
  return { items, total };
};

/** Chi tiết 1 hoạt động (null nếu không có) */
export const getActivityById = async (
  id: string,
  signal?: AbortSignal,
): Promise<ActivityRecord | null> => {
  const items = await getListActivity({
    from: ALL_FROM,
    to: ALL_TO,
    pageNumber: 1,
    pageSize: LOOKUP_PAGE_SIZE,
    signal,
  });
  return items.find((item) => item.id === id) ?? null;
};

/** Thêm hoạt động mới */
export const createActivity = async (
  values: ActivityValues,
  organizer: string,
): Promise<void> => {
  try {
    await addActivity(mapFormToApiActivity(values, 0, organizer));
  } catch (error) {
    toast.error((error as Error).message);
    throw error;
  }
  toast.success(`Đã thêm ${values.name}`);
};

/** Cập nhật hoạt động (giữ người tổ chức cũ) */
export const editActivity = async (
  prev: ActivityRecord,
  values: ActivityValues,
): Promise<void> => {
  try {
    await updateActivity(
      Number(prev.id),
      mapFormToApiActivity(values, Number(prev.id), prev.organizer ?? ""),
    );
  } catch (error) {
    toast.error((error as Error).message);
    throw error;
  }
  toast.success(values.name, "Đã cập nhật");
};

/** Xóa hoạt động */
export const removeActivity = async (
  activity: ActivityRecord,
): Promise<void> => {
  try {
    await deleteActivity(Number(activity.id));
  } catch (error) {
    toast.error((error as Error).message);
    throw error;
  }
  toast.success(`Đã xóa ${activity.name}`);
};
