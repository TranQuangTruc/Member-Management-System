import { http, HttpResponse, delay } from "msw";
import { initialEnterprises } from "../data/enterprise.mock";
import { initialIndividuals } from "../data/individual.mock";
import { initialCommittees } from "../data/committee.mock";
import type { SearchMemberDto } from "../../services/apiMeeting";

const toStr = (val: unknown): string => {
  if (Array.isArray(val)) return val.join(", ");
  return val ? String(val) : "";
};

const allSearchMembers: SearchMemberDto[] = [
  ...initialEnterprises.map((e) => ({
    loginCode: String(e.loginCode || ""),
    memberName: String(e.nameVi || e.loginCode || ""),
    email: String(e.email || ""),
    memberType: "Doanh nghiệp",
    field: toStr(e.field),
    market: toStr(e.markets),
    targetCustomers: toStr(e.targetCustomers),
    size: toStr(e.size),
  })),
  ...initialIndividuals.map((i) => ({
    loginCode: String(i.loginCode || ""),
    memberName: String(i.fullName || i.loginCode || ""),
    email: String(i.email || ""),
    memberType: "Cá nhân",
    field: toStr(i.field),
    market: "",
    targetCustomers: "",
    size: "",
  })),
  ...initialCommittees.map((c) => ({
    loginCode: String(c.loginCode || ""),
    memberName: String(c.fullName || c.loginCode || ""),
    email: String(c.email || ""),
    memberType: "Ban chấp hành",
    field: "",
    market: "",
    targetCustomers: "",
    size: "",
  })),
];

const isWildcard = (val?: string | null) =>
  !val ||
  val === "*" ||
  val === "___@_@___" ||
  val === "__@_@__" ||
  val === "__@@__" ||
  val === "all" ||
  val === "All" ||
  val === "Tất cả";

export const searchHandlers = [
  // Tìm kiếm hội viên đa năng: GET /api/Search/:memberType/:field/:market/:targetCustomer/:size/:pageNumber/:pageSize
  http.get(
    "/api/Search/:memberType/:field/:market/:targetCustomer/:size/:pageNumber/:pageSize",
    async ({ params, request }) => {
      await delay(100);
      const url = new URL(request.url);
      const searchText = url.searchParams
        .get("searchText")
        ?.trim()
        .toLowerCase();
      const pageNumber = Math.max(1, Number(params.pageNumber) || 1);
      const pageSize = Math.max(1, Number(params.pageSize) || 6);

      let filtered = [...allSearchMembers];

      if (!isWildcard(searchText)) {
        filtered = filtered.filter(
          (m) =>
            m.memberName.toLowerCase().includes(searchText!) ||
            m.loginCode.toLowerCase().includes(searchText!) ||
            m.email.toLowerCase().includes(searchText!),
        );
      }

      const start = (pageNumber - 1) * pageSize;
      const paginated = filtered.slice(start, start + pageSize);

      return HttpResponse.json(paginated);
    },
  ),

  // Đếm số lượng kết quả tìm kiếm với đầy đủ tham số phân trang: GET /api/Search/count/:memberType/:field/:market/:targetCustomer/:size/:pageNumber/:pageSize
  http.get(
    "/api/Search/count/:memberType/:field/:market/:targetCustomer/:size/:pageNumber/:pageSize",
    async ({ request }) => {
      await delay(50);
      const url = new URL(request.url);
      const searchText = url.searchParams
        .get("searchText")
        ?.trim()
        .toLowerCase();

      let filtered = [...allSearchMembers];

      if (!isWildcard(searchText)) {
        filtered = filtered.filter(
          (m) =>
            m.memberName.toLowerCase().includes(searchText!) ||
            m.loginCode.toLowerCase().includes(searchText!) ||
            m.email.toLowerCase().includes(searchText!),
        );
      }

      return HttpResponse.json({ count: filtered.length });
    },
  ),

  // Đếm số lượng kết quả tìm kiếm: GET /api/Search/count/:memberType/:field/:market/:targetCustomer/:size
  http.get(
    "/api/Search/count/:memberType/:field/:market/:targetCustomer/:size",
    async ({ request }) => {
      await delay(50);
      const url = new URL(request.url);
      const searchText = url.searchParams
        .get("searchText")
        ?.trim()
        .toLowerCase();

      let filtered = [...allSearchMembers];

      if (!isWildcard(searchText)) {
        filtered = filtered.filter(
          (m) =>
            m.memberName.toLowerCase().includes(searchText!) ||
            m.loginCode.toLowerCase().includes(searchText!) ||
            m.email.toLowerCase().includes(searchText!),
        );
      }

      return HttpResponse.json({ count: filtered.length });
    },
  ),
];
