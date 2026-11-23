import { http, HttpResponse, delay } from "msw";
import { initialPartners, PartnerMockItem } from "../data/partner.mock";
import type { CustomerPartner, IndividualPartner } from "../../services/generated";

let partners: PartnerMockItem[] = [...initialPartners];

export const getMockPartners = (): PartnerMockItem[] => [...partners];

const isWildcard = (val?: string | null) => val === "___@_@___";

const getPartnerName = (item: PartnerMockItem): string => {
  return "nameVi" in item ? item.nameVi : item.fullName;
};

const isEnterprisePartner = (item: PartnerMockItem): boolean => {
  return "nameVi" in item && Boolean(item.nameVi);
};

export const partnerHandlers = [
  // 1. Danh sách đối tác phân trang: GET /api/Partner/partners/:pageNumber/:pageSize/:ent/:intl
  http.get(
    "/api/Partner/partners/:pageNumber/:pageSize/:ent/:intl",
    async ({ params, request }) => {
      await delay(100);
      const url = new URL(request.url);
      const searchText = url.searchParams
        .get("searchText")
        ?.trim()
        .toLowerCase();
      const ent = Number(params.ent) || 0; // 0: tất cả, 1: doanh nghiệp, 2: cá nhân
      const intl = Number(params.intl) || 0; // 0: tất cả, 1: quốc tế, 2: Việt Nam

      let filtered = [...partners];

      if (!isWildcard(searchText)) {
        filtered = filtered.filter(
          (item) =>
            getPartnerName(item).toLowerCase().includes(searchText!) ||
            item.loginCode?.toLowerCase().includes(searchText!),
        );
      }

      if (ent === 1) {
        filtered = filtered.filter(isEnterprisePartner);
      } else if (ent === 2) {
        filtered = filtered.filter((item) => !isEnterprisePartner(item));
      }

      if (intl === 1) {
        filtered = filtered.filter((item) => item.isInternational === true);
      } else if (intl === 2) {
        filtered = filtered.filter((item) => item.isInternational === false);
      }

      const page = Number(params.pageNumber) || 1;
      const size = Number(params.pageSize) || 6;
      const start = (page - 1) * size;

      return HttpResponse.json(filtered.slice(start, start + size));
    },
  ),

  // 2. Đếm số lượng đối tác: GET /api/Partner/partners/count/:ent/:intl
  http.get(
    "/api/Partner/partners/count/:ent/:intl",
    async ({ params, request }) => {
      const url = new URL(request.url);
      const searchText = url.searchParams
        .get("searchText")
        ?.trim()
        .toLowerCase();
      const ent = Number(params.ent) || 0;
      const intl = Number(params.intl) || 0;

      let filtered = [...partners];

      if (!isWildcard(searchText)) {
        filtered = filtered.filter(
          (item) =>
            getPartnerName(item).toLowerCase().includes(searchText!) ||
            item.loginCode?.toLowerCase().includes(searchText!),
        );
      }

      if (ent === 1) {
        filtered = filtered.filter(isEnterprisePartner);
      } else if (ent === 2) {
        filtered = filtered.filter((item) => !isEnterprisePartner(item));
      }

      if (intl === 1) {
        filtered = filtered.filter((item) => item.isInternational === true);
      } else if (intl === 2) {
        filtered = filtered.filter((item) => item.isInternational === false);
      }

      return HttpResponse.json(filtered.length);
    },
  ),

  // 3. Thêm mới đối tác: POST /api/Partner
  http.post("/api/Partner", async ({ request }) => {
    const body = (await request.json()) as any;
    const isComp = Boolean(body.nameVi) || body.partnerType === "company";
    const newPartner: PartnerMockItem = isComp
      ? ({
          loginCode: body.loginCode || `DT${Date.now().toString().slice(-4)}`,
          cardCode: body.cardCode || body.loginCode || "",
          nameVi: body.nameVi || body.partnerName || body.name || "",
          headOffice: body.headOffice || "",
          leaderEmail: body.leaderEmail || "",
          isInternational: Boolean(body.isInternational),
          isOperating:
            body.isOperating !== undefined
              ? Boolean(body.isOperating)
              : body.operationalStatus !== undefined
                ? Boolean(body.operationalStatus)
                : true,
        } as CustomerPartner)
      : ({
          loginCode: body.loginCode || `DT${Date.now().toString().slice(-4)}`,
          cardCode: body.cardCode || body.loginCode || "",
          fullName: body.fullName || body.partnerName || body.name || "",
          email: body.email || "",
          isInternational: Boolean(body.isInternational),
          isOperating:
            body.isOperating !== undefined
              ? Boolean(body.isOperating)
              : body.operationalStatus !== undefined
                ? Boolean(body.operationalStatus)
                : true,
        } as IndividualPartner);

    partners.unshift(newPartner);
    return HttpResponse.json(newPartner, { status: 200 });
  }),

  // 4. Lấy chi tiết đối tác: GET /api/Partner/:loginCode
  http.get("/api/Partner/:loginCode", ({ params }) => {
    const loginCode = String(params.loginCode || "").toLowerCase();
    const found = partners.find(
      (p) => p.loginCode?.toLowerCase() === loginCode,
    );
    if (found) return HttpResponse.json(found);
    return new HttpResponse(null, { status: 404, statusText: "Not Found" });
  }),

  // 5. Cập nhật đối tác: PUT /api/Partner/:loginCode
  http.put("/api/Partner/:loginCode", async ({ params, request }) => {
    const loginCode = String(params.loginCode || "").toLowerCase();
    const body = (await request.json()) as any;
    const index = partners.findIndex(
      (p) => p.loginCode?.toLowerCase() === loginCode,
    );
    if (index !== -1) {
      partners[index] = {
        ...partners[index],
        ...body,
      };
      return HttpResponse.json(partners[index]);
    }
    return new HttpResponse(null, { status: 404, statusText: "Not Found" });
  }),
];
