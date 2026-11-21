// Kiểm tra môi trường kiểm thử tự động (Jest / CI-CD)
export const isTestEnv = process.env.NODE_ENV === "test";

// Đọc cờ mock kết hợp giữa localStorage (đổi nhanh trên browser) và .env.local (file riêng của từng dev)
const getMockFlag = (key: string, envVal?: string): boolean => {
  if (typeof window !== "undefined") {
    const localVal = window.localStorage.getItem(`mock_${key}`);
    if (localVal !== null) {
      return localVal !== "false";
    }
  }
  if (envVal !== undefined) {
    return envVal !== "false";
  }
  return true;
};

// Cấu hình bật/tắt mock cho từng tính năng khi dev (true: Dùng Mock, false: Dùng API thật)
export const mockConfig = {
  enterprise: getMockFlag("enterprise", process.env.REACT_APP_MOCK_ENTERPRISE),
  individual: getMockFlag("individual", process.env.REACT_APP_MOCK_INDIVIDUAL),
  partner: getMockFlag("partner", process.env.REACT_APP_MOCK_PARTNER),
  committee: getMockFlag("committee", process.env.REACT_APP_MOCK_COMMITTEE),
};

// Kiểm tra endpoint có được chuyển tiếp (passthrough) ra backend thật hay không
export const shouldPassthrough = (
  feature: keyof typeof mockConfig
): boolean => {
  if (isTestEnv) {
    return false;
  }
  return !mockConfig[feature];
};
