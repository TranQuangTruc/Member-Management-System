import { http, HttpResponse, passthrough } from "msw";
import { shouldPassthrough } from "../mockConfig";
import {
  initialMemberFees,
  initialPayments,
  type MemberFeeBackendDto,
  type PaymentBackendDto,
  type PaymentStatusDto,
} from "../data/memberFee.mock";

let memberFees: MemberFeeBackendDto[] = [...initialMemberFees];
let payments: PaymentBackendDto[] = [...initialPayments];

// Khởi tạo và thiết lập các bộ bắt HTTP request cho Hội phí và Thanh toán
export const memberFeeHandlers = [
  // Lấy toàn bộ danh sách định mức hội phí thường niên
  http.get("/api/MemberFee", () => {
    if (shouldPassthrough("memberFee")) return passthrough();
    return HttpResponse.json(memberFees);
  }),

  // Lấy chi tiết định mức hội phí theo năm
  http.get("/api/MemberFee/:id", ({ params }) => {
    if (shouldPassthrough("memberFee")) return passthrough();
    const year = Number(params.id);
    const fee = memberFees.find((item) => item.year === year);
    if (!fee) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return HttpResponse.json(fee);
  }),

  // Thiết lập mức hội phí cho năm mới
  http.post("/api/MemberFee", async ({ request }) => {
    if (shouldPassthrough("memberFee")) return passthrough();
    const body = (await request.json()) as Partial<MemberFeeBackendDto>;
    const year = Number(body.year);
    if (!year || isNaN(year)) {
      return HttpResponse.json({ message: "Năm hội phí không hợp lệ" }, { status: 400 });
    }
    if (memberFees.some((item) => item.year === year)) {
      return HttpResponse.json({ message: `Mức hội phí năm ${year} đã tồn tại` }, { status: 400 });
    }
    const newFee: MemberFeeBackendDto = {
      year,
      amountMoney: Number(body.amountMoney) || 0,
      userUpdate: String(body.userUpdate || "admin"),
      memberLoginCode: String(body.memberLoginCode || ""),
      createdDate: new Date().toISOString(),
      updatedDate: new Date().toISOString(),
    };
    memberFees.push(newFee);
    return HttpResponse.json(newFee, { status: 200 });
  }),

  // Cập nhật mức hội phí thường niên theo năm
  http.put("/api/MemberFee/:id", async ({ params, request }) => {
    if (shouldPassthrough("memberFee")) return passthrough();
    const year = Number(params.id);
    const body = (await request.json()) as Partial<MemberFeeBackendDto>;
    const index = memberFees.findIndex((item) => item.year === year);
    if (index === -1) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    const existing = memberFees[index];
    const updated: MemberFeeBackendDto = {
      ...existing,
      amountMoney: body.amountMoney !== undefined ? Number(body.amountMoney) : existing.amountMoney,
      userUpdate: body.userUpdate || existing.userUpdate,
      memberLoginCode: body.memberLoginCode || existing.memberLoginCode,
      updatedDate: new Date().toISOString(),
    };
    memberFees[index] = updated;
    return HttpResponse.json(updated);
  }),

  // Xóa mức hội phí thường niên và xóa liên hoàn lịch sử thanh toán của năm đó
  http.delete("/api/MemberFee/:id", ({ params }) => {
    if (shouldPassthrough("memberFee")) return passthrough();
    const year = Number(params.id);
    const index = memberFees.findIndex((item) => item.year === year);
    if (index === -1) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    memberFees.splice(index, 1);
    payments = payments.filter((item) => item.year !== year);
    return new HttpResponse("true", {
      headers: { "Content-Type": "text/plain" },
    });
  }),

  // Lấy danh sách hội phí phân trang cho quản trị viên
  http.get("/api/MemberFee/admin/:memberCode/:pageNumber/:pageSize", ({ params }) => {
    if (shouldPassthrough("memberFee")) return passthrough();
    const memberCode = String(params.memberCode || "All");
    const pageNumber = Math.max(1, Number(params.pageNumber) || 1);
    const pageSize = Math.max(1, Number(params.pageSize) || 6);

    let filtered = memberCode === "All" || !memberCode
      ? payments
      : payments.filter((item) => item.loginCode.toLowerCase() === memberCode.toLowerCase());

    const start = (pageNumber - 1) * pageSize;
    const paginated = filtered.slice(start, start + pageSize);
    return HttpResponse.json(paginated);
  }),

  // Ghi nhận nộp tiền hội phí thường niên của thành viên Ban Chấp Hành
  http.post("/api/Payment", async ({ request }) => {
    if (shouldPassthrough("payment")) return passthrough();
    const body = (await request.json()) as Partial<PaymentBackendDto>;
    const year = Number(body.year);
    const loginCode = String(body.loginCode || "").trim();

    if (!year || !loginCode) {
      return HttpResponse.json({ message: "Thiếu năm hoặc mã hội viên" }, { status: 400 });
    }

    const alreadyPaid = payments.some(
      (item) => item.year === year && item.loginCode.toLowerCase() === loginCode.toLowerCase()
    );
    if (alreadyPaid) {
      return HttpResponse.json(
        { message: `Hội viên ${loginCode} đã nộp hội phí cho năm ${year}` },
        { status: 400 }
      );
    }

    const newPayment: PaymentBackendDto = {
      year,
      loginCode,
      paymentDate: body.paymentDate || new Date().toISOString(),
      amountMoney: Number(body.amountMoney) || 0,
      billNumber: body.billNumber || `HD-HCA-${year}-${Date.now().toString().slice(-4)}`,
      note: body.note || "",
      memberName: body.memberName || loginCode,
    };
    payments.unshift(newPayment);
    return HttpResponse.json(newPayment, { status: 200 });
  }),

  // Lấy toàn bộ lịch sử nộp tiền hội phí
  http.get("/api/Payment", () => {
    if (shouldPassthrough("payment")) return passthrough();
    return HttpResponse.json(payments);
  }),

  // Tra cứu các năm chưa đóng hội phí của một thành viên Ban Chấp Hành
  http.get("/api/Payment/yearnotpay/:loginCode", ({ params }) => {
    if (shouldPassthrough("payment")) return passthrough();
    const loginCode = String(params.loginCode || "").toLowerCase();
    const paidYears = new Set(
      payments
        .filter((item) => item.loginCode.toLowerCase() === loginCode)
        .map((item) => item.year)
    );
    const unpaidFeeTiers = memberFees.filter((fee) => !paidYears.has(fee.year));
    return HttpResponse.json(unpaidFeeTiers);
  }),

  // Tra cứu bảng trạng thái đóng hội phí tổng hợp của một hội viên
  http.get("/api/Payment/paystatus/:loginCode", ({ params }) => {
    if (shouldPassthrough("payment")) return passthrough();
    const loginCode = String(params.loginCode || "").toLowerCase();
    const paidYears = new Set(
      payments
        .filter((item) => item.loginCode.toLowerCase() === loginCode)
        .map((item) => item.year)
    );
    const statuses: PaymentStatusDto[] = memberFees.map((fee) => ({
      year: fee.year,
      amountOfMoney: fee.amountMoney,
      isPaid: paidYears.has(fee.year),
    }));
    return HttpResponse.json(statuses);
  }),

  // Tra cứu thanh toán hội phí trên ứng dụng di động theo mã hội viên và năm
  http.get("/api/Payment/mobile/:loginCode/:year", ({ params }) => {
    if (shouldPassthrough("payment")) return passthrough();
    const loginCode = String(params.loginCode || "").toLowerCase();
    const year = Number(params.year);
    const payment = payments.find(
      (item) => item.loginCode.toLowerCase() === loginCode && item.year === year
    );
    return HttpResponse.json(payment || null);
  }),

  // Xóa bản ghi nộp tiền hội phí theo năm và mã hội viên
  http.delete("/api/Payment/:year/:loginCode", ({ params }) => {
    if (shouldPassthrough("payment")) return passthrough();
    const year = Number(params.year);
    const loginCode = String(params.loginCode || "").toLowerCase();
    const index = payments.findIndex(
      (item) => item.year === year && item.loginCode.toLowerCase() === loginCode
    );
    if (index === -1) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    payments.splice(index, 1);
    return new HttpResponse("true", {
      headers: { "Content-Type": "text/plain" },
    });
  }),
];

