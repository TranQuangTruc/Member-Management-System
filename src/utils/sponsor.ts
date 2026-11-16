import type { SponsorCustomer, SponsorDisplayRecord, SponsorRecord } from "../types/typesDonation";
import type { EnterpriseFormValues, IndividualFormValues } from "../types/typesCustomer";
import { getProfile } from "../services/apiAuth";
import { getListCommittee } from "../services/apiCommittee";
import { getListEnterprise } from "../services/apiEnterpriseCustomer";
import { getListIndividual } from "../services/apiIndividualCustomer";
import { getListPartner } from "../services/apiPartner";

// Mỗi thành viên chỉ tải profile một lần trong cùng đợt tải danh sách.
export const loadSponsorProfiles = async (
  records: SponsorRecord[],
  signal?: AbortSignal,
): Promise<SponsorDisplayRecord[]> => {
  if (signal?.aborted) throw new DOMException("Đã hủy tải tài trợ.", "AbortError");
  const memberCodes = Array.from(new Set(records.map((record) => record.memberCode)
    .filter((memberCode): memberCode is string => Boolean(memberCode))));
  const profiles = new Map<string, { customerName?: string; email?: string }>();

  await Promise.all(memberCodes.map(async (memberCode) => {
    try {
      const profile = await getProfile(memberCode);
      profiles.set(memberCode, {
        customerName: typeof profile.fullName === "string" ? profile.fullName : undefined,
        email: typeof profile.email === "string" ? profile.email : undefined,
      });
    } catch (requestError) {
      if (signal?.aborted) throw requestError;
    }
  }));
  if (signal?.aborted) throw new DOMException("Đã hủy tải tài trợ.", "AbortError");
  return records.map((record) => ({ ...record, ...profiles.get(record.memberCode ?? "") }));
};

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
      .map((item: EnterpriseFormValues) => ({ code: item.loginCode, name: item.nameVi, email: item.email }))),
    loadGroup("Khách hàng cá nhân", async (pageNumber) => (await getListIndividual({ pageNumber, pageSize, signal }))
      .map((item: IndividualFormValues) => ({ code: item.loginCode, name: item.fullName, email: item.email }))),
    loadGroup("Đối tác", async (pageNumber) => (await getListPartner({ pageNumber, pageSize, signal }))
      .map((item) => ({ code: item.loginCode, name: item.name, email: "" }))),
  ]);
  const customers = groups.flatMap((group) => group.customers);
  return {
    customers: Array.from(new Map(customers.map((item) => [item.code, item])).values()),
    warnings: groups.flatMap((group) => group.warnings),
  };
};
