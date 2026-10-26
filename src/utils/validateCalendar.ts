/** Các hàm kiểm tra dữ liệu dùng chung */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Kiểm tra email hợp lệ */
export const isValidEmail = (email: string): boolean => EMAIL_REGEX.test(email.trim());
