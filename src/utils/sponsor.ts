import type { SponsorCustomer, SponsorDisplayRecord, SponsorFormValues, SponsorPayload, SponsorRecord } from "../types/typesDonation";
import { getProfile } from "../services/apiAuth";
import { getListCommittee } from "../services/apiCommittee";
import { getListEnterprise } from "../services/apiEnterpriseCustomer";
import { getListIndividual } from "../services/apiIndividualCustomer";
import { getListPartner } from "../services/apiPartner";
import { checkRequired, isBlank, type Errors } from "./validate/validateCommon";

// Kiểm tra kiểu số nguyên mà Swagger công bố cho ID và số lượng.
const isInt32 = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;

// Kiểm tra tham số số của request, không tự suy ra quy ước quý/năm đặc biệt.
export const checkSponsorNumbers = (values: number[], message: string, positive = false) => {
  if (!values.every((value) => isInt32(value) && (!positive || value > 0))) throw new Error(message);
};

// Mã do người dùng/nơi gọi cung cấp, không tự dùng wildcard hoặc ID mock.
export const encodeMemberCode = (memberCode: string) => {
  const code = memberCode.trim();
  if (!code) throw new Error("Cần cung cấp mã thành viên để lấy danh sách tài trợ.");
  return encodeURIComponent(code);
};

// Chấp nhận JSON, text hoặc body rỗng; không giả định chuỗi Added/Updated.
export const readSponsorBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text.trim()) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
};

// Chỉ đọc các trường Sponsor đã công bố; từ chối response không khớp thay vì dựng dữ liệu UI.
export const mapSponsorList = (data: unknown): SponsorRecord[] => {
  if (!Array.isArray(data)) throw new Error("API tài trợ trả về cấu trúc danh sách chưa được hỗ trợ.");
  return data.map((value: unknown) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Bản ghi tài trợ không đúng cấu trúc.");
    }
    const { id, memberCode, quantity, unitPrice, sponsorContent } = value as Record<string, unknown>;
    if (!isInt32(id) ||
      (memberCode !== undefined && memberCode !== null && typeof memberCode !== "string") ||
      (quantity !== undefined && !isInt32(quantity)) ||
      (unitPrice !== undefined && (typeof unitPrice !== "number" || !Number.isFinite(unitPrice))) ||
      (sponsorContent !== undefined && sponsorContent !== null && typeof sponsorContent !== "string")) {
      throw new Error("Các trường tài trợ chưa khớp schema Swagger; cần xác minh response backend.");
    }
    return { id, memberCode, quantity, unitPrice, sponsorContent } as SponsorRecord;
  });
};

// Dùng required chung và giới hạn theo schema cho các trường thực sự gửi lên API.
export const validateSponsorForm = (values: SponsorFormValues): Errors => {
  const errors: Errors = {};
  checkRequired(errors, "memberCode", values.memberCode, "Vui lòng nhập mã thành viên.");
  checkRequired(errors, "quantity", values.quantity, "Vui lòng nhập số lượng.");
  checkRequired(errors, "unitPrice", values.unitPrice, "Vui lòng nhập đơn giá.");
  if (values.memberCode.trim().length > 5) errors.memberCode = "Mã thành viên tối đa 5 ký tự theo API hiện tại.";
  if (!isBlank(values.quantity) && (!isInt32(Number(values.quantity)) || Number(values.quantity) <= 0)) {
    errors.quantity = "Số lượng phải là số nguyên dương trong phạm vi int32.";
  }
  if (!isBlank(values.unitPrice) && (!Number.isFinite(Number(values.unitPrice)) || Number(values.unitPrice) <= 0)) {
    errors.unitPrice = "Đơn giá phải lớn hơn 0.";
  }
  if (values.sponsorContent.trim().length > 200) errors.sponsorContent = "Nội dung tối đa 200 ký tự.";
  return errors;
};

// Tạo payload đúng schema, không gửi các trường cũ chưa được API hỗ trợ.
export const mapSponsorForm = (values: SponsorFormValues): SponsorPayload => ({
  memberCode: values.memberCode.trim(),
  quantity: Number(values.quantity),
  unitPrice: Number(values.unitPrice),
  sponsorContent: values.sponsorContent.trim() || null,
});

// Bổ sung tên/email từ profile thật; lỗi profile không làm mất bản ghi tài trợ.
export const loadSponsorProfiles = (records: SponsorRecord[]): Promise<SponsorDisplayRecord[]> =>
  Promise.all(records.map(async (record) => {
    if (!record.memberCode) return record;
    try {
      const profile = await getProfile(record.memberCode);
      return { ...record, customerName: typeof profile.fullName === "string" ? profile.fullName : undefined,
        email: typeof profile.email === "string" ? profile.email : undefined };
    } catch {
      return record;
    }
  }));

// Tải đủ các trang; lỗi một nhóm không làm mất khách hàng đã tải ở nhóm khác.
export const loadSponsorCustomers = async (signal: AbortSignal): Promise<{ customers: SponsorCustomer[]; warnings: string[] }> => {
  const pageSize = 100;

  // Giữ cả những trang tải được trước lỗi và chặn API lặp lại cùng một trang.
  const loadGroup = async (label: string, loadPage: (pageNumber: number) => Promise<SponsorCustomer[]>) => {
    const customers: SponsorCustomer[] = [];
    const warnings: string[] = [];
    const seenCodes = new Set<string>();
    let pageNumber = 1;
    try {
      while (true) {
        if (signal.aborted) throw new DOMException("Đã hủy tải người tài trợ.", "AbortError");
        const page = await loadPage(pageNumber);
        const fresh = page.filter((item) => item.code && !seenCodes.has(item.code));
        if (page.length && !fresh.length) throw new Error("API trả lại trang dữ liệu đã tải.");
        fresh.forEach((item) => {
          seenCodes.add(item.code);
          customers.push(item);
        });
        if (page.length < pageSize) break;
        pageNumber += 1;
      }
    } catch (error) {
      if (signal.aborted) throw error;
      warnings.push(`${label}: ${error instanceof Error ? error.message : "Không thể tải đủ danh sách."}`);
    }
    return { customers, warnings };
  };

  const groups = await Promise.all([
    loadGroup("Ban chấp hành", async (pageNumber) => (await getListCommittee({ pageNumber, pageSize, signal }))
      .map((item) => ({ code: item.loginCode, name: item.fullName, email: item.email }))),
    loadGroup("Khách hàng doanh nghiệp", async (pageNumber) => (await getListEnterprise({ pageNumber, pageSize, signal }))
      .map((item: import("../types/typesCustomer").EnterpriseFormValues) => ({ code: item.loginCode, name: item.nameVi, email: item.email }))),
    loadGroup("Khách hàng cá nhân", async (pageNumber) => (await getListIndividual({ pageNumber, pageSize, signal }))
      .map((item: import("../types/typesCustomer").IndividualFormValues) => ({ code: item.loginCode, name: item.fullName, email: item.email }))),
    loadGroup("Đối tác", async (pageNumber) => (await getListPartner({ pageNumber, pageSize, signal }))
      .map((item) => ({ code: item.loginCode, name: item.name, email: "" }))),
  ]);
  const customers = groups.flatMap((group) => group.customers);
  return {
    customers: Array.from(new Map(customers.map((item) => [item.code, item])).values()),
    warnings: groups.flatMap((group) => group.warnings),
  };
};
