import { http, HttpResponse, delay } from "msw";
import { initialPartners } from "../data/partner.mock";
import type { PartnerBackendDto } from "../../utils/mapper/mapperPartner";

let partners: PartnerBackendDto[] = [...initialPartners];

const isWildcard = (val?: string | null) => val === "___@_@___";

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
            item.name?.toLowerCase().includes(searchText!) ||
            item.partnerName?.toLowerCase().includes(searchText!) ||
            item.loginCode?.toLowerCase().includes(searchText!)
        );
      }

      if (ent === 1) {
        filtered = filtered.filter(
          (item) => item.partnerType === "Đối tác doanh nghiệp"
        );
      } else if (ent === 2) {
        filtered = filtered.filter(
          (item) => item.partnerType === "Đối tác cá nhân"
        );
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
    }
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
            item.name?.toLowerCase().includes(searchText!) ||
            item.partnerName?.toLowerCase().includes(searchText!) ||
            item.loginCode?.toLowerCase().includes(searchText!)
        );
      }

      if (ent === 1) {
        filtered = filtered.filter(
          (item) => item.partnerType === "Đối tác doanh nghiệp"
        );
      } else if (ent === 2) {
        filtered = filtered.filter(
          (item) => item.partnerType === "Đối tác cá nhân"
        );
      }

      if (intl === 1) {
        filtered = filtered.filter((item) => item.isInternational === true);
      } else if (intl === 2) {
        filtered = filtered.filter((item) => item.isInternational === false);
      }

      // getCountPartner kiểm tra: typeof data === "number" ? data : data?.count ?? 0
      return HttpResponse.json(filtered.length);
    }
  ),
];
