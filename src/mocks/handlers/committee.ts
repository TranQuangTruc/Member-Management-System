import { http, HttpResponse, delay } from "msw";
import { initialCommittees } from "../data/committee.mock";
import type { ExecutiveCommitee } from "../../services/generated";

let committees: ExecutiveCommitee[] = [...initialCommittees];

export const getMockCommittees = (): ExecutiveCommitee[] => [...committees];

const isWildcard = (val?: string | null) => val === "___@_@___";

export const committeeHandlers = [
  // 1. Danh sách ban chấp hành phân trang: GET /api/Member/members/:memberType/:statusParam
  http.get(
    "/api/Member/members/:memberType/:statusParam",
    async ({ params, request }) => {
      await delay(100);
      const url = new URL(request.url);
      const searchText = url.searchParams
        .get("searchText")
        ?.trim()
        .toLowerCase();
      const pageNumber = Number(url.searchParams.get("pageNumber")) || 1;
      const pageSize = Number(url.searchParams.get("pageSize")) || 6;
      const statusParam = Number(params.statusParam) || 0; // 0: tất cả, 1: đang hoạt động, 2: ngưng hoạt động

      let filtered = [...committees];

      if (!isWildcard(searchText)) {
        filtered = filtered.filter(
          (item) =>
            item.fullName?.toLowerCase().includes(searchText!) ||
            item.loginCode?.toLowerCase().includes(searchText!) ||
            item.phone?.toLowerCase().includes(searchText!),
        );
      }

      if (statusParam === 1) {
        filtered = filtered.filter((item) => item.operationStatus === true);
      } else if (statusParam === 2) {
        filtered = filtered.filter((item) => item.operationStatus === false);
      }

      const start = (pageNumber - 1) * pageSize;
      return HttpResponse.json(filtered.slice(start, start + pageSize));
    },
  ),

  // 2. Đếm số lượng ban chấp hành: GET /api/Member/count/bch/:memberType/:statusParam
  http.get(
    "/api/Member/count/bch/:memberType/:statusParam",
    async ({ params, request }) => {
      const url = new URL(request.url);
      const searchText = url.searchParams
        .get("searchText")
        ?.trim()
        .toLowerCase();
      const statusParam = Number(params.statusParam) || 0;

      let filtered = [...committees];

      if (!isWildcard(searchText)) {
        filtered = filtered.filter(
          (item) =>
            item.fullName?.toLowerCase().includes(searchText!) ||
            item.loginCode?.toLowerCase().includes(searchText!),
        );
      }

      if (statusParam === 1) {
        filtered = filtered.filter((item) => item.operationStatus === true);
      } else if (statusParam === 2) {
        filtered = filtered.filter((item) => item.operationStatus === false);
      }

      // getCountCommittee: typeof data === "number" ? data : data?.count ?? 0
      return HttpResponse.json(filtered.length);
    },
  ),

  // 3. Xem chi tiết ban chấp hành theo loginCode: GET /api/Member/member/:loginCode
  http.get("/api/Member/member/:loginCode", async ({ params }) => {
    const found = committees.find(
      (item) => item.loginCode === params.loginCode,
    );
    if (!found) {
      return new HttpResponse("Không tìm thấy thông tin ban chấp hành", {
        status: 404,
      });
    }
    return HttpResponse.json(found);
  }),

  // 4. Thêm mới ban chấp hành: POST /api/Member
  http.post("/api/Member", async ({ request }) => {
    try {
      const formData = await request.formData();
      const getVal = (k1: string, k2: string) =>
        ((formData.get(k1) as string) || (formData.get(k2) as string) || "");

      const loginCode = getVal("loginCode", "LoginCode") || `BCH_${Date.now()}`;
      const fullName = getVal("fullName", "FullName");
      const email = getVal("email", "Email");
      const phone = getVal("phone", "Phone");
      const position = getVal("leaderPosition", "LeaderPosition");
      const organisationName = getVal("organisationName", "OrganisationName");
      const organisationRole = getVal("organisationRole", "OrganisationRole");
      const cardCode = getVal("cardCode", "CardCode");
      const incumbencyRaw = getVal("incumbency", "Incumbency");
      const incumbency = incumbencyRaw
        ? incumbencyRaw.split(";").map((s) => s.trim()).filter(Boolean)
        : [];

      committees.unshift({
        loginCode,
        fullName,
        email,
        phone,
        position,
        organisationName,
        organisationRole,
        cardCode,
        incumbency,
        operationStatus: true,
      });

      return new HttpResponse("added", { status: 200 });
    } catch {
      return new HttpResponse("added", { status: 200 });
    }
  }),

  // 5. Cập nhật ban chấp hành: PUT /api/Member/:loginCode
  http.put("/api/Member/:loginCode", async ({ params, request }) => {
    const index = committees.findIndex(
      (item) => item.loginCode === params.loginCode,
    );
    if (index === -1) {
      return new HttpResponse("Không tìm thấy ban chấp hành", { status: 404 });
    }
    try {
      const formData = await request.formData();
      const getVal = (k1: string, k2: string) => {
        const v = formData.get(k1) ?? formData.get(k2);
        return v !== null ? (v as string) : undefined;
      };

      const fullName = getVal("fullName", "FullName") ?? committees[index].fullName;
      const phone = getVal("phone", "Phone") ?? committees[index].phone;
      const email = getVal("email", "Email") ?? committees[index].email;
      const organisationRole =
        getVal("organisationRole", "OrganisationRole") ??
        committees[index].organisationRole;
      const organisationName =
        getVal("organisationName", "OrganisationName") ??
        committees[index].organisationName;
      const position =
        getVal("leaderPosition", "LeaderPosition") ??
        committees[index].position;
      const cardCode =
        getVal("cardCode", "CardCode") ?? committees[index].cardCode;
      const incumbencyRaw = getVal("incumbency", "Incumbency");
      const incumbency =
        incumbencyRaw !== undefined
          ? incumbencyRaw.split(";").map((s) => s.trim()).filter(Boolean)
          : committees[index].incumbency;

      committees[index] = {
        ...committees[index],
        fullName,
        phone,
        email,
        organisationRole,
        organisationName,
        position,
        cardCode,
        incumbency,
      };
    } catch {}

    return HttpResponse.json(committees[index]);
  }),
];
