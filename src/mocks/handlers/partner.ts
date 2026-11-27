import { http, HttpResponse, delay } from "msw";
import { initialPartners, PartnerMockItem } from "../data/partner.mock";

let partners: PartnerMockItem[] = [...initialPartners];

export const getMockPartners = (): PartnerMockItem[] => {
  // Lấy bản sao danh sách đối tác trong bộ nhớ mock.
  return [...partners];
};

export const resetMockPartners = (): void => {
  // Đặt lại danh sách đối tác mock về trạng thái ban đầu.
  partners = [...initialPartners];
};

const isWildcard = (val?: string | null) => {
  // Kiểm tra chuỗi tìm kiếm có phải ký tự đại diện wildcard không.
  return val === "___@_@___";
};

const getPartnerName = (item: PartnerMockItem): string => {
  // Lấy tên đối tác tương ứng dù là doanh nghiệp hay cá nhân.
  return "nameVi" in item && item.nameVi ? item.nameVi : ("fullName" in item && item.fullName ? item.fullName : "");
};

const isEnterprisePartner = (item: PartnerMockItem): boolean => {
  // Xác định đối tác có phải là loại doanh nghiệp hay không.
  return "nameVi" in item && Boolean(item.nameVi);
};

// Thêm đối tác dùng chung cho cả /api/Partner và /api/Partner/customer/partner.
const handlePartnerPost = async (request: Request) => {
  const body = (await request.json()) as any;
  const isComp = Boolean(body.nameVi) || body.partnerType === "company";
  const loginCode = body.loginCode || `DT${Date.now().toString().slice(-4)}`;

  if (partners.some((p) => p.loginCode?.toLowerCase() === loginCode.toLowerCase())) {
    return new HttpResponse("Mã đối tác đã tồn tại", { status: 400 });
  }

  const newPartner: PartnerMockItem = isComp
    ? {
        loginCode,
        cardCode: body.cardCode || loginCode,
        nameVi: body.nameVi || body.partnerName || body.name || "",
        nameEn: body.nameEn || "",
        shortName: body.shortName || "",
        headOffice: body.headOffice || "",
        transactionOffice: body.transactionOffice || "",
        taxCode: body.taxCode || "",
        phone: body.phone || "",
        website: body.website || "",
        fanpage: body.fanpage || "",
        leaderEmail: body.leaderEmail || "",
        leaderName: body.leaderName || "",
        leaderPhone: body.leaderPhone || "",
        leaderPosition: body.leaderPosition || "",
        leaderGender: body.leaderGender !== undefined ? body.leaderGender : true,
        isInternational: Boolean(body.isInternational),
        isOperating:
          body.isOperating !== undefined
            ? Boolean(body.isOperating)
            : body.operationalStatus !== undefined
              ? Boolean(body.operationalStatus)
              : body.isActive !== undefined
                ? Boolean(body.isActive)
                : true,
        contacts: body.contacts || [],
        additionalContacts: body.additionalContacts || [],
      }
    : {
        loginCode,
        cardCode: body.cardCode || loginCode,
        fullName: body.fullName || body.partnerName || body.name || "",
        position: body.position || "",
        phone: body.phone || "",
        email: body.email || "",
        unit: body.unit || "",
        industry: body.industry || "",
        field: body.field || "",
        isInternational: Boolean(body.isInternational),
        isOperating:
          body.isOperating !== undefined
            ? Boolean(body.isOperating)
            : body.operationalStatus !== undefined
              ? Boolean(body.operationalStatus)
              : body.isActive !== undefined
                ? Boolean(body.isActive)
                : true,
      };

  partners.unshift(newPartner);
  return HttpResponse.json(newPartner, { status: 201 });
};

// Cập nhật đối tác dùng chung cho cả cá nhân và doanh nghiệp.
const handlePartnerPut = async (rawCode: unknown, request: Request) => {
  const loginCode = String(rawCode || "").toLowerCase();
  const body = (await request.json()) as any;
  const index = partners.findIndex(
    (p) => p.loginCode?.toLowerCase() === loginCode,
  );
  if (index === -1) {
    return new HttpResponse(null, { status: 404, statusText: "Not Found" });
  }
  const original = partners[index];
  const isComp = Boolean(body.nameVi) || body.partnerType === "company";
  const targetLoginCode = body.loginCode || original.loginCode;

  const updatedPartner: PartnerMockItem = isComp
    ? {
        loginCode: targetLoginCode,
        cardCode: body.cardCode ?? targetLoginCode,
        nameVi: body.nameVi || body.partnerName || body.name || "",
        nameEn: body.nameEn ?? "",
        shortName: body.shortName ?? "",
        headOffice: body.headOffice ?? "",
        transactionOffice: body.transactionOffice ?? "",
        taxCode: body.taxCode ?? "",
        phone: body.phone ?? "",
        website: body.website ?? "",
        fanpage: body.fanpage ?? "",
        leaderEmail: body.leaderEmail ?? "",
        leaderName: body.leaderName ?? "",
        leaderPhone: body.leaderPhone ?? "",
        leaderPosition: body.leaderPosition ?? "",
        leaderGender:
          body.leaderGender !== undefined
            ? body.leaderGender
            : (original as any).leaderGender !== undefined
              ? (original as any).leaderGender
              : true,
        isInternational: Boolean(body.isInternational),
        isOperating:
          body.isOperating !== undefined
            ? Boolean(body.isOperating)
            : original.isOperating !== undefined
              ? Boolean(original.isOperating)
              : true,
        contacts: body.contacts || [],
        additionalContacts: body.additionalContacts || [],
      }
    : {
        loginCode: targetLoginCode,
        cardCode: body.cardCode ?? targetLoginCode,
        fullName: body.fullName || body.partnerName || body.name || "",
        position: body.position ?? "",
        phone: body.phone ?? "",
        email: body.email ?? "",
        unit: body.unit ?? "",
        industry: body.industry ?? "",
        field: body.field ?? "",
        isInternational: Boolean(body.isInternational),
        isOperating:
          body.isOperating !== undefined
            ? Boolean(body.isOperating)
            : original.isOperating !== undefined
              ? Boolean(original.isOperating)
              : true,
      };

  partners[index] = updatedPartner;
  return HttpResponse.json(updatedPartner);
};

const handlePartnerDelete = (rawCode: unknown) => {
  const loginCode = String(rawCode || "").toLowerCase();
  const index = partners.findIndex(
    (p) => p.loginCode?.toLowerCase() === loginCode,
  );
  if (index !== -1) {
    partners.splice(index, 1);
    return HttpResponse.json({ msg: "Deleted" });
  }
  return new HttpResponse(null, { status: 404, statusText: "Not Found" });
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

  // 3. Thêm mới đối tác: POST /api/Partner & POST /api/Partner/customer/partner
  http.post("/api/Partner", async ({ request }) => handlePartnerPost(request)),
  http.post("/api/Partner/customer/partner", async ({ request }) =>
    handlePartnerPost(request),
  ),

  // Lấy chi tiết theo loại đối tác bằng hai endpoint của backend.
  http.get("/api/Partner/:kind/:loginCode", ({ params }) => {
    if (params.kind !== "customer" && params.kind !== "partner") return new HttpResponse(null, { status: 404 });
    const loginCode = String(params.loginCode || "").toLowerCase();
    const enterprise = params.kind === "customer";
    const found = partners.find((partner) => partner.loginCode?.toLowerCase() === loginCode && isEnterprisePartner(partner) === enterprise);
    return found ? HttpResponse.json(found) : new HttpResponse(null, { status: 404 });
  }),

  // Giữ endpoint cũ cho các màn hình mock chưa chuyển sang API mới.
  http.get("/api/Partner/:loginCode", ({ params }) => {
    const loginCode = String(params.loginCode || "").toLowerCase();
    const found = partners.find(
      (p) => p.loginCode?.toLowerCase() === loginCode,
    );
    if (found) return HttpResponse.json(found);
    return new HttpResponse(null, { status: 404, statusText: "Not Found" });
  }),

  // 5. Cập nhật đối tác: PUT /api/Partner/:loginCode & PUT /api/Partner/customer/partner/:loginCode
  http.put("/api/Partner/customer/partner/:loginCode", async ({ params, request }) =>
    handlePartnerPut(params.loginCode, request),
  ),
  http.put("/api/Partner/:loginCode", async ({ params, request }) =>
    handlePartnerPut(params.loginCode, request),
  ),

  // 6. Xóa đối tác: DELETE /api/Partner/:loginCode & DELETE /api/Partner/customer/partner/:loginCode
  http.delete("/api/Partner/customer/partner/:loginCode", ({ params }) =>
    handlePartnerDelete(params.loginCode),
  ),
  http.delete("/api/Partner/:loginCode", ({ params }) =>
    handlePartnerDelete(params.loginCode),
  ),
];
