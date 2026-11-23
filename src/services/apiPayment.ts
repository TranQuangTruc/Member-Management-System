import type {
  PaymentRequest,
  PaymentSummary,
  PaymentYearStatus,
  UnpaidFeeYear,
} from "../types/typesMembershipFee";
import { handleApiError, withSignal } from "./apiHelper";
import { PaymentService } from "./generated";

export const getPayments = async (
  signal?: AbortSignal,
): Promise<PaymentSummary[]> => {
  // Lấy danh sách tình trạng đóng hội phí qua PaymentService
  try {
    const promise = PaymentService.getApiPayment();
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách hội phí thất bại.");
  }
};

export const getUnpaidFeeYears = async (
  loginCode: string,
  signal?: AbortSignal,
): Promise<UnpaidFeeYear[]> => {
  // Lấy danh sách năm chưa đóng phí của thành viên qua PaymentService
  try {
    const promise = PaymentService.getApiPaymentYearnotpay(loginCode);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách năm chưa đóng phí thất bại.");
  }
};

export const getPaymentStatus = async (
  loginCode: string,
  signal?: AbortSignal,
): Promise<PaymentYearStatus[]> => {
  // Lấy trạng thái đóng hội phí theo từng năm của thành viên qua PaymentService
  try {
    const promise = PaymentService.getApiPaymentPaystatus(loginCode);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy trạng thái đóng hội phí thất bại.");
  }
};

export const getPaymentMobile = async (
  loginCode: string,
  year: number,
  signal?: AbortSignal,
) => {
  // Tra cứu chi tiết thanh toán theo mã hội viên và năm qua PaymentService
  try {
    const promise = PaymentService.getApiPaymentMobile(loginCode, year);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy thông tin thanh toán thất bại.");
  }
};

export const createPayment = async (payment: PaymentRequest): Promise<void> => {
  // Gửi thông tin thanh toán hội phí qua PaymentService
  try {
    await PaymentService.postApiPayment(payment as any);
  } catch (error) {
    return handleApiError(error, "Thêm thanh toán hội phí thất bại.");
  }
};
