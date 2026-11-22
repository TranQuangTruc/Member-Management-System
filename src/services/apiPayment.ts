
import type {
  PaymentRequest,
  PaymentSummary,
  UnpaidFeeYear,
  PaymentYearStatus,
} from "../types/typesMembershipFee";

// Lấy danh sách tình trạng đóng hội phí.
export const getPayments = async (
  signal?: AbortSignal
): Promise<PaymentSummary[]> => {
  const res = await fetch("/api/Payment", {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!res.ok) {
    throw new Error("Lấy danh sách hội phí thất bại.");
  }

  return res.json();
};

// Lấy danh sách năm chưa đóng phí của thành viên.
export const getUnpaidFeeYears = async (
  loginCode: string,
  signal?: AbortSignal
): Promise<UnpaidFeeYear[]> => {
  const res = await fetch(
    `/api/Payment/yearnotpay/${encodeURIComponent(loginCode)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    },
  );

  if (!res.ok) {
    throw new Error("Lấy danh sách năm chưa đóng phí thất bại.");
  }

  return res.json();
};

// Lấy trạng thái đóng hội phí theo từng năm của thành viên.
export const getPaymentStatus = async (
  loginCode: string,
  signal?: AbortSignal
): Promise<PaymentYearStatus[]> => {
  const res = await fetch(
    `/api/Payment/paystatus/${encodeURIComponent(loginCode)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    },
  );

  if (!res.ok) {
    throw new Error("Lấy trạng thái đóng hội phí thất bại.");
  }

  return res.json();
};

// Gửi thông tin thanh toán hội phí.
export const createPayment = async (
  payment: PaymentRequest,
): Promise<void> => {
  const res = await fetch("/api/Payment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payment),
  });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || "Thêm thanh toán hội phí thất bại.");
  }
};
