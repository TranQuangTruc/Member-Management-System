import type { SponsorFormValues } from "../../types/typesDonation";
import { checkRequired, isBlank, type Errors } from "./validateCommon";

// Kiểm tra giới hạn số nguyên của ID và số lượng.
export const isInt32 = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;

// Kiểm tra các tham số số trước khi gửi request.
export const checkSponsorNumbers = (values: number[], message: string, positive = false) => {
  if (!values.every((value) => isInt32(value) && (!positive || value > 0))) throw new Error(message);
};

// Kiểm tra và mã hóa mã thành viên trước khi đưa vào URL.
export const encodeMemberCode = (memberCode: string) => {
  const code = memberCode.trim();
  if (!code) throw new Error("Vui lòng cung cấp mã thành viên.");
  return encodeURIComponent(code);
};

// Kiểm tra dữ liệu nhập của form thêm tài trợ.
export const validateSponsorForm = (values: SponsorFormValues): Errors => {
  const errors: Errors = {};
  checkRequired(errors, "loginCode", values.loginCode, "Vui lòng chọn người tài trợ.");
  checkRequired(errors, "product", values.product, "Vui lòng nhập sản phẩm tài trợ.");
  checkRequired(errors, "unit", values.unit, "Vui lòng nhập đơn vị.");
  checkRequired(errors, "programCode", values.programCode, "Vui lòng nhập mã chương trình.");
  checkRequired(errors, "quantity", values.quantity, "Vui lòng nhập số lượng.");
  checkRequired(errors, "unitPrice", values.unitPrice, "Vui lòng nhập đơn giá.");

  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(values.sponsorDate)
    ? new Date(`${values.sponsorDate}T00:00:00Z`) : new Date(NaN);
  if (!Number.isFinite(parsedDate.getTime()) || Number(values.sponsorDate.slice(0, 4)) < 1 ||
    parsedDate.toISOString().slice(0, 10) !== values.sponsorDate) {
    errors.sponsorDate = "Vui lòng chọn ngày tài trợ hợp lệ.";
  }
  if (!isBlank(values.quantity) && (!isInt32(Number(values.quantity)) || Number(values.quantity) <= 0)) {
    errors.quantity = "Số lượng phải là số nguyên từ 1 đến 2.147.483.647.";
  }
  if (!isBlank(values.unitPrice) && (!Number.isFinite(Number(values.unitPrice)) || Number(values.unitPrice) <= 0)) {
    errors.unitPrice = "Đơn giá phải lớn hơn 0.";
  }
  if (values.sponsorContent.trim().length > 200) errors.sponsorContent = "Nội dung tối đa 200 ký tự.";
  return errors;
};
