import { renderHook, waitFor } from "@testing-library/react";
import { useCategoryOptions } from "../useCategoryOptions";
import * as apiCategory from "../../services/apiCategory";
import * as apiClub from "../../services/apiClub";
import * as apiEnterprise from "../../services/apiEnterpriseCustomer";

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

  // Kiểm tra mỗi lần mount gọi trực tiếp API để luôn có dữ liệu mới nhất.
  test("luôn gọi lại API khi mount để đảm bảo dữ liệu mới nhất", async () => {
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
    await waitFor(() => expect(secondResult.current.markets).toHaveLength(2));
    expect(mockedApi.getMarkets).toHaveBeenCalledTimes(2);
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
