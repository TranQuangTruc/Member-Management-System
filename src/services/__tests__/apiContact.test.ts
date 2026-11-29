import { getContactInfo, updateContactInfo } from "../apiContact";
import { createMockResponse } from "../../utils/testHelpers";
import { toast } from "../../utils/toast";
import { validateContact } from "../../utils/validate/validateContact";

jest.mock("../../utils/toast", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

describe("API Liên hệ (apiContact & validateContact)", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test("getContactInfo lấy dữ liệu từ GET /api/Contact và chuẩn hóa null", async () => {
    let calledUrl = "";
    global.fetch = jest.fn().mockImplementation((url: string) => {
      calledUrl = url;
      return Promise.resolve(
        createMockResponse({
          body: {
            hotline: "(+84) 283 932 0999",
            website: "www.hca.org.vn",
            fanpage: "HCAVietNam",
            email: "hca@hca.org.vn",
            address: "224 Điện Biên Phủ",
            coordinates: null,
          },
          status: 200,
        }),
      );
    });

    const data = await getContactInfo();
    expect(calledUrl).toBe("/api/Contact");
    expect(data).toEqual({
      hotline: "(+84) 283 932 0999",
      website: "www.hca.org.vn",
      fanpage: "HCAVietNam",
      email: "hca@hca.org.vn",
      address: "224 Điện Biên Phủ",
      coordinates: "",
    });
  });

  test("updateContactInfo gọi PUT /api/Contact và hiển thị toast thành công", async () => {
    let calledUrl = "";
    let calledMethod = "";
    global.fetch = jest
      .fn()
      .mockImplementation((url: string, init?: RequestInit) => {
        calledUrl = url;
        calledMethod = init?.method ?? "";
        return Promise.resolve(
          createMockResponse({
            body: {
              hotline: "02839320999",
              website: "www.hca.org.vn",
              fanpage: "HCAVietNam",
              email: "hca@hca.org.vn",
              address: "Địa chỉ mới",
              coordinates: "10.78, 106.68",
            },
            status: 200,
          }),
        );
      });

    const updated = await updateContactInfo({
      hotline: "02839320999",
      website: "www.hca.org.vn",
      fanpage: "HCAVietNam",
      email: "hca@hca.org.vn",
      address: "Địa chỉ mới",
      coordinates: "10.78, 106.68",
    });

    expect(calledUrl).toBe("/api/Contact");
    expect(calledMethod).toBe("PUT");
    expect(updated.address).toBe("Địa chỉ mới");
    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  test("updateContactInfo báo toast lỗi khi API thất bại", async () => {
    global.fetch = jest.fn().mockResolvedValue(
      createMockResponse({
        body: { message: "Lỗi máy chủ" },
        status: 500,
      }),
    );

    await expect(
      updateContactInfo({
        hotline: "02839320999",
        website: "www.hca.org.vn",
        fanpage: "HCAVietNam",
        email: "hca@hca.org.vn",
        address: "Địa chỉ mới",
        coordinates: "",
      }),
    ).rejects.toThrow();
    expect(toast.error).toHaveBeenCalledTimes(1);
  });

  test("validateContact chấp nhận (+84) và kiểm tra tọa độ nếu có nhập", () => {
    const valid = validateContact({
      hotline: "(+84) 283 932 0999",
      website: "www.hca.org.vn",
      fanpage: "https://facebook.com/HCAVietNam",
      email: "hca@hca.org.vn",
      address: "224 Điện Biên Phủ",
      coordinates: "10.782095897064256, 106.68896174907589",
    });
    expect(valid).toEqual({});

    const invalidCoords = validateContact({
      hotline: "(+84) 283 932 0999",
      website: "www.hca.org.vn",
      fanpage: "https://facebook.com/HCAVietNam",
      email: "hca@hca.org.vn",
      address: "224 Điện Biên Phủ",
      coordinates: "sai-dinh-dang",
    });
    expect(invalidCoords.coordinates).toBeTruthy();
  });
});
