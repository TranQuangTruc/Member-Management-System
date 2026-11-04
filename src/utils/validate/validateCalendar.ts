/** Các hàm kiểm tra dữ liệu dùng chung */
import { validateEmail } from "./validateCommon";

/** Kiểm tra email hợp lệ */
export const isValidEmail = (email: string): boolean =>
  !validateEmail(email);
