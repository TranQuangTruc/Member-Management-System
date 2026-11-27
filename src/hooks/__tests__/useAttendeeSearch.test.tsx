import { renderHook, waitFor } from "@testing-library/react";
import { useAttendeeSearch } from "../useAttendeeSearch";
import * as apiMeeting from "../../services/apiMeeting";
import { emptyFilters } from "../../constants/meeting";

jest.mock("../../services/apiMeeting", () => ({
  getListMember: jest.fn(),
  getCountMember: jest.fn(),
}));
jest.mock("../../utils/toast", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("../../utils/mapper/mapperMeeting", () => ({
  mapMemberToAttendee: (m: { loginCode: string }) => ({
    id: m.loginCode,
    code: m.loginCode,
  }),
}));

const api = apiMeeting as jest.Mocked<typeof apiMeeting>;
const base = { filters: emptyFilters, search: "", page: 1, pageSize: 6 };

describe("useAttendeeSearch", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.getListMember.mockResolvedValue([{ loginCode: "DN001" }] as any);
    api.getCountMember.mockResolvedValue(13);
  });

  test("tải trang đầu + tổng số qua API Search", async () => {
    const { result } = renderHook(() => useAttendeeSearch(base));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.items).toEqual([{ id: "DN001", code: "DN001" }]);
    expect(result.current.total).toBe(13);
    expect(api.getListMember).toHaveBeenCalledWith(
      expect.objectContaining({ memberType: 0, pageNumber: 1, pageSize: 6 }),
    );
  });

  test("lọc lĩnh vực: tự chuyển sang khách hàng doanh nghiệp (memberType 2) và gửi mã lọc", async () => {
    const { result } = renderHook(() =>
      useAttendeeSearch({
        ...base,
        filters: { ...emptyFilters, field: "LV001" },
      }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(api.getListMember).toHaveBeenCalledWith(
      expect.objectContaining({ memberType: 2, field: "LV001" }),
    );
    expect(api.getCountMember).toHaveBeenCalledWith(
      expect.objectContaining({ memberType: 2, field: "LV001" }),
    );
  });

  test("tổ hợp lọc không thể có kết quả: không gọi API, trả danh sách rỗng", async () => {
    const { result } = renderHook(() =>
      useAttendeeSearch({
        ...base,
        filters: { ...emptyFilters, memberType: "3", field: "LV001" },
      }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.items).toEqual([]);
    expect(api.getListMember).not.toHaveBeenCalled();
  });

  test("đổi trang không đếm lại khi điều kiện lọc không đổi", async () => {
    const { result, rerender } = renderHook(
      ({ page }) => useAttendeeSearch({ ...base, page }),
      { initialProps: { page: 1 } },
    );
    await waitFor(() => expect(result.current.loading).toBe(false));

    rerender({ page: 2 });
    await waitFor(() => expect(api.getListMember).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(api.getCountMember).toHaveBeenCalledTimes(1);
  });

  test("trang vượt tổng số trang: báo về trang cuối", async () => {
    const onPageOutOfRange = jest.fn();
    renderHook(() => useAttendeeSearch({ ...base, page: 9, onPageOutOfRange }));

    await waitFor(() => expect(onPageOutOfRange).toHaveBeenCalledWith(3));
  });
});
