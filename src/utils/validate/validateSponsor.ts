import type { SponsorFormValues } from "../../types/typesDonation";
import { checkRequired, isBlank, type Errors } from "./validateCommon";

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
  const quantity = Number(values.quantity);
  const unitPrice = Number(values.unitPrice);
  if (!isBlank(values.quantity) && (!Number.isInteger(quantity) || quantity <= 0 || quantity > 2147483647)) {
    errors.quantity = "Số lượng phải là số nguyên từ 1 đến 2.147.483.647.";
  }
  if (!isBlank(values.unitPrice) && (!Number.isFinite(unitPrice) || unitPrice <= 0)) {
    errors.unitPrice = "Đơn giá phải lớn hơn 0.";
  }
  if (values.sponsorContent.trim().length > 200) errors.sponsorContent = "Nội dung tối đa 200 ký tự.";
  return errors;
};
