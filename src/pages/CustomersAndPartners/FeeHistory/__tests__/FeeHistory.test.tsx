import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import FeeHistory from "../FeeHistory";
import { ApiStatusError } from "../../../../services/apiHelper";
import * as apiCommittee from "../../../../services/apiCommittee";
import * as apiEnterpriseCustomer from "../../../../services/apiEnterpriseCustomer";
import * as apiIndividualCustomer from "../../../../services/apiIndividualCustomer";
import * as apiPartner from "../../../../services/apiPartner";
import * as apiPayment from "../../../../services/apiPayment";

let mockRouteId: string | undefined = "BCH26";
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => {
  const react = require("react");
  return {
    useParams: () => ({ id: mockRouteId }),
    useNavigate: () => mockNavigate,
    useSearchParams: () => {
      const [params, setParams] = react.useState(new URLSearchParams());
      const updateParams = react.useCallback((updater: any) => {
        setParams((prev: URLSearchParams) =>
          typeof updater === "function" ? updater(prev) : new URLSearchParams(updater),
        );
      }, []);
      return [params, updateParams];
    },
  };
});

jest.mock("../../../../services/apiCommittee");
jest.mock("../../../../services/apiEnterpriseCustomer");
jest.mock("../../../../services/apiIndividualCustomer");
jest.mock("../../../../services/apiPartner");
jest.mock("../../../../services/apiPayment");

describe("FeeHistory", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRouteId = "BCH26";
  });

  test("tải thông tin hội viên BCH, kết hợp paystatus và getPaymentMobile đúng chuẩn", async () => {
    (apiCommittee.getCommittee as jest.Mock).mockResolvedValue({
      loginCode: "BCH26",
      fullName: "Nguyễn Văn A",
      email: "a@hca.org.vn",
      activityStatus: "active",
    });
    (apiPayment.getPaymentStatus as jest.Mock).mockResolvedValue([
      { year: 2025, amountOfMoney: 1500000, isPaid: true },
      { year: 2028, amountOfMoney: 2000000, isPaid: false },
    ]);
    (apiPayment.getPaymentMobile as jest.Mock).mockResolvedValue([
      {
        year: 2025,
        loginCode: "BCH26",
        paymentAmount: 1500000,
        paymentDate: "2026-11-14T07:20:55.718+00:00",
        paymentNote: "Đóng hội phí BCH 2025",
        billNumber: "HD-2025-01",
      },
    ]);

    render(<FeeHistory variant="committee" />);

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
    });

    expect(screen.getByText("a@hca.org.vn")).toBeInTheDocument();
    expect(screen.getByText("1.500.000 VNĐ")).toBeInTheDocument();
    expect(screen.getAllByText("14/11/2026").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Đóng hội phí BCH 2025").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Chưa hoàn thành hội phí năm 2028").length,
    ).toBeGreaterThan(0);

    // Chỉ gọi getPaymentMobile cho năm đã đóng (2025), không gọi cho năm chưa đóng (2028)
    expect(apiPayment.getPaymentMobile).toHaveBeenCalledTimes(1);
    expect(apiPayment.getPaymentMobile).toHaveBeenCalledWith(
      "BCH26",
      2025,
      expect.any(AbortSignal),
    );

    // Ghi chú văn bản không tạo thẻ <a> trỏ tới link giả /attachments/...
    expect(screen.getAllByText("HD-2025-01").length).toBeGreaterThan(0);
    expect(
      screen.queryByRole("link", { name: "HD-2025-01" }),
    ).not.toBeInTheDocument();
  });

  test("hiển thị ô tìm kiếm và lọc năm động cho doanh nghiệp", async () => {
    jest.useFakeTimers();
    mockRouteId = "DN01";
    (apiEnterpriseCustomer.getEnterpriseCustomer as jest.Mock).mockResolvedValue({
      loginCode: "DN01",
      nameVi: "Công ty Alta",
      email: "contact@alta.vn",
      isActive: true,
    });
    (apiPayment.getPaymentStatus as jest.Mock).mockResolvedValue([
      { year: 2025, amountOfMoney: 1500000, isPaid: true },
      { year: 2028, amountOfMoney: 2000000, isPaid: false },
    ]);
    (apiPayment.getPaymentMobile as jest.Mock).mockResolvedValue([
      {
        year: 2025,
        loginCode: "DN01",
        paymentAmount: 1500000,
        paymentDate: "2025-03-10T00:00:00Z",
        paymentNote: "Chuyển khoản ACB",
      },
    ]);

    render(<FeeHistory variant="enterprise" />);

    await waitFor(() => {
      expect(screen.getByText("Công ty Alta")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText("Từ khóa");
    fireEvent.change(searchInput, { target: { value: "ACB" } });

    act(() => {
      jest.advanceTimersByTime(450);
    });

    await waitFor(() => {
      expect(
        screen.queryByText("Chưa hoàn thành hội phí năm 2028"),
      ).not.toBeInTheDocument();
    });
    expect(screen.getAllByText("Chuyển khoản ACB").length).toBeGreaterThan(0);

    jest.useRealTimers();
  });

  test("fallback getListPartner khi getPartnerByCode trả 404", async () => {
    mockRouteId = "CARD_DT09";
    (apiPartner.getPartnerByCode as jest.Mock).mockRejectedValue(
      new ApiStatusError("Lấy thông tin đối tác thất bại", 404),
    );
    (apiPartner.getListPartner as jest.Mock).mockResolvedValue([
      {
        loginCode: "DT09",
        cardCode: "CARD_DT09",
        name: "Hiệp hội Đối tác",
        partnerType: "company",
        category: "vn",
        isActive: false,
        leaderEmail: "leader@partner.vn",
      },
    ]);
    (apiPayment.getPaymentStatus as jest.Mock).mockResolvedValue([]);

    render(<FeeHistory variant="partner" />);

    await waitFor(() => {
      expect(screen.getByText("Hiệp hội Đối tác")).toBeInTheDocument();
    });
    expect(screen.getByText("leader@partner.vn")).toBeInTheDocument();
    expect(screen.getByText("Ngưng hoạt động")).toBeInTheDocument();
  });

  test("hiển thị trạng thái không tìm thấy khi đối tượng trả 404 và không gọi paystatus", async () => {
    mockRouteId = "DN_MISSING";
    (apiEnterpriseCustomer.getEnterpriseCustomer as jest.Mock).mockRejectedValue(
      new ApiStatusError("Lấy thông tin khách hàng thất bại", 404),
    );

    render(<FeeHistory variant="enterprise" />);

    await waitFor(() => {
      expect(
        screen.getByText('Không tìm thấy khách hàng với mã "DN_MISSING".'),
      ).toBeInTheDocument();
    });

    expect(apiPayment.getPaymentStatus).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Quay lại danh sách" }));
    expect(mockNavigate).toHaveBeenCalledWith("/customers/enterprise");
  });

  test("không nuốt lỗi khi getPaymentStatus thất bại và cho phép thử lại", async () => {
    mockRouteId = "CN01";
    (apiIndividualCustomer.getIndividualCustomer as jest.Mock).mockResolvedValue({
      loginCode: "CN01",
      fullName: "Trần Thị B",
      email: "b@hca.org.vn",
      isActive: true,
    });
    (apiPayment.getPaymentStatus as jest.Mock)
      .mockRejectedValueOnce(new ApiStatusError("Lỗi server", 500))
      .mockResolvedValueOnce([
        { year: 2026, amountOfMoney: 2000000, isPaid: false },
      ]);

    render(<FeeHistory variant="individual" />);

    await waitFor(() => {
      expect(
        screen.getByText("Không thể tải thông tin hội viên. Vui lòng thử lại."),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));

    await waitFor(() => {
      expect(screen.getByText("Trần Thị B")).toBeInTheDocument();
    });
    expect(
      screen.getAllByText("Chưa hoàn thành hội phí năm 2026").length,
    ).toBeGreaterThan(0);
  });
});

