import { renderHook, waitFor } from "@testing-library/react";
import { useCategoryOptions } from "../useCategoryOptions";
import * as apiCategory from "../../services/apiCategory";
import * as apiClub from "../../services/apiClub";
import * as apiEnterprise from "../../services/apiEnterpriseCustomer";
import {
  clearCategoryCache,
  invalidateCategoryCache,
  SWR_REVALIDATE_COOLDOWN_MS,
} from "../../services/categoryCache";

jest.mock("../../services/apiCategory", () => ({
  getIndustries: jest.fn(),
  getFields: jest.fn(),
  getMarkets: jest.fn(),
  getTargetCustomers: jest.fn(),
  getCertificates: jest.fn(),
  getOrganizations: jest.fn(),
}));

jest.mock("../../services/apiClub", () => ({
  getClubs: jest.fn(),
}));

jest.mock("../../services/apiEnterpriseCustomer", () => ({
  getListEnterprise: jest.fn(),
}));

const mockedApi = apiCategory as jest.Mocked<typeof apiCategory>;
const mockedClubApi = apiClub as jest.Mocked<typeof apiClub>;
const mockedEnterpriseApi = apiEnterprise as jest.Mocked<typeof apiEnterprise>;

const mockIndustries = [
  { code: "CN001", name: "Công nghệ thông tin" },
  { code: "GD003", name: "Giáo dục" },
];

const mockFields = [
  { code: "LV001", name: "Trí tuệ nhân tạo", industryCode: "CN001" },
  { code: "LV002", name: "Phần mềm giáo dục", industryCode: "GD003" },
];

const mockMarkets = [{ code: "TT_VN", name: "Việt Nam" }];
const mockTargets = [{ code: "KH_SME", name: "Doanh nghiệp vừa và nhỏ" }];
const mockCertificates = [{ code: "ISO9001", name: "ISO 9001" }];
const mockClubs = [{ code: "CLB0001", nameVi: "Câu lạc bộ CIO" }];
const mockOrganizations = [{ code: "VINASA", name: "VINASA" }];
const mockEnterprises = [{ loginCode: "DN001", nameVi: "Công ty Alta" }];

describe("useCategoryOptions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearCategoryCache();
    mockedApi.getIndustries.mockResolvedValue(mockIndustries);
    mockedApi.getFields.mockResolvedValue(mockFields);
    mockedApi.getMarkets.mockResolvedValue(mockMarkets);
    mockedApi.getTargetCustomers.mockResolvedValue(mockTargets);
    mockedApi.getCertificates.mockResolvedValue(mockCertificates);
    mockedApi.getOrganizations.mockResolvedValue(mockOrganizations);
    mockedClubApi.getClubs.mockResolvedValue(mockClubs as any);
    mockedEnterpriseApi.getListEnterprise.mockResolvedValue(
      mockEnterprises as any,
    );
  });

  // Kiểm tra chế độ chọn lọc chỉ gọi đúng API được bật cờ và truyền AbortSignal.
  test("chỉ gọi API của các danh mục được bật trong config", async () => {
    const { result } = renderHook(() =>
      useCategoryOptions({
        fields: true,
        markets: true,
        clubs: true,
        organizations: true,
        enterprises: true,
      }),
    );

    await waitFor(() => {
      expect(result.current.fields).toHaveLength(2);
    });

    expect(result.current.markets).toHaveLength(1);
    expect(result.current.clubs).toEqual([
      { value: "CLB0001", label: "Câu lạc bộ CIO" },
    ]);
    expect(result.current.organizations).toEqual([
      { value: "VINASA", label: "VINASA" },
    ]);
    expect(result.current.enterprises).toEqual([
      { value: "DN001", label: "Công ty Alta" },
    ]);
    expect(mockedApi.getFields).toHaveBeenCalledWith({
      signal: expect.any(AbortSignal),
    });
    expect(mockedApi.getMarkets).toHaveBeenCalledWith(
      undefined,
      expect.any(AbortSignal),
    );
    expect(mockedClubApi.getClubs).toHaveBeenCalledWith(expect.any(AbortSignal));
    expect(mockedApi.getOrganizations).toHaveBeenCalledWith(
      undefined,
      expect.any(AbortSignal),
    );
    expect(mockedEnterpriseApi.getListEnterprise).toHaveBeenCalledWith({
      pageNumber: 1,
      pageSize: 1000,
      signal: expect.any(AbortSignal),
    });
    expect(mockedApi.getIndustries).not.toHaveBeenCalled();
    expect(mockedApi.getTargetCustomers).not.toHaveBeenCalled();
    expect(mockedApi.getCertificates).not.toHaveBeenCalled();
  });

  // Kiểm tra cache-first dùng lại dữ liệu RAM trong thời hạn TTL, không gọi lại API.
  test("tái sử dụng cache ở chế độ cache-first và không gọi trùng API khi mount lại", async () => {
    const { result: firstResult } = renderHook(() =>
      useCategoryOptions({ markets: true }),
    );
    await waitFor(() => expect(firstResult.current.markets).toHaveLength(1));
    expect(mockedApi.getMarkets).toHaveBeenCalledTimes(1);

    mockedApi.getMarkets.mockResolvedValueOnce([
      ...mockMarkets,
      { code: "TT_JP", name: "Nhật Bản" },
    ]);

    const { result: secondResult } = renderHook(() =>
      useCategoryOptions({ markets: true }),
    );
    expect(secondResult.current.markets).toHaveLength(1);
    expect(secondResult.current.loading).toBe(false);
    expect(mockedApi.getMarkets).toHaveBeenCalledTimes(1);
  });

  // Kiểm tra khử trùng lặp request khi nhiều component mount song song.
  test("khử trùng lặp khi hai hook mount song song cùng lúc", async () => {
    let resolveIndustries!: (value: typeof mockIndustries) => void;
    mockedApi.getIndustries.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveIndustries = resolve;
        }),
    );

    const { result: first } = renderHook(() =>
      useCategoryOptions({ industries: true }),
    );
    const { result: second } = renderHook(() =>
      useCategoryOptions({ industries: true }),
    );

    expect(mockedApi.getIndustries).toHaveBeenCalledTimes(1);
    resolveIndustries(mockIndustries);

    await waitFor(() => expect(first.current.industries).toHaveLength(2));
    await waitFor(() => expect(second.current.industries).toHaveLength(2));
  });

  // Kiểm tra invalidateCategoryCache buộc mount kế tiếp nạp lại dữ liệu mới từ server.
  test("gọi lại API sau khi invalidateCategoryCache được kích hoạt", async () => {
    const { result: firstResult } = renderHook(() =>
      useCategoryOptions({ markets: true }),
    );
    await waitFor(() => expect(firstResult.current.markets).toHaveLength(1));
    expect(mockedApi.getMarkets).toHaveBeenCalledTimes(1);

    mockedApi.getMarkets.mockResolvedValueOnce([
      ...mockMarkets,
      { code: "TT_JP", name: "Nhật Bản" },
    ]);
    invalidateCategoryCache(["markets"]);

    const { result: secondResult } = renderHook(() =>
      useCategoryOptions({ markets: true }),
    );
    await waitFor(() => expect(secondResult.current.markets).toHaveLength(2));
    expect(mockedApi.getMarkets).toHaveBeenCalledTimes(2);
  });

  // Kiểm tra SWR: trả ngay cache cũ không chặn loading và gọi ngầm sau cooldown.
  test("chế độ swr trả ngay cache cũ và gọi ngầm cập nhật mới sau cooldown", async () => {
    let now = 1_000_000;
    const dateSpy = jest.spyOn(Date, "now").mockImplementation(() => now);

    try {
      const { result: firstResult } = renderHook(() =>
        useCategoryOptions({ markets: true, freshness: "swr" }),
      );
      await waitFor(() => expect(firstResult.current.markets).toHaveLength(1));
      expect(mockedApi.getMarkets).toHaveBeenCalledTimes(1);

      // Trong thời gian cooldown 30s không gọi ngầm lại.
      now += 10_000;
      const { result: withinCooldown } = renderHook(() =>
        useCategoryOptions({ markets: true, freshness: "swr" }),
      );
      expect(withinCooldown.current.markets).toHaveLength(1);
      expect(withinCooldown.current.loading).toBe(false);
      expect(mockedApi.getMarkets).toHaveBeenCalledTimes(1);

      // Quá cooldown: trả ngay cache cũ rồi cập nhật mới sau khi API ngầm xong.
      now += SWR_REVALIDATE_COOLDOWN_MS;
      mockedApi.getMarkets.mockResolvedValueOnce([
        ...mockMarkets,
        { code: "TT_JP", name: "Nhật Bản" },
      ]);

      const { result: afterCooldown } = renderHook(() =>
        useCategoryOptions({ markets: true, freshness: "swr" }),
      );
      expect(afterCooldown.current.markets).toHaveLength(1);
      expect(afterCooldown.current.loading).toBe(false);

      await waitFor(() =>
        expect(afterCooldown.current.markets).toHaveLength(2),
      );
      expect(mockedApi.getMarkets).toHaveBeenCalledTimes(2);
    } finally {
      dateSpy.mockRestore();
    }
  });

  // Kiểm tra lọc Lĩnh vực theo Ngành trên RAM mà không gọi lại API.
  test("lọc fields theo industryCode trên RAM khi đổi ngành", async () => {
    const { result, rerender } = renderHook(
      ({ industryCode }: { industryCode?: string }) =>
        useCategoryOptions({
          industries: true,
          fields: true,
          industryCode,
        }),
      { initialProps: { industryCode: undefined as string | undefined } },
    );

    await waitFor(() => expect(result.current.fields).toHaveLength(2));

    rerender({ industryCode: "GD003" });
    expect(result.current.fields.map((f) => f.value)).toEqual(["LV002"]);
    expect(mockedApi.getFields).toHaveBeenCalledTimes(1);
  });
});
